import Head from 'next/head';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { supabaseBrowser } from '../../lib/supabase/browser';
import s from '../../styles/admin.module.css';

// [label, link]. Items without a link are coming in the next steps.
const OWNER_NAV = [
  ['Overview', '/admin/owner'], ['All Articles', '/admin/owner/articles?view=all'],
  ['Published', '/admin/owner/articles?view=published'], ['Drafts', '/admin/owner/articles?view=drafts'],
  ['Pending Approvals', '/admin/owner/articles?view=pending'], ['Categories', '/admin/owner/categories'],
  ['Import News', '/admin/owner/news-import'],
  ['Media Library', '/admin/owner/media'], ['PMGC Updates', '/admin/owner/pmgc'], ['Teams', '/admin/owner/teams'],
  ['MVP List', '/admin/owner/mvps'], ['Manage Admins', '/admin/owner/admins'],
  ['Analytics', '/admin/owner/analytics'], ['Settings', '/admin/owner/settings'], ['Activity Logs', '/admin/owner/logs'],
];
const EDITOR_NAV = [
  ['Overview', '/admin/editor'], ['Write New Article', '/admin/editor/write'], ['Import News', '/admin/editor/news-import'],
  ['My Articles', '/admin/editor/articles?view=all'], ['Drafts', '/admin/editor/articles?view=drafts'],
  ['Submitted Articles', '/admin/editor/articles?view=submitted'], ['PMGC Updates', '/admin/editor/pmgc'],
  ['Teams', '/admin/editor/teams'], ['MVP List', '/admin/editor/mvps'], ['Media Uploads', '/admin/editor/media'],
  ['Profile', '/admin/editor/profile'],
];

// Shows a date in the visitor's own time zone (after the page loads).
export function LocalTime({ iso }) {
  const [txt, setTxt] = useState(iso ? iso.slice(0, 10) : '—');
  useEffect(() => {
    if (iso) setTxt(new Date(iso).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }));
  }, [iso]);
  return <span>{iso ? txt : '—'}</span>;
}

export default function AdminShell({ me, title, children }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const nav = me.role === 'owner' ? OWNER_NAV : EDITOR_NAV;

  const logout = async () => {
    await supabaseBrowser().auth.signOut();
    window.location.href = '/admin/login';
  };

  return (
    <div className={s.root}>
      <Head>
        <title>{title} | Dashboard</title>
        <meta name="robots" content="noindex,nofollow" />
      </Head>
      <div className={s.shell}>
        <aside className={`${s.side}${open ? ' ' + s.open : ''}`}>
          <div className={s.brand}>esports <b>lobby.gg</b></div>
          <div className={s.role}>{me.role === 'owner' ? 'Owner' : 'Editor'}</div>
          <nav className={s.nav} onClick={() => setOpen(false)}>
            {nav.map(([label, href]) =>
              href ? (
                <Link key={label} href={href} className={(href.includes('?') ? router.asPath === href : router.asPath.split('?')[0] === href) ? s.on : ''}>{label}</Link>
              ) : (
                <span key={label}>{label}<i className={s.soon}>Soon</i></span>
              )
            )}
          </nav>
        </aside>
        <div className={s.main}>
          <header className={s.top}>
            <button className={s.menu} type="button" aria-label="Open menu" onClick={() => setOpen((o) => !o)}>☰</button>
            <h1>{title}</h1>
            <div className={s.who}>{me.name}</div>
            <Link className={s.ghost} href="/" target="_blank">View site</Link>
            <button className={s.ghost} type="button" onClick={logout}>Log out</button>
          </header>
          <div className={s.content}>{children}</div>
        </div>
      </div>
    </div>
  );
}
