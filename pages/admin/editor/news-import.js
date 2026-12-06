import AdminShell from '../../../components/admin/AdminShell';
import NewsImport from '../../../components/admin/NewsImport';
import { withRole } from '../../../lib/auth';

export default function EditorNewsImport({ me }) {
  return (
    <AdminShell me={me} title="Import News">
      <NewsImport writeUrl="/admin/editor/write" />
    </AdminShell>
  );
}

export const getServerSideProps = withRole(['editor'], async () => ({ props: {} }));
