// Detecta el tipo de vídeo y devuelve la URL de inserción.
export function videoInfo(url) {
  if (!url) return null;
  const u = url.trim();

  // YouTube
  let m = u.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/);
  if (m) return { kind: 'youtube', embedUrl: `https://www.youtube.com/embed/${m[1]}` };

  // Vimeo
  m = u.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (m) return { kind: 'vimeo', embedUrl: `https://player.vimeo.com/video/${m[1]}` };

  // Archivo de vídeo (mp4/webm/mov o subido a /uploads)
  if (/\.(mp4|webm|mov)(\?.*)?$/i.test(u) || u.startsWith('/uploads/')) {
    return { kind: 'file', embedUrl: u };
  }

  // Por defecto, intentamos insertarlo como iframe genérico.
  return { kind: 'iframe', embedUrl: u };
}
