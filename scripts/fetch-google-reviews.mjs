/**
 * Scarica le recensioni Google del profilo e le salva in data/google-reviews.json
 * nello stesso formato usato dal sito.
 *
 * Gira SOLO su GitHub Actions: la chiave API resta nei Secrets del repository
 * e non finisce mai nel sito pubblico.
 *
 * Variabili d'ambiente richieste:
 *   GOOGLE_PLACES_API_KEY  chiave API (Places API New abilitata)
 *   GOOGLE_PLACE_ID        Place ID della struttura
 * Opzionale:
 *   MIN_RATING             voto minimo da pubblicare (default 4)
 *
 * Nota: l'API di Google restituisce al massimo 5 recensioni per scheda.
 */

import { writeFileSync, mkdirSync, readFileSync, existsSync } from 'node:fs';

const KEY = process.env.GOOGLE_PLACES_API_KEY;
const PLACE_ID = process.env.GOOGLE_PLACE_ID;
const MIN_RATING = Number(process.env.MIN_RATING || 4);
const LANGS = ['it', 'en', 'de', 'fr'];
const OUT = 'data/google-reviews.json';

if (!KEY || !PLACE_ID) {
  console.log('Chiave o Place ID mancanti: nessun aggiornamento (il sito continua a funzionare).');
  process.exit(0);
}

async function fetchLang(languageCode) {
  const url = `https://places.googleapis.com/v1/places/${encodeURIComponent(PLACE_ID)}?languageCode=${languageCode}`;
  const res = await fetch(url, {
    headers: {
      'X-Goog-Api-Key': KEY,
      'X-Goog-FieldMask': 'id,displayName,rating,userRatingCount,reviews',
    },
  });
  if (!res.ok) throw new Error(`Google API ${res.status}: ${(await res.text()).slice(0, 200)}`);
  return res.json();
}

try {
  // Una chiamata per lingua: Google restituisce il testo tradotto + l'originale
  const byLang = {};
  for (const l of LANGS) byLang[l] = await fetchLang(l);

  const base = byLang.it;
  const reviews = base.reviews || [];
  console.log(`Scheda: ${base.displayName?.text} — voto ${base.rating} su ${base.userRatingCount} recensioni`);
  console.log(`Recensioni restituite da Google: ${reviews.length}`);

  const out = [];
  for (const r of reviews) {
    if (typeof r.rating === 'number' && r.rating < MIN_RATING) {
      console.log(`  - scartata (${r.rating}★): ${r.authorAttribution?.displayName}`);
      continue;
    }
    const origLang = (r.originalText?.languageCode || r.text?.languageCode || 'it').slice(0, 2);
    const quote = (r.originalText?.text || r.text?.text || '').trim();
    if (!quote) continue;

    // testo tradotto e data relativa, presi dalla risposta di ciascuna lingua
    const t = {};
    const date = {};
    for (const l of LANGS) {
      const match = (byLang[l].reviews || []).find((x) => x.name === r.name);
      if (!match) continue;
      if (l !== origLang && match.text?.text) t[l] = match.text.text.trim();
      if (match.relativePublishTimeDescription) date[l] = match.relativePublishTimeDescription;
    }

    out.push({
      quote,
      orig: origLang,
      ...(Object.keys(t).length ? { t } : {}),
      who: r.authorAttribution?.displayName || '',
      ...(Object.keys(date).length ? { date } : {}),
      rating: r.rating,
      src: 'google',
    });
  }

  mkdirSync('data', { recursive: true });
  const json = JSON.stringify(out, null, 1) + '\n';
  const prev = existsSync(OUT) ? readFileSync(OUT, 'utf8') : '';
  writeFileSync(OUT, json);
  console.log(`Pubblicate: ${out.length} recensioni — file ${prev === json ? 'invariato' : 'aggiornato'}`);
} catch (err) {
  // Non far fallire il workflow: meglio tenere le recensioni precedenti che rompere il sito
  console.error('Errore nello scaricamento:', err.message);
  process.exit(0);
}
