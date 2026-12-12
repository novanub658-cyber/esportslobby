import { useState } from 'react';
import { useRouter } from 'next/router';
import s from '../../styles/admin.module.css';
import { api } from '../../lib/api';
import { uploadImage } from '../../lib/upload';
import { STATUS_LABEL } from '../../lib/articles';

// The article editor. Editors can save drafts and submit; only the owner can publish, reject or delete.
export default function ArticleForm({ me, categories, initial, isOwner, listUrl, editUrl }) {
  const router = useRouter();
  const [f, setF] = useState({
    title: (initial && initial.title) || '',
    subtitle: (initial && initial.subtitle) || '',
    body: (initial && initial.body) || '',
    region: (initial && initial.region) || '',
    category_id: (initial && initial.category_id) || '',
    author_name: (initial && initial.author_name) || me.name || '',
    featured_image: (initial && initial.featured_image) || '',
    featured_caption: (initial && initial.featured_caption) || '',
    seo_title: (initial && initial.seo_title) || '',
    seo_description: (initial && initial.seo_description) || '',
    seo_keywords: (initial && initial.seo_keywords) || '',
    tags: ((initial && initial.tags) || []).join(', '),
  });
  const [images, setImages] = useState((initial && initial.images) || []);
  const [id, setId] = useState((initial && initial.id) || null);
  const [status, setStatus] = useState((initial && initial.status) || null);
  const [busy, setBusy] = useState(false);
  const [upl, setUpl] = useState(false);
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');
  const [preview, setPreview] = useState(false);
  const [aiBusy, setAiBusy] = useState(false);
  const [aiErr, setAiErr] = useState('');
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));
  const catName = (categories.find((c) => c.id === f.category_id) || {}).name;

  const aiAutofill = async () => {
    setAiBusy(true); setAiErr('');
    try {
      const d = await api('POST', '/api/admin/ai-draft', { title: f.title, body: f.body, game: catName || '' });
      setF((p) => ({
        ...p,
        title: d.headline || p.title,
        subtitle: d.subtitle || p.subtitle,
        body: d.body || p.body,
        seo_title: d.seo_title || p.seo_title,
        seo_description: d.seo_description || p.seo_description,
        seo_keywords: d.seo_keywords || p.seo_keywords,
      }));
    } catch (x) { setAiErr(x.message); }
    setAiBusy(false);
  };

  const pickFeatured = async (e) => {
    const file = e.target.files[0]; e.target.value = '';
    if (!file) return;
    setUpl(true); setErr('');
    try { set('featured_image', await uploadImage(file, me.id)); } catch (x) { setErr(x.message); }
    setUpl(false);
  };
  const addImage = async (e) => {
    const file = e.target.files[0]; e.target.value = '';
    if (!file) return;
    if (images.length >= 10) { setErr('You can add up to 10 extra images.'); return; }
    setUpl(true); setErr('');
    try { const url = await uploadImage(file, me.id); setImages((a) => [...a, { url, caption: '' }]); } catch (x) { setErr(x.message); }
    setUpl(false);
  };

  const send = async (action, extra = {}) => {
    setBusy(true); setErr(''); setMsg('');
    try {
      const r = await api(id ? 'PATCH' : 'POST', '/api/admin/articles', { ...f, images, id, action, ...extra });
      if (action === 'save') {
        setStatus(r.status); setMsg('Saved.');
        if (!id) { setId(r.id); router.replace(`${editUrl}?id=${r.id}`, undefined, { shallow: true }); }
      } else {
        router.push(listUrl);
        return;
      }
    } catch (x) { setErr(x.message); }
    setBusy(false);
  };

  const reject = () => {
    const note = window.prompt('Why is this article rejected? The editor will see this note.');
    if (note && note.trim()) send('reject', { note });
  };
  const del = async () => {
    if (!window.confirm('Delete this article for good?')) return;
    setBusy(true); setErr('');
    try { await api('DELETE', '/api/admin/articles', { id }); router.push(listUrl); return; } catch (x) { setErr(x.message); }
    setBusy(false);
  };

  const paragraphs = f.body.split(/\n\s*\n/).filter((p) => p.trim());

  return (
    <div>
      {status && <p className={s.muted} style={{ marginTop: 0 }}>Status: <span className={`${s.badge} ${s[status]}`}>{STATUS_LABEL[status]}</span></p>}
      {initial && initial.review_note && status === 'rejected' && (
        <div className={s.note}><b>Rejected by the owner:</b> {initial.review_note}</div>
      )}
      {err && <div className={s.err}>{err}</div>}
      {msg && <div className={s.ok}>{msg}</div>}

      {preview && (
        <div className={s.preview}>
          <small className={s.muted}>PREVIEW · {f.region === 'india' ? 'India' : f.region === 'global' ? 'Global' : 'No region'}{catName ? ` · ${catName}` : ''}</small>
          <h2>{f.title || 'Headline'}</h2>
          {f.subtitle && <p className={s.muted}>{f.subtitle}</p>}
          <p className={s.muted} style={{ fontSize: 13 }}>By {f.author_name || 'Author'}</p>
          {f.featured_image && <img src={f.featured_image} alt="" />}
          {f.featured_caption && <p className={s.muted} style={{ fontSize: 13 }}>{f.featured_caption}</p>}
          {paragraphs.map((p, i) => <p key={i}>{p}</p>)}
          {images.map((im, i) => (<div key={i}><img src={im.url} alt="" />{im.caption && <p className={s.muted} style={{ fontSize: 13 }}>{im.caption}</p>}</div>))}
        </div>
      )}

      <div className={s.formgrid}>
        <div>
          <div className={s.panel}>
            <div className={s.row} style={{ marginBottom: 12 }}>
              <button type="button" className={s.btn} disabled={aiBusy} onClick={aiAutofill}>
                {aiBusy ? 'Thinking…' : 'Autofill with AI'}
              </button>
              <span className={s.muted} style={{ fontSize: 13 }}>
                Drafts from the headline and text already in this form. Always read and edit before publishing — it can get things wrong.
              </span>
            </div>
            {aiErr && <div className={s.err}>{aiErr}</div>}
            <div className={s.field}><label htmlFor="t">Article headline *</label>
              <input id="t" className={s.input} maxLength={150} value={f.title} onChange={(e) => set('title', e.target.value)} /></div>
            <div className={s.field}><label htmlFor="st">Article subtitle</label>
              <input id="st" className={s.input} maxLength={200} value={f.subtitle} onChange={(e) => set('subtitle', e.target.value)} /></div>
            <div className={s.field}><label htmlFor="b">Main article content (leave a blank line between paragraphs)</label>
              <textarea id="b" className={`${s.input} ${s.textarea}`} value={f.body} onChange={(e) => set('body', e.target.value)} /></div>
          </div>

          <div className={s.panel}>
            <h2>Featured image</h2>
            {f.featured_image && <img className={s.thumb} src={f.featured_image} alt="" />}
            <div className={s.row}>
              <label className={s.ghost} style={{ cursor: 'pointer' }}>{upl ? 'Uploading…' : f.featured_image ? 'Replace image' : 'Upload image'}
                <input type="file" accept="image/jpeg,image/png,image/webp" onChange={pickFeatured} hidden disabled={upl} /></label>
              {f.featured_image && <button type="button" className={s.ghost} onClick={() => set('featured_image', '')}>Remove</button>}
            </div>
            <div className={s.field} style={{ marginTop: 12 }}><label htmlFor="fc">Image caption</label>
              <input id="fc" className={s.input} maxLength={200} value={f.featured_caption} onChange={(e) => set('featured_caption', e.target.value)} /></div>
            <p className={s.muted} style={{ fontSize: 13, marginBottom: 0 }}>JPG, PNG or WebP, up to 5 MB.</p>
          </div>

          <div className={s.panel}>
            <h2>Additional images</h2>
            {images.map((im, i) => (
              <div key={i} className={s.imgrow}>
                <img src={im.url} alt="" />
                <input className={s.input} placeholder="Caption" maxLength={200} value={im.caption || ''}
                  onChange={(e) => setImages((a) => a.map((x, n) => (n === i ? { ...x, caption: e.target.value } : x)))} />
                <button type="button" className={s.ghost} onClick={() => setImages((a) => a.filter((_, n) => n !== i))}>Remove</button>
              </div>
            ))}
            <label className={s.ghost} style={{ cursor: 'pointer', display: 'inline-block' }}>{upl ? 'Uploading…' : 'Add image'}
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={addImage} hidden disabled={upl} /></label>
          </div>
        </div>

        <div>
          <div className={s.panel}>
            <div className={s.field}><label>Region *</label>
              <div className={s.chips}>
                {[['india', 'INDIA'], ['global', 'GLOBAL']].map(([v, l]) => (
                  <label key={v} className={`${s.chip} ${f.region === v ? s.chipOn : ''}`}>
                    <input type="radio" name="region" checked={f.region === v} onChange={() => set('region', v)} />{l}</label>
                ))}
              </div></div>
            <div className={s.field}><label htmlFor="cat">Game category *</label>
              <select id="cat" className={s.input} value={f.category_id} onChange={(e) => set('category_id', e.target.value)}>
                <option value="">Choose a category…</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              {categories.length === 0 && <small className={s.muted}>No categories yet. Ask the owner to add some.</small>}</div>
            <div className={s.field}><label htmlFor="au">Author name *</label>
              <input id="au" className={s.input} maxLength={80} value={f.author_name} onChange={(e) => set('author_name', e.target.value)} /></div>
            <div className={s.field}><label htmlFor="tg">Tags (separate with commas)</label>
              <input id="tg" className={s.input} value={f.tags} onChange={(e) => set('tags', e.target.value)} /></div>
          </div>
          <div className={s.panel}>
            <h2>SEO</h2>
            <div className={s.field}><label htmlFor="s1">SEO title</label>
              <input id="s1" className={s.input} maxLength={70} value={f.seo_title} onChange={(e) => set('seo_title', e.target.value)} /></div>
            <div className={s.field}><label htmlFor="s2">SEO description</label>
              <textarea id="s2" className={s.input} rows={3} maxLength={160} value={f.seo_description} onChange={(e) => set('seo_description', e.target.value)} /></div>
            <div className={s.field}><label htmlFor="s3">SEO keywords</label>
              <input id="s3" className={s.input} maxLength={200} value={f.seo_keywords} onChange={(e) => set('seo_keywords', e.target.value)} /></div>
          </div>
        </div>
      </div>

      <div className={s.row} style={{ marginTop: 6 }}>
        {isOwner ? (
          <>
            <button className={s.btn} type="button" disabled={busy || upl} onClick={() => send('publish')}>{status === 'published' ? 'Save and keep published' : status === 'pending' ? 'Approve and publish' : 'Publish'}</button>
            <button className={s.ghost} type="button" disabled={busy || upl} onClick={() => send('save')}>Save</button>
            {status === 'pending' && <button className={`${s.ghost} ${s.danger}`} type="button" disabled={busy} onClick={reject}>Reject</button>}
            {status === 'published' && <button className={s.ghost} type="button" disabled={busy} onClick={() => send('unpublish')}>Unpublish</button>}
            {id && <button className={`${s.ghost} ${s.danger}`} type="button" disabled={busy} onClick={del}>Delete</button>}
          </>
        ) : (
          <>
            <button className={s.ghost} type="button" disabled={busy || upl} onClick={() => send('save')}>Save as Draft</button>
            <button className={s.btn} type="button" disabled={busy || upl} onClick={() => send('submit')}>Submit for Review</button>
          </>
        )}
        <button className={s.ghost} type="button" onClick={() => { setPreview((p) => !p); window.scrollTo(0, 0); }}>{preview ? 'Hide preview' : 'Preview Article'}</button>
      </div>
      {!isOwner && <p className={s.muted} style={{ fontSize: 13 }}>Saving moves the article back to Draft. Submit it again when it is ready for the owner to review.</p>}
    </div>
  );
}
