import AdminShell from '../../../components/admin/AdminShell';
import NewsImport from '../../../components/admin/NewsImport';
import { withRole } from '../../../lib/auth';

export default function OwnerNewsImport({ me }) {
  return (
    <AdminShell me={me} title="Import News">
      <NewsImport writeUrl="/admin/owner/edit" />
    </AdminShell>
  );
}

export const getServerSideProps = withRole(['owner'], async () => ({ props: {} }));
