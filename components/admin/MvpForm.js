import { useState } from 'react';
import { STAGE_NAMES } from '../../lib/pmgc';
import { ImagePicker } from '../../lib/upload';
import { api } from '../../lib/api';
import s from '../../styles/admin.module.css';

const SCOPES = ['Overall', ...STAGE_NAMES];

export default function MvpForm({ me, isOwner, onDone }) {
  const [scope, setScope] = useState('Overall');
  const [player, setPlayer] = useState('');
  const [team, setTeam] = useState('');
  const [note, setNote] = useState('');
  const [image, setImage] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');

  const send = async () => {
    setBusy(true); setErr(''); setMsg('');
    try {
      const r = await api('POST', '/api/admin/mvps', { scope, player_name: player, team_name: team, note, image_url: image });
      setMsg(r.published ? 'Published.' : 'Sent to the owner for review.');
      setPlayer(''); setTeam(''); setNote(''); setImage('');
      if (onDone) onDone();
    } catch (e) { setErr(e.message); }
    setBusy(false);
  };

  return (
    <div className={s.panel}>
      <h2>{isOwner ? 'Publish an MVP' : 'Submit an MVP'}</h2>
      {err && <div className={s.err}>{err}</div>}
      {msg && <div className={s.ok}>{msg}</div>}
      <div className={s.field}><label htmlFor="sc">Scope</label>
        <select id="sc" className={s.input} value={scope} onChange={(e) => setScope(e.target.value)}>{SCOPES.map((n) => <option key={n} value={n}>{n}</option>)}</select></div>
      <div className={s.field}><label htmlFor="pn">Player name *</label><input id="pn" className={s.input} maxLength={60} value={player} onChange={(e) => setPlayer(e.target.value)} /></div>
      <div className={s.field}><label htmlFor="tn">Team</label><input id="tn" className={s.input} maxLength={60} value={team} onChange={(e) => setTeam(e.target.value)} /></div>
      <div className={s.field}><label htmlFor="nt">Note</label><textarea id="nt" className={s.input} rows={2} maxLength={300} value={note} onChange={(e) => setNote(e.target.value)} /></div>
      <div className={s.field}><label>Photo</label><ImagePicker label="photo" value={image} onChange={setImage} userId={me.id} round /></div>
      <button className={s.btn} disabled={busy || !player.trim()} onClick={send}>{isOwner ? 'Publish' : 'Submit for Review'}</button>
    </div>
  );
}
