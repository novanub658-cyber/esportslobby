import { adminClient } from './supabase/admin';

// Writes one line to the activity log. Never stops the real action if logging fails.
export async function logActivity(profile, action, entity, entityId, details = {}) {
  try {
    await adminClient().from('activity_logs').insert({
      actor_id: profile.id,
      actor_email: profile.email,
      action,
      entity,
      entity_id: entityId ? String(entityId) : null,
      details,
    });
  } catch (e) {}
}
