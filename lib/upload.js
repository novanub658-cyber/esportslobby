import { useState } from 'react';
import { supabaseBrowser } from './supabase/browser';

const EXT = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };

// Uploads one picture to secure storage as the logged-in person and records it in the media library.
export async function uploadImage(file, userId) {
  if (!EXT[file.type]) throw new Error('Use a JPG, PNG or WebP picture.');
  if (file.size > 5 * 1024 * 1024) throw new Error('That picture is bigger than 5 MB.');
  const sb = supabaseBrowser();
  const path = `${userId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${EXT[file.type]}`;
  const up = await sb.storage.from('media').upload(path, file, { contentType: file.type, upsert: false });
  if (up.error) throw new Error(up.error.message);
  const { data } = sb.storage.from('media').getPublicUrl(path);
  const ins = await sb.from('media').insert({ path, url: data.publicUrl, uploaded_by: userId });
  if (ins.error) throw new Error(ins.error.message);
  return data.publicUrl;
}

// Small reusable upload button used by TeamForm and MvpForm.
export function ImagePicker({ label, value, onChange, userId, round }) {
  const [busy, setBusy] = useState(false);
  const pick = async (e) => {
    const file = e.target.files[0]; e.target.value = '';
    if (!file) return;
    setBusy(true);
    try { onChange(await uploadImage(file, userId)); } catch (x) { window.alert(x.message); }
    setBusy(false);
  };
  return (
    <div>
      {value && <img src={value} alt="" style={{ width: round ? 56 : 72, height: round ? 56 : 72, borderRadius: round ? '50%' : 12, objectFit: 'cover', display: 'block', marginBottom: 8, border: '1px solid #26262b' }} />}
      <label style={{ display: 'inline-block', cursor: 'pointer', background: '#1b1b20', border: '1px solid #2c2c32', borderRadius: 10, padding: '7px 11px', fontSize: 13 }}>
        {busy ? 'Uploading…' : value ? `Replace ${label}` : `Upload ${label}`}
        <input type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={pick} disabled={busy} />
      </label>
      {value && <button type="button" onClick={() => onChange('')} style={{ marginLeft: 8, background: 'none', border: 0, color: '#9a9aa2', cursor: 'pointer', fontSize: 13 }}>Remove</button>}
    </div>
  );
}
