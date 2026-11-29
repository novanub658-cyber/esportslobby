import Head from 'next/head';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { supabaseBrowser } from '../../lib/supabase/browser';
import s from '../../styles/admin.module.css';

const STRONG = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;
const TYPES = ['invite', 'recovery', 'magiclink', 'signup', 'email'];
// We read the link ourselves, so every kind of Supabase link works.
const client = () => supabaseBrowser({ auth: { detectSessionInUrl: false } });

// Opened from an invitation (or password-reset) link. The person sets their password here.
export default function Accept() {
  const [state, setState] = useState('loading'); // loading | confirm | ready | invalid
  const [info, setInfo] = useState(null);
  const [reason, setReason] = useState('');
  const [pw, setPw] = useState('');
  const [pw2, setPw2] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const finish = async (error) => {
    if (error) { setReason(error.message || ''); setState('invalid'); return; }
    window.history.replaceState(null, '', window.location.pathname);
    const { data } = await client().auth.getSession();
    setState(data.session ? 'ready' : 'invalid');
  };

  useEffect(() => {
    (async () => {
      const sb = client();
      const q = new URLSearchParams(window.location.search);
      const h = new URLSearchParams(window.location.hash.replace(/^#/, ''));
      const token_hash = q.get('token_hash');
      const type = q.get('type');
      if (token_hash && TYPES.includes(type)) { setInfo({ token_hash, type }); setState('confirm'); return; }
      if (q.get('code')) { const { error } = await sb.auth.exchangeCodeForSession(q.get('code')); await finish(error); return; }
      if (h.get('access_token') && h.get('refresh_token')) {
        const { error } = await sb.auth.setSession({ access_token: h.get('access_token'), refresh_token: h.get('refresh_token') });
        await finish(error);
        return;
      }
      if (h.get('error_description')) { setReason(h.get('error_description')); setState('invalid'); return; }
      const { data } = await sb.auth.getSession();
      setState(data.session ? 'ready' : 'invalid');
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // The one-time link is only used when the person presses this button.
  const confirm = async () => {
    setBusy(true);
    const { error } = await client().auth.verifyOtp({ token_hash: info.token_hash, type: info.type });
    setBusy(false);
    await finish(error);
  };

  const save = async (e) => {
    e.preventDefault();
    setErr('');
    if (!STRONG.test(pw)) { setErr('Use at least 8 characters, with at least one letter and one number.'); return; }
    if (pw !== pw2) { setErr('The two passwords do not match.'); return; }
    setBusy(true);
    const { error } = await client().auth.updateUser({ password: pw });
    if (error) { setErr(error.message); setBusy(false); return; }
    window.location.href = '/admin';
  };

  return (
    <div className={s.root}>
      <Head><title>Set your password | Dashboard</title><meta name="robots" content="noindex,nofollow" /></Head>
      <div className={s.center}>
        <div className={s.box}>
          <div className={s.brand} style={{ padding: 0, marginBottom: 14 }}>esports <b>lobby.gg</b></div>
          {state === 'loading' && <p className={s.muted}>Checking your linkâ€¦</p>}
          {state === 'confirm' && (
            <>
              <h1>You are invited</h1>
              <p className={s.muted}>Press the button to start setting up your editor account.</p>
              <button className={s.btn} style={{ width: '100%' }} onClick={confirm} disabled={busy}>{busy ? 'Checkingâ€¦' : 'Continue'}</button>
            </>
          )}
          {state === 'invalid' && (
            <>
              <h1>Link not valid</h1>
              <p className={s.muted}>This link has expired or was already used. Ask the owner to send a new invitation, or <Link href="/admin/login" style={{ color: '#ff8a4d' }}>log in</Link> if you already have a password.</p>
              {reason && <p className={s.muted} style={{ fontSize: 13, wordBreak: 'break-word' }}>Detail: {reason}</p>}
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
              <button className={s.btn} style={{ width: '100%' }} disabled={busy}>{busy ? 'Savingâ€¦' : 'Save password and continue'}</button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
