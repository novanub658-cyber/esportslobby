import Head from 'next/head';
import { useState } from 'react';
import { getSessionProfile } from '../../lib/auth';
import { supabaseBrowser } from '../../lib/supabase/browser';
import s from '../../styles/admin.module.css';

export default function Login({ noAccess, detail }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');

  const login = async (e) => {
    e.preventDefault();
    setBusy(true); setErr(''); setMsg('');
    const { error } = await supabaseBrowser().auth.signInWithPassword({ email: email.trim(), password });
    if (error) {
      setErr(/invalid login/i.test(error.message) ? 'Incorrect email or password.' : error.message);
      setBusy(false);
      return;
    }
    window.location.href = '/admin';
  };

  const forgot = async () => {
    setErr(''); setMsg('');
    if (!email.trim()) { setErr('Type your email above first.'); return; }
    const { error } = await supabaseBrowser().auth.resetPasswordForEmail(email.trim(), { redirectTo: window.location.origin + '/admin/accept' });
    if (error) setErr(error.message);
    else setMsg('If that email has an account, a reset link is on its way.');
  };

  const logout = async () => { await supabaseBrowser().auth.signOut(); window.location.href = '/admin/login'; };

  return (
    <div className={s.root}>
      <Head><title>Log in | Dashboard</title><meta name="robots" content="noindex,nofollow" /></Head>
      <div className={s.center}>
        <div className={s.box}>
          <div className={s.brand} style={{ padding: 0, marginBottom: 14 }}>esports <b>lobby.gg</b></div>
          <h1>Dashboard log in</h1>
          <p className={s.muted} style={{ marginTop: 0 }}>For the owner and invited editors.</p>
          {noAccess ? (
            <>
              <div className={s.err}>This account does not have dashboard access.</div>
              {detail && <p className={s.muted} style={{ fontSize: 13, wordBreak: 'break-word' }}>Technical detail: {detail}</p>}
              <button className={s.ghost} type="button" onClick={logout}>Log out</button>
            </>
          ) : (
            <form onSubmit={login}>
              {err && <div className={s.err}>{err}</div>}
              {msg && <div className={s.ok}>{msg}</div>}
              <div className={s.field}>
                <label htmlFor="em">Email</label>
                <input id="em" className={s.input} type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <div className={s.field}>
                <label htmlFor="pw">Password</label>
                <div className={s.pw}>
                  <input id="pw" className={s.input} type={show ? 'text' : 'password'} autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
                  <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? 'Hide password' : 'Show password'}>{show ? 'Hide' : 'Show'}</button>
                </div>
              </div>
              <button className={s.btn} style={{ width: '100%' }} disabled={busy}>{busy ? 'Logging in…' : 'Log in'}</button>
              <p style={{ textAlign: 'center', marginBottom: 0 }}><button type="button" className={s.linkbtn} onClick={forgot}>Forgot password?</button></p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export async function getServerSideProps(ctx) {
  const { user, profile, profileError } = await getSessionProfile(ctx);
  if (user && profile) return { redirect: { destination: '/admin', permanent: false } };
  const noAccess = !!user && !profile;
  // Shown only to the person who is logged in, so they (and we) can see the real reason.
  const detail = noAccess ? profileError || `No profile row found for user id ${user.id}` : null;
  return { props: { noAccess, detail } };
}
