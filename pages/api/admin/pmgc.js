import { requireApiRole } from '../../../lib/auth';
import { adminClient } from '../../../lib/supabase/admin';
import { cleanStage, isUuid, mergeStage } from '../../../lib/pmgc';
import { logActivity } from '../../../lib/log';

// Writes the live, public PMGC data (settings key 'pmgc'). Owner-only; uses the service role
// because the 'settings' table has no public write policy for anyone, by design.
async function publish(stage, profile) {
  const admin = adminClient();
  const { data: row } = await admin.from('settings').select('value').eq('key', 'pmgc').maybeSingle();
  const stages = mergeStage(row && row.value && row.value.stages, stage);
  const { error } = await admin.from('settings').upsert({
    key: 'pmgc', value: { stages, current: stage.stageName, updated: Date.now(), source: 'manual' }, updated_at: new Date().toISOString(),
  });
  if (error) throw error;
  await logActivity(profile, 'pmgc.published', 'pmgc', stage.stageName, { stage: stage.stageName, teams: stage.rows.length });
}

export default async function handler(req, res) {
  const s = await requireApiRole(req, res, ['owner', 'editor']);
  if (!s) return;
  const { supabase, profile } = s;
  const owner = profile.role === 'owner';
  const b = req.body || {};

  try {
    if (req.method === 'POST') {
      const { value, error: bad } = cleanStage(b);
      if (bad) return res.status(400).json({ error: bad });
      if (owner) {
        await publish(value, profile);
        return res.status(200).json({ ok: true, published: true });
      }
      const { error } = await supabase.from('pmgc_submissions').insert({
        stage_name: value.stageName, matches: value.matches, rows: value.rows, submitted_by: profile.id, status: 'pending',
      });
      if (error) throw error;
      return res.status(200).json({ ok: true, published: false });
    }

    if (req.method === 'PATCH') {
      if (!owner) return res.status(403).json({ error: 'Only the owner can approve or reject updates.' });
      if (!isUuid(b.id)) return res.status(400).json({ error: 'Unknown update.' });
      const { data: sub } = await supabase.from('pmgc_submissions').select('*').eq('id', b.id).maybeSingle();
      if (!sub) return res.status(404).json({ error: 'That update was not found.' });
      if (sub.status !== 'pending') return res.status(400).json({ error: 'That update has already been reviewed.' });

      if (b.action === 'approve') {
        await publish({ stageName: sub.stage_name, matches: sub.matches, rows: sub.rows }, profile);
        const { error } = await supabase.from('pmgc_submissions').update({ status: 'approved', reviewed_by: profile.id }).eq('id', b.id);
        if (error) throw error;
        return res.status(200).json({ ok: true });
      }
      if (b.action === 'reject') {
        const note = String(b.note || '').trim().slice(0, 500);
        if (!note) return res.status(400).json({ error: 'Write a short note explaining the rejection.' });
        const { error } = await supabase.from('pmgc_submissions').update({ status: 'rejected', review_note: note, reviewed_by: profile.id }).eq('id', b.id);
        if (error) throw error;
        return res.status(200).json({ ok: true });
      }
      return res.status(400).json({ error: 'Unknown action.' });
    }

    if (req.method === 'DELETE') {
      if (!isUuid(b.id)) return res.status(400).json({ error: 'Unknown update.' });
      const { data: sub } = await supabase.from('pmgc_submissions').select('submitted_by').eq('id', b.id).maybeSingle();
      if (!sub) return res.status(404).json({ error: 'That update was not found.' });
      if (!owner && sub.submitted_by !== profile.id) return res.status(403).json({ error: 'You can only remove your own updates.' });
      const { error } = await supabase.from('pmgc_submissions').delete().eq('id', b.id);
      if (error) throw error;
      return res.status(200).json({ ok: true });
    }

    return res.status(405).json({ error: 'Method not allowed.' });
  } catch (e) {
    if (e && e.code === '42501') return res.status(403).json({ error: 'You do not have permission to do this.' });
    return res.status(400).json({ error: (e && e.message) || 'Something went wrong. Please try again.' });
  }
}
