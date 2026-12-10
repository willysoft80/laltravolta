// Genera le home statiche /en/, /de/, /fr/ a partire da index.html (la pagina italiana).
// Uso:  node scripts/build-lang.mjs
// Viene eseguito anche dai workflow di deploy, quindi en/index.html, de/index.html e
// fr/index.html non vanno modificati a mano (e non sono nel repository: vedi .gitignore).
// I testi visibili arrivano dall'oggetto COPY dentro index.html; qui ci sono solo
// i meta del <head>, i testi alternativi delle foto e poco altro.

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://www.laltravolta.it';
const src = readFileSync(join(ROOT, 'index.html'), 'utf8');

// --- testi del sito (COPY, FAQS) presi direttamente dallo script di index.html
const a = src.indexOf('const COPY = {');
const b = src.indexOf('let GOOGLE_REVIEWS = [];');
if (a < 0 || b < 0) throw new Error('Blocco COPY/FAQS non trovato in index.html');
const { COPY, FAQS } = new Function(src.slice(a, b) + '\nreturn { COPY, FAQS };')();

const META = {
  en: {
    locale: 'en_GB',
    title: "L'altra Volta · Holiday home in San Pietro Vernotico, Salento",
    desc: 'Holiday home with a stone star vault in San Pietro Vernotico, Salento: private garden, sleeps 4, two seas minutes away. Book on WhatsApp.',
    ogTitle: "L'altra Volta · Holiday home in Salento",
    ogDesc: 'Apartment with a stone star vault in San Pietro Vernotico, minutes from the Salento sea. Private garden, sleeps 4.',
    imgAlt: "L'altra Volta · holiday home in Salento: living room with stone star vault",
    intro: 'HOLIDAY HOME', skip: 'Skip to content', langLabel: 'Language', langMenu: 'Choose language', quick: 'Quick contacts'
  },
  de: {
    locale: 'de_DE',
    title: "L'altra Volta · Ferienhaus in San Pietro Vernotico, Salento",
    desc: 'Ferienhaus mit steinernem Sterngewölbe in San Pietro Vernotico im Salento: privater Garten, 4 Schlafplätze, zwei Meere in wenigen Minuten. Buchung per WhatsApp.',
    ogTitle: "L'altra Volta · Ferienhaus im Salento",
    ogDesc: 'Wohnung mit steinernem Sterngewölbe in San Pietro Vernotico, wenige Minuten vom Meer des Salento. Privater Garten, 4 Schlafplätze.',
    imgAlt: "L'altra Volta · Ferienhaus im Salento: Wohnzimmer mit steinernem Sterngewölbe",
    intro: 'FERIENHAUS', skip: 'Zum Inhalt springen', langLabel: 'Sprache', langMenu: 'Sprache wählen', quick: 'Schnellkontakt'
  },
  fr: {
    locale: 'fr_FR',
    title: "L'altra Volta · Maison de vacances, San Pietro Vernotico, Salento",
    desc: 'Maison de vacances avec voûte étoilée en pierre à San Pietro Vernotico (Salento) : jardin privé, 4 couchages, deux mers à quelques minutes.',
    ogTitle: "L'altra Volta · Maison de vacances dans le Salento",
    ogDesc: 'Appartement avec voûte étoilée en pierre à San Pietro Vernotico, à quelques minutes de la mer du Salento. Jardin privé, 4 couchages.',
    imgAlt: "L'altra Volta · maison de vacances dans le Salento : séjour avec voûte étoilée en pierre",
    intro: 'MAISON DE VACANCES', skip: 'Aller au contenu', langLabel: 'Langue', langMenu: 'Choisir la langue', quick: 'Contacts rapides'
  }
};

