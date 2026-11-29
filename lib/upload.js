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
