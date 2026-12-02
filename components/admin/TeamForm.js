import { useState } from 'react';
import { ROLES } from '../../lib/teams';
import { ImagePicker } from '../../lib/upload';
import { api } from '../../lib/api';
import s from '../../styles/admin.module.css';

const blankPlayer = () => ({ name: '', ign: '', role: '', photo_url: '' });

export default function TeamForm({ me, isOwner, initial, onDone, listUrl }) {
  const [id, setId] = useState((initial && initial.id) || null);
  const [name, setName] = useState((initial && initial.name) || '');
  const [region, setRegion] = useState((initial && initial.region) || '');
  const [logo, setLogo] = useState((initial && initial.logo_url) || '');
  const [journey, setJourney] = useState((initial && initial.journey) || '');
  const [players, setPlayers] = useState((initial && initial.players && initial.players.length ? initial.players : [blankPlayer()]));
  const [status, setStatus] = useState((initial && initial.status) || null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');

  const setP = (i, k, v) => setPlayers((ps) => ps.map((p, n) => (n === i ? { ...p, [k]: v } : p)));
  const addP = () => players.length < 8 && setPlayers((ps) => [...ps, blankPlayer()]);
  const rmP = (i) => setPlayers((ps) => ps.filter((_, n) => n !== i));

  const send = async (action, extra = {}) => {
    setBusy(true); setErr(''); setMsg('');
    try {
      const r = await api(id ? 'PATCH' : 'POST', '/api/admin/teams', { id, action, name, region, logo_url: logo, journey, players, ...extra });
      if (action === 'save' || action === 'submit') {
        setStatus(r.status); setMsg(action === 'submit' ? 'Sent to the owner for review.' : 'Saved.');
        if (!id) setId(r.id);
        if (onDone) onDone();
      } else { if (onDone) onDone(true); }
    } catch (e) { setErr(e.message); }
    setBusy(false);
  };
  const reject = () => { const note = window.prompt('Why is this rejected?'); if (note && note.trim()) send('reject', { note }); };
  const del = async () => { if (!window.confirm(`Delete “${name}” for good?`)) return; setBusy(true); try { await api('DELETE', '/api/admin/teams', { id }); if (onDone) onDone(true); } catch (e) { setErr(e.message); } setBusy(false); };

  return (
    <div className={s.panel}>
      {status && <p className={s.muted} style={{ marginTop: 0 }}>Status: <span className={`${s.badge} ${s[status] || s.draft}`}>{status}</span></p>}
      {initial && initial.review_note && status === 'rejected' && <div className={s.note}><b>Rejected by the owner:</b> {initial.review_note}</div>}
      {err && <div className={s.err}>{err}</div>}
      {msg && <div className={s.ok}>{msg}</div>}

      <div className={s.field}><label htmlFor="tn">Team name *</label><input id="tn" className={s.input} maxLength={60} value={name} onChange={(e) => setName(e.target.value)} /></div>
      <div className={s.field}><label htmlFor="tr">Region / country</label><input id="tr" className={s.input} maxLength={40} value={region} onChange={(e) => setRegion(e.target.value)} /></div>
      <div className={s.field}><label>Team logo</label><ImagePicker label="logo" value={logo} onChange={setLogo} userId={me.id} /></div>
      <div className={s.field}><label htmlFor="tj">How they made it to PMGC</label>
        <textarea id="tj" className={s.input} rows={4} maxLength={2000} value={journey} onChange={(e) => setJourney(e.target.value)} placeholder="Their road to the tournament, qualifiers, notable wins…" /></div>

      <h2>Roster</h2>
      {players.map((p, i) => (
        <div key={i} className={s.playerrow}>
          <input className={s.input} placeholder="Player name" value={p.name} onChange={(e) => setP(i, 'name', e.target.value)} />
          <input className={s.input} placeholder="In-game ID" value={p.ign} onChange={(e) => setP(i, 'ign', e.target.value)} />
          <select className={s.input} value={p.role} onChange={(e) => setP(i, 'role', e.target.value)}>
            <option value="">Role…</option>{ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
          <ImagePicker label="photo" value={p.photo_url} onChange={(v) => setP(i, 'photo_url', v)} userId={me.id} round />
          <button type="button" className={`${s.ghost} ${s.danger}`} style={{ padding: '6px 8px' }} onClick={() => rmP(i)} disabled={players.length <= 1}>✕</button>
        </div>
      ))}
      <button type="button" className={s.ghost} onClick={addP} disabled={players.length >= 8}>Add player</button>

      <div className={s.row} style={{ marginTop: 16 }}>
        {isOwner ? (
          <>
            <button className={s.btn} disabled={busy} onClick={() => send('publish')}>{status === 'published' ? 'Save' : 'Publish'}</button>
            {status === 'published' && <button className={s.ghost} disabled={busy} onClick={() => send('unpublish')}>Unpublish</button>}
            {status === 'pending' && <button className={`${s.ghost} ${s.danger}`} disabled={busy} onClick={reject}>Reject</button>}
            {id && <button className={`${s.ghost} ${s.danger}`} disabled={busy} onClick={del}>Delete</button>}
          </>
        ) : (
          <>
            <button className={s.ghost} disabled={busy} onClick={() => send('save')}>Save as Draft</button>
            <button className={s.btn} disabled={busy} onClick={() => send('submit')}>Submit for Review</button>
          </>
        )}
      </div>
    </div>
  );
}