// Testi alternativi delle foto (usati anche come didascalie nella galleria a schermo intero)
const ALT = {
  "Soggiorno con volta a stella in pietra, casa vacanze L'altra Volta a San Pietro Vernotico nel Salento": {
    en: "Living room with stone star vault, L'altra Volta holiday home in San Pietro Vernotico, Salento",
    de: "Wohnzimmer mit steinernem Sterngewölbe, Ferienhaus L'altra Volta in San Pietro Vernotico im Salento",
    fr: "Séjour avec voûte étoilée en pierre, maison de vacances L'altra Volta à San Pietro Vernotico, Salento" },
  'La volta a stella in pietra leccese': { en: 'The star vault in Lecce stone', de: 'Das Sterngewölbe aus Lecce-Stein', fr: 'La voûte étoilée en pierre de Lecce' },
  'Soggiorno con volta a stella': { en: 'Living room with star vault', de: 'Wohnzimmer mit Sterngewölbe', fr: 'Séjour avec voûte étoilée' },
  'La volta a stella in pietra': { en: 'The stone star vault', de: 'Das steinerne Sterngewölbe', fr: 'La voûte étoilée en pierre' },
  'Soggiorno e zona pranzo': { en: 'Living and dining area', de: 'Wohn- und Essbereich', fr: 'Séjour et coin repas' },
  'Cucina completamente attrezzata': { en: 'Fully-equipped kitchen', de: 'Voll ausgestattete Küche', fr: 'Cuisine entièrement équipée' },
  'Cucina, dettaglio': { en: 'Kitchen, detail', de: 'Küche, Detail', fr: 'Cuisine, détail' },
  'Cucina e zona pranzo': { en: 'Kitchen and dining area', de: 'Küche und Essbereich', fr: 'Cuisine et coin repas' },
  'Zona pranzo con tavolo': { en: 'Dining area with table', de: 'Essbereich mit Tisch', fr: 'Coin repas avec table' },
  'Camera matrimoniale con letto e lampade a parete': { en: 'Double bedroom with bed and wall lamps', de: 'Doppelzimmer mit Bett und Wandleuchten', fr: 'Chambre double avec lit et appliques murales' },
  'Bagno con doccia': { en: 'Bathroom with shower', de: 'Bad mit Dusche', fr: 'Salle de bains avec douche' },
  'Lavanderia dedicata': { en: 'Dedicated laundry room', de: 'Eigene Waschküche', fr: 'Buanderie dédiée' },
  'Corte esterna con giardino privato': { en: 'Outdoor courtyard with private garden', de: 'Innenhof mit privatem Garten', fr: 'Cour extérieure avec jardin privé' },
  'Terrazza bianca con salottino esterno al tramonto': { en: 'White terrace with outdoor seating at sunset', de: 'Weiße Terrasse mit Sitzecke bei Sonnenuntergang', fr: 'Terrasse blanche avec salon extérieur au coucher du soleil' }
};

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const attr = (s) => esc(s).replace(/"/g, '&quot;');

function must(html, from, to, label) {
  if (!html.includes(from)) throw new Error(`Non trovato in index.html: ${label}`);
  return html.split(from).join(to);
}
function setMeta(html, re, value, label) {
  if (!re.test(html)) throw new Error(`Meta non trovato: ${label}`);
  return html.replace(re, (m, p1, _old, p3) => p1 + attr(value) + p3);
}

for (const [l, m] of Object.entries(META)) {
  let h = src;
  const url = `${SITE}/${l}/`;

  // <html>, <head>
  h = must(h, '<html lang="it" data-page-lang="it">', `<html lang="${l}" data-page-lang="${l}">`, 'tag html');
  h = h.replace(/<title>[^<]*<\/title>/, `<title>${esc(m.title)}</title>`);
  h = setMeta(h, /(<meta name="description" content=")([^"]*)(")/, m.desc, 'description');
  h = setMeta(h, /(<meta property="og:title" content=")([^"]*)(")/, m.ogTitle, 'og:title');
  h = setMeta(h, /(<meta property="og:description" content=")([^"]*)(")/, m.ogDesc, 'og:description');
  h = setMeta(h, /(<meta property="og:image:alt" content=")([^"]*)(")/, m.imgAlt, 'og:image:alt');
  h = setMeta(h, /(<meta name="twitter:image:alt" content=")([^"]*)(")/, m.imgAlt, 'twitter:image:alt');
  h = must(h, `<meta property="og:url" content="${SITE}/">`, `<meta property="og:url" content="${url}">`, 'og:url');
  h = must(h, `<link rel="canonical" href="${SITE}/">`, `<link rel="canonical" href="${url}">`, 'canonical');
  h = h.replace(/<meta property="og:locale"[^>]*>\n(<meta property="og:locale:alternate"[^>]*>\n)+/,
    `<meta property="og:locale" content="${m.locale}">\n` +
    ['it_IT', 'en_GB', 'de_DE', 'fr_FR'].filter((x) => x !== m.locale)
      .map((x) => `<meta property="og:locale:alternate" content="${x}">\n`).join(''));

  // Dati strutturati FAQ nella lingua della pagina
  h = h.replace(/(<script type="application\/ld\+json">\s*\{\s*"@context": "https:\/\/schema\.org",\s*"@type": "FAQPage",)[\s\S]*?(<\/script>)/, () => {
    const data = {
      '@context': 'https://schema.org', '@type': 'FAQPage', inLanguage: l,
      mainEntity: FAQS[l].map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } }))
    };
    return '<script type="application/ld+json">\n' + JSON.stringify(data, null, 2).replace(/</g, '\\u003c') + '\n</script>';
  });

  // Percorsi relativi -> assoluti (la pagina vive in /xx/)
  h = h.replace(/(\s(?:src|href)=")(assets|photos)\//g, '$1/$2/');
  h = h.replace(/(\ssrcset=")([^"]*)"/g, (s0, p1, list) => p1 + list.replace(/(^|,\s*)(assets|photos)\//g, '$1/$2/') + '"');

  // Link alle guide nella lingua della pagina (anche senza JavaScript)
  h = h.split('href="/guide/').join(`href="/${l}/guide/`);

  // Testi visibili pre-renderizzati (lo script li riscrive comunque al caricamento)
  h = h.replace(/(<[a-z][^>]*\sdata-i18n="(\w+)"[^>]*>)([^<]*)(<)/g, (s0, open, key, _txt, lt) =>
    (COPY[l][key] != null ? open + esc(COPY[l][key]) + lt : s0));

  // Testi alternativi e piccoli testi fuori da COPY
  for (const [it, tr] of Object.entries(ALT)) h = h.split(`alt="${attr(it)}"`).join(`alt="${attr(tr[l])}"`).split(`alt="${it}"`).join(`alt="${attr(tr[l])}"`);
  h = h.replace('<div class="ai-sub">CASA VACANZE</div>', `<div class="ai-sub">${esc(m.intro)}</div>`);
  h = h.replace('aria-label="IT · Lingua"', `aria-label="${l.toUpperCase()} · ${attr(m.langLabel)}"`);
  h = h.replace('<span id="av-lang-current">IT</span>', `<span id="av-lang-current">${l.toUpperCase()}</span>`);
  h = h.replace('aria-label="Scegli la lingua"', `aria-label="${attr(m.langMenu)}"`);
  h = h.replace('aria-label="Contatti rapidi"', `aria-label="${attr(m.quick)}"`);
  h = h.replace(`title="${COPY.it.mapTitle}"`, `title="${attr(COPY[l].mapTitle)}"`);

  h = h.replace('<!DOCTYPE html>\n', '<!DOCTYPE html>\n<!-- File generato da scripts/build-lang.mjs: non modificarlo, modifica index.html -->\n');

  const out = join(ROOT, l, 'index.html');
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, h);
  console.log('scritto', out);
}
