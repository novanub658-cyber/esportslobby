import Link from 'next/link';
import AdminShell, { LocalTime } from '../../../components/admin/AdminShell';
import { withRole } from '../../../lib/auth';
import s from '../../../styles/admin.module.css';

const TABS = { all: 'All', article: 'Articles', admin: 'Admins', category: 'Categories' };
const LABEL = {
  'article.created': 'Created an article', 'article.edited': 'Edited an article', 'article.deleted': 'Deleted an article',
  'article.draft': 'Moved an article to draft', 'article.pending': 'Submitted an article for review',
  'article.published': 'Published an article', 'article.unpublished': 'Unpublished an article', 'article.rejected': 'Rejected an article',
  'admin.invited': 'Invited an editor', 'admin.invite_resent': 'Resent an invitation', 'admin.revoked': 'Revoked an invitation',
  'admin.removed': 'Removed an editor', 'category.created': 'Added a category', 'category.edited': 'Edited a category',
  'category.deleted': 'Deleted a category', 'settings.updated': 'Changed settings',
};

export default function Logs({ me, rows, tab }) {
  return (
    <AdminShell me={me} title="Activity Logs">
      <div className={s.tabs}>
        {Object.entries(TABS).map(([k, l]) => <Link key={k} href={`/admin/owner/logs?type=${k}`} className={k === tab ? s.on : ''}>{l}</Link>)}
      </div>
      <div className={s.panel}>
        {rows.length === 0 ? <p className={s.muted} style={{ margin: 0 }}>Nothing recorded yet.</p> : (
          <table className={s.table}>
            <thead><tr><th>When</th><th>Who</th><th>What</th><th>Details</th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td><LocalTime iso={r.created_at} /></td>
                  <td className={s.muted}>{r.actor_email || 'System'}</td>
                  <td>{LABEL[r.action] || r.action}</td>
                  <td className={s.muted}>{(r.details && (r.details.title || r.details.name)) || (r.action.startsWith('admin.') ? r.entity_id : '')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </AdminShell>
  );
}

export const getServerSideProps = withRole(['owner'], async (ctx, { supabase }) => {
  const tab = Object.keys(TABS).includes(ctx.query.type) ? ctx.query.type : 'all';
  let q = supabase.from('activity_logs').select('id,actor_email,action,entity_id,details,created_at').order('created_at', { ascending: false }).limit(200);
  if (tab !== 'all') q = q.like('action', `${tab}.%`);
  const { data } = await q;
  return { props: { rows: data || [], tab } };
});
