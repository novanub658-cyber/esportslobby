import { useState } from 'react';
import { STAGE_NAMES } from '../../lib/pmgc';
import { api } from '../../lib/api';
import s from '../../styles/admin.module.css';

const blankRow = () => ({ team: '', mp: '', pp: '', ep: '' });

// Used by both the editor (submits for review) and the owner (publishes immediately).
export default function PmgcForm({ isOwner, onDone }) {
  const [stageName, setStageName] = useState(STAGE_NAMES[0]);
  const [customStage, setCustomStage] = useState('');
  const [matches, setMatches] = useState('');
  const [rows, setRows] = useState([blankRow(), blankRow()]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');

  const setRow = (i, k, v) => setRows((rs) => rs.map((r, n) => (n === i ? { ...r, [k]: v } : r)));
  const addRow = () => setRows((rs) => [...rs, blankRow()]);
  const removeRow = (i) => setRows((rs) => rs.filter((_, n) => n !== i));

  const send = async () => {
    setBusy(true); setErr(''); setMsg('');
    try {
      const name = stageName === 'Other' ? customStage.trim() : stageName;
      const r = await api('POST', '/api/admin/pmgc', { stageName: name, matches, rows });
      setMsg(r.published ? `Published. The PMGC pill on the site shows this within a minute.` : 'Sent to the owner for review.');
      setRows([blankRow(), blankRow()]); setMatches('');
      if (onDone) onDone();
    } catch (e) { setErr(e.message); }
    setBusy(false);
  };

  return (
    <div className={s.panel}>
      <h2>{isOwner ? 'Publish a PMGC update' : 'Submit a PMGC update'}</h2>
      <p className={s.muted} style={{ marginTop: 0 }}>
        {isOwner ? 'This goes live on the site immediately.' : 'The owner reviews this before it appears on the site.'}
        {' '}Total points are worked out automatically as placement points plus eliminations, and teams are ranked by total.
      </p>
      {err && <div className={s.err}>{err}</div>}
      {msg && <div className={s.ok}>{msg}</div>}

      <div className={s.row} style={{ alignItems: 'flex-end', marginBottom: 14 }}>
        <div className={s.field} style={{ marginBottom: 0 }}>
          <label htmlFor="stg">Stage</label>
          <select id="stg" className={s.input} value={stageName} onChange={(e) => setStageName(e.target.value)}>
            {STAGE_NAMES.map((n) => <option key={n} value={n}>{n}</option>)}
            <option value="Other">Other…</option>
          </select>
        </div>
        {stageName === 'Other' && (
          <div className={s.field} style={{ marginBottom: 0 }}>
            <label htmlFor="cs">Stage name</label>
            <input id="cs" className={s.input} value={customStage} onChange={(e) => setCustomStage(e.target.value)} />
          </div>
        )}
        <div className={s.field} style={{ marginBottom: 0, width: 160 }}>
          <label htmlFor="mm">Matches played</label>
          <input id="mm" className={s.input} type="number" min="0" value={matches} onChange={(e) => setMatches(e.target.value)} />
        </div>
      </div>

      <div className={s.pmhd}><span>Team</span><span>MP</span><span>PP</span><span>EP</span><span>Total</span><span></span></div>
      {rows.map((r, i) => (
        <div key={i} className={s.pmrow}>
          <input className={s.input} placeholder="Team name" value={r.team} onChange={(e) => setRow(i, 'team', e.target.value)} />
          <input className={s.input} type="number" min="0" value={r.mp} onChange={(e) => setRow(i, 'mp', e.target.value)} />
          <input className={s.input} type="number" min="0" value={r.pp} onChange={(e) => setRow(i, 'pp', e.target.value)} />
          <input className={s.input} type="number" min="0" value={r.ep} onChange={(e) => setRow(i, 'ep', e.target.value)} />
          <span className={s.muted}>{(Number(r.pp) || 0) + (Number(r.ep) || 0)}</span>
          <button type="button" className={`${s.ghost} ${s.danger}`} style={{ padding: '6px 8px' }} onClick={() => removeRow(i)} disabled={rows.length <= 1}>✕</button>
        </div>
      ))}
      <div className={s.row}>
        <button type="button" className={s.ghost} onClick={addRow}>Add team</button>
        <button type="button" className={s.btn} disabled={busy} onClick={send}>{isOwner ? 'Publish' : 'Submit for Review'}</button>
      </div>
    </div>
  );
}
