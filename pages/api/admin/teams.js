import { requireApiRole } from '../../../lib/auth';
import { cleanTeam, isUuid, newTeamSlug } from '../../../lib/teams';

export default async function handler(req, res) {
  const s = await requireApiRole(req, res, ['owner', 'editor']);
  if (!s) return;
  const { supabase, profile } = s;
  const owner = profile.role === 'owner';
  const b = req.body || {};
  const action = b.action || 'save';

  try {
    if (req.method === 'DELETE') {
      if (!owner) return res.status(403).json({ error: 'Only the owner can delete a team.' });
      if (!isUuid(b.id)) return res.status(400).json({ error: 'Unknown team.' });
      const { error } = await supabase.from('pmgc_teams').delete().eq('id', b.id);
      if (error) throw error;
      return res.status(200).json({ ok: true });
    }
    if (req.method !== 'POST' && req.method !== 'PATCH') return res.status(405).json({ error: 'Method not allowed.' });

    if (['publish', 'unpublish', 'reject'].includes(action) && !owner) return res.status(403).json({ error: 'Only the owner can do this.' });
    if (action === 'reject' && !String(b.note || '').trim()) return res.status(400).json({ error: 'Write a short note explaining the rejection.' });

    let existing = null;
    if (b.id) {
      if (!isUuid(b.id)) return res.status(400).json({ error: 'Unknown team.' });
      const { data } = await supabase.from('pmgc_teams').select('id,status').eq('id', b.id).maybeSingle();
      if (!data) return res.status(404).json({ error: 'Team not found.' });
      existing = data;
    }

    const { value, players, error: bad } = cleanTeam(b);
    if (bad) return res.status(400).json({ error: bad });

    let patch;
    if (owner) {
      patch = action === 'publish' ? { status: 'published', reviewed_by: profile.id, review_note: null }
        : action === 'unpublish' ? { status: 'draft' }
        : action === 'reject' ? { status: 'rejected', review_note: String(b.note).trim().slice(0, 500), reviewed_by: profile.id }
        : existing ? {} : { status: 'draft' };
    } else {
      if (existing && !['draft', 'pending', 'rejected'].includes(existing.status)) return res.status(403).json({ error: 'This team can no longer be edited by you.' });
      patch = { status: action === 'submit' ? 'pending' : 'draft' };
    }

    let team;
    if (!existing) {
      const r = await supabase.from('pmgc_teams').insert({ ...value, ...patch, slug: newTeamSlug(value.name), submitted_by: profile.id }).select('id,status').single();
      if (r.error) throw r.error;
      team = r.data;
    } else {
      const r = await supabase.from('pmgc_teams').update({ ...value, ...patch }).eq('id', existing.id).select('id,status').single();
      if (r.error) throw r.error;
      team = r.data;
    }

    const del = await supabase.from('pmgc_players').delete().eq('team_id', team.id);
    if (del.error) throw del.error;
    if (players.length) {
      const ins = await supabase.from('pmgc_players').insert(players.map((p, n) => ({ ...p, team_id: team.id, sort_order: n })));
      if (ins.error) throw ins.error;
    }
    return res.status(200).json({ id: team.id, status: team.status });
  } catch (e) {
    if (e && e.code === '23505') return res.status(400).json({ error: 'A team with that name already exists.' });
    if (e && e.code === '42501') return res.status(403).json({ error: 'You do not have permission to do this.' });
    return res.status(400).json({ error: (e && e.message) || 'Something went wrong. Please try again.' });
  }
}
