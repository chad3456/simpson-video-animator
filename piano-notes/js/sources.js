// Song lookup. Needs no keys:
// - Apple's iTunes Search API: titles, artists, artwork and a 30-second preview.
// - Spotify and YouTube oEmbed: turn a pasted link into a song title.
// Optional, with the user's own token: Genius search for the lyrics page.

// Apple's search answers 403 now and then when asked too often: wait and retry.
const j = async (url, opts, tries = 3) => {
  for (let i = 0; ; i++) {
    const r = await fetch(url, opts);
    if (r.ok) return r.json();
    if (i + 1 >= tries || ![403, 429, 500, 502, 503].includes(r.status)) {
      const e = new Error(`${new URL(url).host} answered ${r.status}`);
      e.http = r.status;
      throw e;
    }
    await new Promise(res => setTimeout(res, 1200 * (i + 1)));
  }
};

export async function searchSongs(term, limit = 8) {
  const u = `https://itunes.apple.com/search?media=music&entity=song&limit=${limit}&term=${encodeURIComponent(term)}`;
  const d = await j(u);
  return d.results.map(r => ({
    id: 'itunes-' + r.trackId,
    title: r.trackName,
    artist: r.artistName,
    album: r.collectionName,
    art: (r.artworkUrl100 || '').replace('100x100', '200x200'),
    preview: r.previewUrl,
    link: r.trackViewUrl,
    year: (r.releaseDate || '').slice(0, 4),
  }));
}

async function lookupItunes(id) {
  const d = await j(`https://itunes.apple.com/lookup?id=${encodeURIComponent(id)}`);
  const r = d.results?.[0];
  return r ? `${r.trackName || r.collectionName} ${r.artistName}` : null;
}

// Turn a pasted link into search words. Returns null when it is not a link we know.
export async function linkToQuery(text) {
  const t = text.trim();
  if (!/^https?:\/\//i.test(t)) return null;
  const u = new URL(t);
  const host = u.hostname.replace(/^www\.|^m\./, '');
  if (host.endsWith('spotify.com')) {
    const d = await j(`https://open.spotify.com/oembed?url=${encodeURIComponent(t)}`);
    // Spotify's oEmbed gives the title only; the page title holds the artist.
    return { query: d.title, from: 'Spotify' };
  }
  if (host === 'youtube.com' || host === 'youtu.be' || host === 'music.youtube.com') {
    const d = await j(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(t.replace('music.youtube.com', 'www.youtube.com'))}`);
    const clean = d.title.replace(/\((official|lyric|lyrics|audio|video|full|hd|4k)[^)]*\)|\[[^\]]*\]|official (music )?video|lyrics?/gi, '').replace(/\s+/g, ' ').trim();
    return { query: clean, from: 'YouTube' };
  }
  if (host.endsWith('music.apple.com') || host.endsWith('itunes.apple.com')) {
    const id = u.searchParams.get('i') || (u.pathname.match(/\/(\d+)(?:$|\?)/) || [])[1];
    const q = id ? await lookupItunes(id) : null;
    return q ? { query: q, from: 'Apple Music' } : null;
  }
  if (host.endsWith('genius.com')) {
    const slug = u.pathname.split('/').pop().replace(/-lyrics$/, '').replace(/-/g, ' ');
    return { query: slug, from: 'Genius' };
  }
  return null;
}

export async function fetchPreview(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`Preview answered ${r.status}`);
  return r.arrayBuffer();
}

export async function geniusSearch(q, token) {
  if (!token) return null;
  const d = await j(`https://api.genius.com/search?q=${encodeURIComponent(q)}`, { headers: { Authorization: `Bearer ${token}` } });
  const h = d.response?.hits?.[0]?.result;
  return h ? { url: h.url, title: h.full_title } : null;
}

export const geniusSearchLink = q => `https://genius.com/search?q=${encodeURIComponent(q)}`;
export const spotifySearchLink = q => `https://open.spotify.com/search/${encodeURIComponent(q)}`;
export const youtubeTutorialLink = q => `https://www.youtube.com/results?search_query=${encodeURIComponent(q + ' piano notes tutorial')}`;
