/**
 * Mesin berita Indonesia & dunia NN Today.
 * Mengambil judul + ringkasan dari RSS resmi, lalu membuat dunia.html.
 * Tidak menyalin isi penuh artikel: pembaca diarahkan ke sumber aslinya.
 *
 * Jalankan manual: node scripts/fetch-news.mjs
 * Otomatis: .github/workflows/berita-harian.yml (setiap hari)
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const MAX_ITEMS = 60;
const MAX_PER_SOURCE = 2;
const SUMMARY_LIMIT = 260;

const FEEDS = [
  // Indonesia (RSS resmi, terbuka)
  { source: "iNews.id", url: "https://www.inews.id/feed", home: "https://www.inews.id", lang: "ID", art: "transportasi-publik" },
  { source: "Antara News", url: "https://www.antaranews.com/rss/terkini.xml", home: "https://www.antaranews.com", lang: "ID", art: "transportasi-publik" },
  { source: "Antara Top News", url: "https://www.antaranews.com/rss/top-news.xml", home: "https://www.antaranews.com", lang: "ID", art: "transportasi-publik" },
  { source: "Antara Dunia", url: "https://www.antaranews.com/rss/dunia.xml", home: "https://www.antaranews.com/dunia", lang: "ID", art: "dunia" },
  { source: "Antara Ekonomi", url: "https://www.antaranews.com/rss/ekonomi.xml", home: "https://www.antaranews.com/ekonomi", lang: "ID", art: "umkm-digital" },
  { source: "Antara Tekno", url: "https://www.antaranews.com/rss/tekno.xml", home: "https://www.antaranews.com/tekno", lang: "ID", art: "ai-ruang-kerja" },
  { source: "BBC Indonesia", url: "https://feeds.bbci.co.uk/indonesia/rss.xml", home: "https://www.bbc.com/indonesia", lang: "ID", art: "transportasi-publik" },
  { source: "CNN Indonesia", url: "https://www.cnnindonesia.com/nasional/rss", home: "https://www.cnnindonesia.com/nasional", lang: "ID", art: "transportasi-publik" },
  { source: "CNN Indonesia Dunia", url: "https://www.cnnindonesia.com/internasional/rss", home: "https://www.cnnindonesia.com/internasional", lang: "ID", art: "dunia" },
  { source: "CNN Indonesia Ekonomi", url: "https://www.cnnindonesia.com/ekonomi/rss", home: "https://www.cnnindonesia.com/ekonomi", lang: "ID", art: "umkm-digital" },
  { source: "CNN Indonesia Teknologi", url: "https://www.cnnindonesia.com/teknologi/rss", home: "https://www.cnnindonesia.com/teknologi", lang: "ID", art: "ai-ruang-kerja" },
  { source: "CNBC Indonesia", url: "https://www.cnbcindonesia.com/news/rss", home: "https://www.cnbcindonesia.com/news", lang: "ID", art: "umkm-digital" },
  { source: "CNBC Indonesia Market", url: "https://www.cnbcindonesia.com/market/rss", home: "https://www.cnbcindonesia.com/market", lang: "ID", art: "umkm-digital" },
  { source: "CNBC Indonesia Tech", url: "https://www.cnbcindonesia.com/tech/rss", home: "https://www.cnbcindonesia.com/tech", lang: "ID", art: "ai-ruang-kerja" },
  { source: "Tempo", url: "https://rss.tempo.co/", home: "https://www.tempo.co", lang: "ID", art: "transportasi-publik" },
  { source: "Tempo Nasional", url: "https://rss.tempo.co/nasional", home: "https://www.tempo.co/nasional", lang: "ID", art: "transportasi-publik" },
  { source: "Detik", url: "https://news.detik.com/rss", home: "https://news.detik.com", lang: "ID", art: "transportasi-publik" },
  { source: "Republika", url: "https://www.republika.co.id/rss", home: "https://www.republika.co.id", lang: "ID", art: "transportasi-publik" },
  { source: "SINDOnews", url: "https://sindonews.com/feed", home: "https://www.sindonews.com", lang: "ID", art: "transportasi-publik" },
  { source: "VOA Indonesia", url: "https://www.voaindonesia.com/api/", home: "https://www.voaindonesia.com", lang: "ID", art: "dunia" },
  { source: "Antara (EN)", url: "https://en.antaranews.com/rss/news.xml", home: "https://en.antaranews.com", lang: "EN", art: "dunia" },

  // Internasional (RSS resmi, terbuka)
  { source: "BBC World", url: "https://feeds.bbci.co.uk/news/world/rss.xml", home: "https://www.bbc.com/news/world", lang: "EN", art: "dunia" },
  { source: "Al Jazeera", url: "https://www.aljazeera.com/xml/rss/all.xml", home: "https://www.aljazeera.com", lang: "EN", art: "dunia" },
  { source: "The Guardian", url: "https://www.theguardian.com/world/rss", home: "https://www.theguardian.com/world", lang: "EN", art: "dunia" },
  { source: "NPR", url: "https://feeds.npr.org/1004/rss.xml", home: "https://www.npr.org", lang: "EN", art: "dunia" },
  { source: "The New York Times", url: "https://rss.nytimes.com/services/xml/rss/nyt/World.xml", home: "https://www.nytimes.com/section/world", lang: "EN", art: "dunia" },
  { source: "DW", url: "https://rss.dw.com/rdf/rss-en-all", home: "https://www.dw.com/en/", lang: "EN", art: "dunia" },
  { source: "France 24", url: "https://www.france24.com/en/rss", home: "https://www.france24.com/en/", lang: "EN", art: "dunia" },
  { source: "CNA", url: "https://www.channelnewsasia.com/api/v1/rss-outbound-feed?_format=xml", home: "https://www.channelnewsasia.com/asia", lang: "EN", art: "dunia" },
  { source: "ABC Australia", url: "https://www.abc.net.au/news/feed/51120/rss.xml", home: "https://www.abc.net.au/news", lang: "EN", art: "dunia" },
  { source: "ABC News", url: "https://www.abc.net.au/news/feed/2942460/rss.xml", home: "https://www.abc.net.au/news", lang: "EN", art: "dunia" },
  { source: "UN News", url: "https://news.un.org/feed/subscribe/en/news/all/rss.xml", home: "https://news.un.org/en/", lang: "EN", art: "dunia" },
  { source: "NBC News", url: "https://feeds.nbcnews.com/feeds/worldnews", home: "https://www.nbcnews.com/world", lang: "EN", art: "dunia" },
  { source: "CBS News", url: "https://www.cbsnews.com/latest/rss/world", home: "https://www.cbsnews.com/world/", lang: "EN", art: "dunia" },
  { source: "Euronews", url: "https://www.euronews.com/rss?level=theme&name=news", home: "https://www.euronews.com/news", lang: "EN", art: "dunia" },
  { source: "TIME", url: "https://time.com/feed/", home: "https://time.com", lang: "EN", art: "dunia" },
  { source: "Global News", url: "https://globalnews.ca/world/feed/", home: "https://globalnews.ca/world/", lang: "EN", art: "dunia" },
  { source: "SCMP", url: "https://www.scmp.com/rss/91/feed", home: "https://www.scmp.com/news/world", lang: "EN", art: "dunia" },
  { source: "The Japan Times", url: "https://www.japantimes.co.jp/feed/", home: "https://www.japantimes.co.jp", lang: "EN", art: "dunia" },
  { source: "The Hindu", url: "https://www.thehindu.com/news/international/feeder/default.rss", home: "https://www.thehindu.com/news/international/", lang: "EN", art: "dunia" },
  { source: "Al-Monitor", url: "https://www.al-monitor.com/rss", home: "https://www.al-monitor.com", lang: "EN", art: "dunia" },
  { source: "AllAfrica", url: "https://allafrica.com/tools/headlines/rdf/latest/headlines.rdf", home: "https://allafrica.com", lang: "EN", art: "dunia" },
  { source: "Arab News", url: "https://www.arabnews.com/rss.xml", home: "https://www.arabnews.com", lang: "EN", art: "dunia" },
  { source: "El Pais (EN)", url: "https://feeds.elpais.com/mrss-s/pages/ep/site/english.elpais.com/portada", home: "https://english.elpais.com", lang: "EN", art: "dunia" },
];

const namedEntities = {
  amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ",
  ndash: "\u2013", mdash: "\u2014", hellip: "\u2026",
  lsquo: "\u2018", rsquo: "\u2019", ldquo: "\u201c", rdquo: "\u201d",
};

function decodeEntities(value) {
  return String(value)
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(parseInt(dec, 10)))
    .replace(/&([a-z]+);/gi, (match, name) => namedEntities[name.toLowerCase()] ?? match);
}

function clean(raw) {
  if (!raw) {
    return "";
  }
  const text = String(raw)
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ");
  return decodeEntities(text).replace(/\s+/g, " ").trim();
}

function tag(block, name) {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = block.match(new RegExp(`<${escaped}(?:\\s[^>]*)?>([\\s\\S]*?)</${escaped}>`, "i"));
  return match ? match[1] : "";
}

function attr(block, name, attrName) {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp(`<${escaped}[^>]*\\b${attrName}="([^"]+)"[^>]*>`, "i");
  const m = block.match(re);
  return m ? decodeEntities(m[1]).trim() : "";
}

function itemLink(block) {
  const plain = clean(tag(block, "link"));
  if (plain) {
    return plain;
  }
  const href = block.match(/<link[^>]*href="([^"]+)"[^>]*>/i);
  return href ? decodeEntities(href[1]).trim() : "";
}

function itemImage(block) {
  const candidates = [
    attr(block, "media:content", "url"),
    attr(block, "media:thumbnail", "url"),
    attr(block, "enclosure", "url"),
    (() => { const m = block.match(/<img[^>]+src="([^"]+)"/i); return m ? decodeEntities(m[1]).trim() : ""; })(),
  ];
  for (const c of candidates) {
    const u = safeUrl(c);
    if (u && !/logo|icon|placeholder|default/i.test(u)) return u;
  }
  return "";
}

function safeUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:" ? url.toString() : "";
  } catch {
    return "";
  }
}

function truncate(value, limit) {
  if (value.length <= limit) {
    return value;
  }
  const cut = value.slice(0, limit);
  const space = cut.lastIndexOf(" ");
  return `${cut.slice(0, space > 120 ? space : limit).trim()}\u2026`;
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function normalizeTitle(value) {
  return value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, "").slice(0, 90);
}

function parseFeed(xml, feed) {
  const items = [];
  let blocks = [...xml.matchAll(/<item\b[\s\S]*?<\/item>/gi)].map((match) => match[0]);
  if (blocks.length === 0) {
    blocks = [...xml.matchAll(/<entry\b[\s\S]*?<\/entry>/gi)].map((match) => match[0]);
  }
  for (const block of blocks) {
    const title = clean(tag(block, "title"));
    const link = safeUrl(itemLink(block));
    if (!title || !link) {
      continue;
    }
    const rawSummary = tag(block, "description") || tag(block, "summary") || tag(block, "content:encoded");
    const summary = truncate(clean(rawSummary), SUMMARY_LIMIT);
    const image = itemImage(block);
    const kanal = clean(tag(block, "category")) || feed.source;
    const rawDate = clean(tag(block, "pubDate")) || clean(tag(block, "published")) || clean(tag(block, "updated")) || clean(tag(block, "dc:date"));
    const date = rawDate ? new Date(rawDate) : null;
    const timestamp = date && !Number.isNaN(date.getTime()) ? date.getTime() : 0;
    items.push({
      title,
      link,
      summary,
      image,
      kanal,
      source: feed.source,
      sourceHome: feed.home,
      lang: feed.lang,
      art: feed.art,
      publishedAt: timestamp ? new Date(timestamp).toISOString() : "",
      timestamp,
    });
  }
  return items;
}

async function fetchFeed(feed) {
  try {
    const response = await fetch(feed.url, {
      headers: { "user-agent": "NNTodayBot/1.0 (+https://nntoday.studio)", accept: "application/rss+xml, application/xml, text/xml" },
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) {
      console.warn(`[lewati] ${feed.source}: HTTP ${response.status}`);
      return [];
    }
    const xml = await response.text();
    const items = parseFeed(xml, feed);
    console.log(`[ok] ${feed.source}: ${items.length} item`);
    return items;
  } catch (error) {
    console.warn(`[lewati] ${feed.source}: ${error.message}`);
    return [];
  }
}

const dateFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Jakarta",
});

function formatDate(iso) {
  if (!iso) {
    return "Baru diperbarui";
  }
  return `${dateFormatter.format(new Date(iso))} WIB`;
}

const shortFormatter = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", timeZone: "Asia/Jakarta" });

function formatShortDate(iso) {
  return iso ? shortFormatter.format(new Date(iso)) : "Terkini";
}

const collected = (await Promise.all(FEEDS.map(fetchFeed))).flat();
const seen = new Set();
const perSource = new Map();
const items = [];

for (const item of collected.sort((a, b) => b.timestamp - a.timestamp)) {
  const key = normalizeTitle(item.title);
  if (!key || seen.has(key)) {
    continue;
  }
  const count = perSource.get(item.source) || 0;
  if (count >= MAX_PER_SOURCE) {
    continue;
  }
  seen.add(key);
  perSource.set(item.source, count + 1);
  items.push(item);
  if (items.length >= MAX_ITEMS) {
    break;
  }
}

const updatedAt = new Date().toISOString();
const updatedLabel = `${dateFormatter.format(new Date(updatedAt))} WIB`;
const sources = [...new Set(items.map((item) => item.source))];

const cards = items.map((item) => {
  const img = item.image ? escapeHtml(item.image) : `assets/img/${item.art}.jpg`;
  const imgClass = item.image ? "feed-img feed-img-remote" : "feed-img";
  const ref = item.image ? ` referrerpolicy="no-referrer"` : "";
  return `
        <article class="feed-card">
          <a class="feed-media" href="${escapeHtml(item.link)}" target="_blank" rel="noopener noreferrer nofollow" tabindex="-1" aria-hidden="true">
            <img class="${imgClass}" src="${img}" alt="" width="320" height="180" loading="lazy"${ref} onerror="this.onerror=null;this.src='assets/img/${item.art}.jpg';this.classList.remove('feed-img-remote');">
          </a>
          <div class="feed-body">
            <div class="feed-top">
              <span class="source-badge">${escapeHtml(item.source)}</span>
              <span class="lang-chip">${escapeHtml(item.lang)}</span>
              <time class="feed-time" datetime="${escapeHtml(item.publishedAt)}">${escapeHtml(formatDate(item.publishedAt))}</time>
            </div>
            <h3><a href="${escapeHtml(item.link)}" target="_blank" rel="noopener noreferrer nofollow">${escapeHtml(item.title)}</a></h3>
            ${item.summary ? `<p>${escapeHtml(item.summary)}</p>` : ""}
            <a class="feed-link" href="${escapeHtml(item.link)}" target="_blank" rel="noopener noreferrer nofollow">Baca selengkapnya di ${escapeHtml(item.source)}
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M7 17 17 7M9 7h8v8"/></svg>
            </a>
          </div>
        </article>`;
}).join("\n");

const sourceLinks = sources.map((source) => {
  const feed = FEEDS.find((entry) => entry.source === source);
  return `<a href="${escapeHtml(feed?.home || "#")}" target="_blank" rel="noopener noreferrer nofollow">${escapeHtml(source)}</a>`;
}).join(" \u00b7 ");

const homePicks = [];
const homeSources = new Set();
for (const item of items) {
  if (!homeSources.has(item.source)) {
    homePicks.push(item);
    homeSources.add(item.source);
  }
  if (homePicks.length === 5) {
    break;
  }
}

const homeRows = homePicks.map((item, idx) => {
  const img = item.image ? escapeHtml(item.image) : `assets/img/${item.art}.jpg`;
  const ref = item.image ? ` referrerpolicy="no-referrer"` : "";
  const safeTitle = escapeHtml(item.title);
  const safeLink = escapeHtml(item.link);
  const safeSource = escapeHtml(item.source);
  const safeDate = escapeHtml(formatShortDate(item.publishedAt));
  const safeLang = escapeHtml(item.lang);
  const safeSummary = escapeHtml(item.summary || "");
  if (idx === 0) {
    return `
              <article class="feed-lead">
                <a class="feed-lead-media" href="${safeLink}" target="_blank" rel="noopener noreferrer nofollow" tabindex="-1" aria-hidden="true">
                  <img src="${img}" alt="" width="960" height="540" loading="lazy"${ref} onerror="this.onerror=null;this.src='assets/img/${item.art}.jpg';">
                </a>
                <div class="feed-lead-body">
                  <div class="feed-top">
                    <span class="source-badge">${safeSource}</span>
                    <span class="lang-chip">${safeLang}</span>
                    <time class="feed-time" datetime="${escapeHtml(item.publishedAt)}">${safeDate}</time>
                  </div>
                  <h3><a href="${safeLink}" target="_blank" rel="noopener noreferrer nofollow">${safeTitle}</a></h3>
                  ${safeSummary ? `<p>${safeSummary}</p>` : ""}
                  <a class="feed-link" href="${safeLink}" target="_blank" rel="noopener noreferrer nofollow">Baca selengkapnya di ${safeSource}
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M7 17 17 7M9 7h8v8"/></svg>
                  </a>
                </div>
              </article>`;
  }
  return `
              <article class="feed-mini">
                <a class="thumb" href="${safeLink}" target="_blank" rel="noopener noreferrer nofollow" tabindex="-1" aria-hidden="true">
                  <img src="${img}" alt="" width="120" height="84" loading="lazy"${ref} onerror="this.onerror=null;this.src='assets/img/${item.art}.jpg';">
                </a>
                <div>
                  <div class="feed-top"><span class="source-badge">${safeSource}</span><time class="feed-time" datetime="${escapeHtml(item.publishedAt)}">${safeDate}</time></div>
                  <h4><a href="${safeLink}" target="_blank" rel="noopener noreferrer nofollow">${safeTitle}</a></h4>
                </div>
              </article>`;
}).join("\n");


const hero = items.find(i => i.image) || items[0] || null;
const heroImg = hero && hero.image ? hero.image : "assets/img/dunia.jpg";
const heroRef = hero && hero.image ? ' referrerpolicy="no-referrer"' : "";
const heroCredit = hero && hero.image
  ? '<span>Foto pratinjau: <a href="' + escapeHtml(hero.link) + '" target="_blank" rel="noopener noreferrer nofollow">' + escapeHtml(hero.source) + '</a> (via RSS)</span>'
  : '<span>Foto: <a href="https://commons.wikimedia.org/wiki/File:The_Earth_seen_from_Apollo_17.jpg" target="_blank" rel="noopener">NASA</a> · Public domain</span>';

function sectionHtml(title, kicker, list) {
  if (!list.length) return "";
  const lis = list.map(it => {
    const sum = it.summary ? '<p>' + escapeHtml(it.summary) + '</p>' : "";
    return '<article class="roundup-item">'
      + '<div class="feed-top"><span class="source-badge">' + escapeHtml(it.source) + '</span><time class="feed-time" datetime="' + escapeHtml(it.publishedAt) + '">' + escapeHtml(formatDate(it.publishedAt)) + '</time></div>'
      + '<h3><a href="' + escapeHtml(it.link) + '" target="_blank" rel="noopener noreferrer nofollow">' + escapeHtml(it.title) + '</a></h3>'
      + sum
      + '<p class="roundup-source">Sumber: <a href="' + escapeHtml(it.link) + '" target="_blank" rel="noopener noreferrer nofollow">' + escapeHtml(it.source) + '</a> · <a href="' + escapeHtml(it.link) + '" target="_blank" rel="noopener noreferrer nofollow">Baca selengkapnya</a></p>'
      + '</article>';
  }).join("\n");
  return '<section class="roundup-sec"><span class="kicker">' + kicker + '</span><h2>' + title + '</h2>' + lis + '</section>';
}

const indo = items.filter(i => i.lang === "ID").slice(0, 6);
const world = items.filter(i => i.lang === "EN").slice(0, 6);
const bisnis = items.filter(i => i.art === "umkm-digital").slice(0, 4);
const tekno = items.filter(i => i.art === "ai-ruang-kerja").slice(0, 4);
const roundupBody = [
  sectionHtml("Indonesia", "Nasional", indo),
  sectionHtml("Dunia", "Internasional", world),
  sectionHtml("Bisnis & Ekonomi", "Bisnis", bisnis),
  sectionHtml("Teknologi", "Teknologi", tekno),
].join("\n");
const leadSummary = hero && hero.summary ? escapeHtml(hero.summary) : "Berita penting Indonesia dan dunia hari ini, dirangkum dari sumber resmi.";
const leadTitle = "Rangkuman Berita Hari Ini";
const leadDek = escapeHtml((indo[0] && indo[0].title) || (items[0] && items[0].title) || "Kabar Terkini");
const leadImg = heroImg.startsWith("http") ? heroImg : heroImg;
const leadImgAttr = heroImg.startsWith("http") ? ' referrerpolicy="no-referrer"' : "";
const homeBlock = `
            <article class="lead" style="margin-bottom:28px;">
              <a class="lead-img" href="artikel/rangkuman-hari-ini.html" aria-hidden="true" tabindex="-1">
                <img src="${escapeHtml(leadImg)}" alt="Foto berita hari ini" width="1280" height="720" loading="eager"${leadImgAttr} onerror="this.onerror=null;this.src='assets/img/dunia.jpg';">
              </a>
              <div class="lead-body">
                <span class="kicker">Rangkuman Harian</span>
                <h2><a href="artikel/rangkuman-hari-ini.html">${leadTitle}</a></h2>
                <p><strong>Topik utama:</strong> ${leadDek}. ${leadSummary}</p>
                <div class="meta">
                  <strong>Redaksi NN Today</strong><span class="sep"></span>
                  <span>${escapeHtml(updatedLabel)}</span><span class="sep"></span>
                  <span>${items.length} berita dari ${sources.length} sumber</span>
                </div>
                <p style="margin-top:14px;"><a class="feed-link" href="artikel/rangkuman-hari-ini.html" style="font-weight:700;">Baca rangkuman lengkap
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M7 17 17 7M9 7h8v8"/></svg>
                </a></p>
              </div>
            </article>
            <div class="sec-head" style="margin-top:10px;">
              <h2 class="sec-title">Berita Terkini Lainnya</h2>
              <a class="sec-more" href="dunia.html">Semua berita terkini
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
              </a>
            </div>
            <div class="feed-home">
${homeRows}
            </div>`;


const roundupImg = heroImg.startsWith("http") ? heroImg : "../" + heroImg;
const roundupPage = `<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Rangkuman Berita Hari Ini - NN Today</title>
  <meta name="description" content="Rangkuman berita terkini Indonesia dan dunia dari sumber resmi, diperbarui otomatis setiap hari oleh NN Today.">
  <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%23c62828'/%3E%3Ctext x='32' y='42' font-family='Georgia,serif' font-size='26' font-weight='bold' fill='white' text-anchor='middle'%3ENN%3C/text%3E%3C/svg%3E">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="../assets/style.css?v=3">
</head>
<body data-base="../">
  <a class="skip" href="#konten">Lewati ke konten</a>
  <div class="topbar"><div class="wrap topbar-in">
    <div class="topbar-left"><span class="live"><i></i> Live</span><span class="dot"></span><span>${escapeHtml(updatedLabel)}</span><span class="dot"></span><span>Jakarta, Indonesia</span></div>
    <div class="topbar-right"><a href="../tentang.html">Tentang</a><a href="../kontak.html">Kontak</a></div>
  </div></div>
  <header class="masthead"><div class="wrap masthead-in">
    <button class="nav-toggle" aria-label="Buka menu" aria-expanded="false" aria-controls="mainnav"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>
    <a class="brand" href="../index.html" aria-label="NN Today - Beranda"><span class="brand-mark">NN</span><span class="brand-text"><strong>NN Today</strong><small>Kabar hari ini, jernih</small></span></a>
  </div>
  <nav class="mainnav" id="mainnav" aria-label="Navigasi utama"><div class="wrap mainnav-in">
    <a href="../index.html">Beranda</a><a href="../dunia.html">Terkini</a><a href="../kategori.html?kategori=nasional">Nasional</a><a href="../kategori.html?kategori=bisnis">Bisnis</a><a href="../kategori.html?kategori=teknologi">Teknologi</a><a href="../kategori.html?kategori=olahraga">Olahraga</a><a href="../kategori.html?kategori=hiburan">Hiburan</a><a href="../kategori.html?kategori=gaya">Gaya Hidup</a>
  </div></nav></header>
  <main id="konten" class="page"><div class="wrap">
    <nav class="breadcrumb" aria-label="Breadcrumb"><a href="../index.html">Beranda</a><span class="sep">/</span><a href="../dunia.html">Terkini</a><span class="sep">/</span><span>Rangkuman Hari Ini</span></nav>
    <header class="article-head">
      <span class="kicker">Rangkuman Harian</span>
      <h1>Rangkuman Berita Hari Ini</h1>
      <p class="dek">Berita penting Indonesia dan dunia yang kami rangkum dari sumber resmi. Diperbarui otomatis setiap hari, dengan tautan ke sumber asli untuk membaca laporan lengkap.</p>
      <div class="meta"><strong>Redaksi NN Today</strong><span class="sep"></span><span>${escapeHtml(updatedLabel)}</span><span class="sep"></span><span>${items.length} berita · ${sources.length} sumber</span></div>
    </header>
    <figure class="article-cover">
      <img class="article-cover-img" src="${escapeHtml(roundupImg)}" alt="Foto berita terkini" width="1280" height="720" loading="eager"${heroRef}>
      <figcaption class="cover-caption">${heroCredit}<span>Rangkuman otomatis NN Today</span></figcaption>
    </figure>
    <article class="article-body">
      <p>Berikut rangkuman berita pilihan hari ini. NN Today merangkum judul dan inti berita dari media resmi yang menyediakan RSS/API terbuka; untuk laporan lengkap, silakan buka sumber aslinya.</p>
      ${roundupBody}
      <div class="feed-note" style="margin-top:28px;">
        <p><strong>Tentang rangkuman ini.</strong> Rangkuman dibuat otomatis dari judul dan ringkasan RSS sumber resmi. Hak cipta isi dan gambar tetap milik masing-masing penerbit. Tautan mengarah ke artikel asli.</p>
        <p><strong>Sumber:</strong> ${sourceLinks}</p>
      </div>
    </article>
  </div></main>
  <footer class="footer"><div class="wrap"><div class="footer-bottom"><span>&copy; <span data-year>2026</span> NN Today.</span><nav aria-label="Tautan footer"><a href="../tentang.html">Tentang</a><a href="../kontak.html">Kontak</a></nav></div></div></footer>
  <script src="../assets/app.js"></script>
</body>
</html>`;

const page = `<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Berita Terkini Berita Terkini - NN Today</title>
  <meta name="description" content="Berita terkini Indonesia dan dunia dari media resmi bersumber RSS/API terbuka, dirangkum dengan tautan ke sumber aslinya.">
  <meta property="og:title" content="Berita Terkini Berita Terkini - NN Today">
  <meta property="og:type" content="website">
  <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%23c62828'/%3E%3Ctext x='32' y='42' font-family='Georgia,serif' font-size='26' font-weight='bold' fill='white' text-anchor='middle'%3ENN%3C/text%3E%3C/svg%3E">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="assets/style.css?v=3">
</head>
<body data-base="">
  <a class="skip" href="#konten">Lewati ke konten</a>

  <div class="topbar">
    <div class="wrap topbar-in">
      <div class="topbar-left">
        <span class="live"><i></i> Live</span><span class="dot"></span>
        <span>${escapeHtml(updatedLabel)}</span><span class="dot"></span><span>Jakarta, Indonesia</span>
      </div>
      <div class="topbar-right">
        <a href="tentang.html">Tentang</a><a href="kontak.html">Kontak</a>
        <a href="mailto:fernandodamanik968@gmail.com?subject=Tips%20untuk%20NN%20Today">Kirim Tips</a>
      </div>
    </div>
  </div>

  <header class="masthead">
    <div class="wrap masthead-in">
      <button class="nav-toggle" aria-label="Buka menu" aria-expanded="false" aria-controls="mainnav">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
      </button>
      <a class="brand" href="index.html" aria-label="NN Today - Beranda">
        <span class="brand-mark">NN</span>
        <span class="brand-text"><strong>NN Today</strong><small>Kabar hari ini, jernih</small></span>
      </a>
      <div class="masthead-actions">
        <form class="search" role="search" data-search-form>
          <label class="sr-only" for="q">Cari berita</label>
          <input id="q" type="search" name="q" placeholder="Cari berita...">
          <button type="submit" aria-label="Cari"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg></button>
        </form>
        <a class="btn-sub" href="index.html#newsletter">Berlangganan</a>
      </div>
    </div>
    <nav class="mainnav" id="mainnav" aria-label="Navigasi utama">
      <div class="wrap mainnav-in">
        <a href="index.html">Beranda</a>
        <a href="dunia.html" class="active">Terkini</a>
        <a href="kategori.html?kategori=nasional">Nasional</a>
        <a href="kategori.html?kategori=bisnis">Bisnis</a>
        <a href="kategori.html?kategori=teknologi">Teknologi</a>
        <a href="kategori.html?kategori=olahraga">Olahraga</a>
        <a href="kategori.html?kategori=hiburan">Hiburan</a>
        <a href="kategori.html?kategori=gaya">Gaya Hidup</a>
        <span class="nav-spacer"></span>
        <a href="kontak.html" class="nav-cta">Hubungi Redaksi</a>
      </div>
    </nav>
  </header>

  <main id="konten" class="page">
    <div class="wrap">
      <header class="world-hero">
        <img src="assets/img/dunia.jpg" alt="Foto Bumi dari luar angkasa">
        <div class="world-hero-text">
          <span class="kicker">Berita Terkini</span>
          <h1>Berita terkini Indonesia dan dunia.</h1>
          <p>Judul dan ringkasan terbaru dari media resmi Indonesia dan internasional yang menyediakan RSS/API terbuka, diperbarui otomatis setiap hari. Klik berita untuk membaca di sumber aslinya.</p>
          <div class="meta">
            <strong>Diperbarui ${escapeHtml(updatedLabel)}</strong><span class="sep"></span>
            <span>${items.length} berita</span><span class="sep"></span>
            <span>${sources.length} sumber</span>
          </div>
        </div>
      </header>

      <div class="sec-head" style="margin-top:38px;">
        <h2 class="sec-title">Terkini Indonesia & dunia</h2>
        <a class="sec-more" href="kategori.html">Arsip portal
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
        </a>
      </div>

      <div class="news-feed">
${cards}
      </div>

      <div class="feed-note">
        <p><strong>Tentang halaman ini.</strong> NN Today menampilkan judul, ringkasan, dan gambar pratinjau yang disediakan feed RSS/API resmi dari masing-masing penerbit. Hak cipta isi dan gambar tetap milik penerbit sumber; klik judul atau tombol baca untuk membuka berita lengkap di situs aslinya.</p>
        <p><strong>Sumber:</strong> ${sourceLinks}</p>
        <p>Halaman ini dibuat otomatis oleh <code>scripts/fetch-news.mjs</code> setiap hari.</p>
      </div>
    </div>
  </main>

  <footer class="footer">
    <div class="wrap">
      <div class="footer-grid">
        <div>
          <a class="brand" href="index.html"><span class="brand-mark">NN</span><span class="brand-text"><strong>NN Today</strong><small>Kabar hari ini, jernih</small></span></a>
          <p>Portal media online yang menyajikan berita dan cerita pilihan: nasional, bisnis, teknologi, olahraga, hiburan, dan gaya hidup.</p>
        </div>
        <div>
          <h4>Rubrik</h4>
          <ul>
            <li><a href="kategori.html?kategori=nasional">Nasional</a></li>
            <li><a href="kategori.html?kategori=bisnis">Bisnis</a></li>
            <li><a href="kategori.html?kategori=teknologi">Teknologi</a></li>
            <li><a href="kategori.html?kategori=olahraga">Olahraga</a></li>
          </ul>
        </div>
        <div>
          <h4>Lainnya</h4>
          <ul>
            <li><a href="kategori.html?kategori=hiburan">Hiburan</a></li>
            <li><a href="kategori.html?kategori=gaya">Gaya Hidup</a></li>
            <li><a href="dunia.html">Terkini</a></li>
            <li><a href="kategori.html">Semua Berita</a></li>
          </ul>
        </div>
        <div>
          <h4>Redaksi</h4>
          <ul>
            <li><a href="tentang.html">Tentang Kami</a></li>
            <li><a href="redaksi.html">Pedoman &amp; Privasi</a></li>
            <li><a href="kontak.html">Kontak</a></li>
            <li><a href="mailto:fernandodamanik968@gmail.com?subject=Tips%20untuk%20NN%20Today">Kirim Tips</a></li>
            <li><a href="mailto:fernandodamanik968@gmail.com?subject=Kerja%20sama%20dengan%20NN%20Today">Kerja Sama</a></li>
          </ul>
        </div>
      </div>
      <div class="footer-bottom">
        <span>&copy; <span data-year>2026</span> NN Today. Semua hak dilindungi.</span>
        <nav aria-label="Tautan footer"><a href="tentang.html">Tentang</a><a href="kontak.html">Kontak</a><a href="#konten">Kembali ke atas</a></nav>
      </div>
    </div>
  </footer>

  <script src="assets/app.js"></script>
</body>
</html>
`;

await mkdir(resolve(root, "data"), { recursive: true });
await writeFile(resolve(root, "data", "berita.json"), JSON.stringify({
  updatedAt,
  sources: FEEDS.map(({ source, home, lang }) => ({ source, home, lang })),
  items: items.map(({ timestamp, ...item }) => item),
}, null, 2) + "\n", "utf8");
await writeFile(resolve(root, "dunia.html"), page, "utf8");
await mkdir(resolve(root, "artikel"), { recursive: true });
await writeFile(resolve(root, "artikel", "rangkuman-hari-ini.html"), roundupPage, "utf8");
console.log("Rangkuman harian diperbarui -> artikel/rangkuman-hari-ini.html");

function updateTicker(html, items) {
  const tStart = "<!-- TICKER:START -->";
  const tEnd = "<!-- TICKER:END -->";
  const a = html.indexOf(tStart);
  const b = html.indexOf(tEnd);
  if (a === -1 || b <= a) {
    return html;
  }
  const links = items.slice(0, 8).map((it) => '<a href="' + escapeHtml(it.link) + '" target="_blank" rel="noopener noreferrer nofollow">' + escapeHtml(it.title) + '</a>').join("");
  return html.slice(0, a + tStart.length) + "\n          <div class=\"ticker-move\">" + links + "</div>\n          " + html.slice(b);
}

// Perbarui blok "Berita Terkini" di beranda bila penandanya tersedia.
try {
  const indexPath = resolve(root, "index.html");
  let indexHtml = await readFile(indexPath, "utf8");
  const start = "<!-- BERITA-DUNIA:START -->";
  const end = "<!-- BERITA-DUNIA:END -->";
  const startAt = indexHtml.indexOf(start);
  const endAt = indexHtml.indexOf(end);
  if (startAt !== -1 && endAt > startAt) {
    indexHtml = indexHtml.slice(0, startAt + start.length) + "\n" + homeBlock + "\n              " + indexHtml.slice(endAt);
    // perbarui tanggal topbar index
    const topbarDate = new Intl.DateTimeFormat("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jakarta" }).format(new Date(updatedAt));
    indexHtml = indexHtml.replace(/(<span class="live"><i><\/i> Live<\/span>\s*<span class="dot"><\/span>\s*<span>)([^<]+)(<\/span>)/, "$1" + topbarDate + "$3");
    indexHtml = updateTicker(indexHtml, items);
    await writeFile(indexPath, indexHtml, "utf8");
    console.log("Beranda diperbarui dengan 5 berita terkini.");
  }
} catch (error) {
  console.warn(`[lewati] beranda: ${error.message}`);
}

console.log(`\nSelesai: ${items.length} berita dari ${sources.length} sumber -> dunia.html`);
if (items.length === 0) {
  process.exitCode = 1;
}
