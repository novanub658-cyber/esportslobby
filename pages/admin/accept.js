import Head from 'next/head';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { supabaseBrowser } from '../../lib/supabase/browser';
import s from '../../styles/admin.module.css';

const STRONG = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;

// Opened from an invitation email (or a password-reset email). The person sets their password here.
export default function Accept() {
  const [state, setState] = useState('loading'); // loading | ready | invalid
  const [pw, setPw] = useState('');
  const [pw2, setPw2] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => {
    (async () => {
      const sb = supabaseBrowser();
      const code = new URLSearchParams(window.location.search).get('code');
      if (code) await sb.auth.exchangeCodeForSession(code);
      const { data } = await sb.auth.getSession(); // also reads tokens from an invitation link
      setState(data.session ? 'ready' : 'invalid');
    })();
  }, []);

  const save = async (e) => {
    e.preventDefault();
    setErr('');
    if (!STRONG.test(pw)) { setErr('Use at least 8 characters, with at least one letter and one number.'); return; }
    if (pw !== pw2) { setErr('The two passwords do not match.'); return; }
    setBusy(true);
    const { error } = await supabaseBrowser().auth.updateUser({ password: pw });
    if (error) { setErr(error.message); setBusy(false); return; }
    window.location.href = '/admin';
  };

  return (
    <div className={s.root}>
      <Head><title>Set your password | Dashboard</title><meta name="robots" content="noindex,nofollow" /></Head>
      <div className={s.center}>
        <div className={s.box}>
          <div className={s.brand} style={{ padding: 0, marginBottom: 14 }}>esports <b>lobby.gg</b></div>
          {state === 'loading' && <p className={s.muted}>Checking your link…</p>}
          {state === 'invalid' && (
            <>
              <h1>Link not valid</h1>
              <p className={s.muted}>This link has expired or was already used. Ask the owner to send a new invitation, or <Link href="/admin/login" style={{ color: '#ff8a4d' }}>log in</Link> if you already have a password.</p>
            </>
          )}
          {state === 'ready' && (
            <form onSubmit={save}>
              <h1>Set your password</h1>
              <p className={s.muted} style={{ marginTop: 0 }}>Choose a password to finish setting up your account.</p>
              {err && <div className={s.err}>{err}</div>}
              <div className={s.field}>
                <label htmlFor="p1">New password</label>
                <div className={s.pw}>
                  <input id="p1" className={s.input} type={show ? 'text' : 'password'} autoComplete="new-password" required value={pw} onChange={(e) => setPw(e.target.value)} />
                  <button type="button" onClick={() => setShow((v) => !v)}>{show ? 'Hide' : 'Show'}</button>
                </div>
              </div>
              <div className={s.field}>
                <label htmlFor="p2">Confirm password</label>
                <input id="p2" className={s.input} type={show ? 'text' : 'password'} autoComplete="new-password" required value={pw2} onChange={(e) => setPw2(e.target.value)} />
              </div>
              <button className={s.btn} style={{ width: '100%' }} disabled={busy}>{busy ? 'Saving…' : 'Save password and continue'}</button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
