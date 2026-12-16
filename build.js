// Genera el sitio estático en dist/. Uso: node build.js
import fs from 'node:fs';
import LEGAL from './src/content/legal.js';
import CONSENT from './src/consent.js';
import { OWNER, SITE, PRICES, GUIDES, SERVICES, ROUTES, MOSAIC, ADD_BUSINESS_PATH, path } from './src/data.js';
import es from './src/content/es.js';
import ca from './src/content/ca.js';
import en from './src/content/en.js';

const C = { es, ca, en };
const OUT = 'dist';
const SERVICE_ROUTE = { web: 'web', ads: 'ads', seo: 'seo', shop: 'shop', care: 'care', ai: 'ai', host: 'host', social: 'social' };
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const live = GUIDES.filter(g => g.status === 'live');
const soon = GUIDES.filter(g => g.status === 'soon');
const svcById = Object.fromEntries(SERVICES.map(s => [s.id, s]));
const fmt = (n, lang) => new Intl.NumberFormat({ es: 'es-ES', ca: 'ca-ES', en: 'en-GB' }[lang], { useGrouping: true }).format(n).replace(/ /g, '.');
const euro = (n, lang) => (lang === 'en' ? '€' + fmt(n, 'en') : (n >= 1000 ? String(n).replace(/(\d)(?=(\d{3})+$)/, '$1.') : n) + ' €');

const icon = s => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round">${svcById[s].icon}</svg>`;
const brand = lang => `<a class="brand" href="${path('home', lang)}" aria-label="Guias.ai"><svg width="35" height="40" viewBox="0 0 36 42" aria-hidden="true"><path fill="#ff8045" d="M18 42Q1 27 1 18a17 17 0 1 1 34 0Q35 27 18 42"/><path fill="#101629" d="M18 4l3 11 10 3-10 3-3 10-3-10-10-3 10-3z"/></svg><span>Guias<i>.ai</i></span></a>`;
const img = (g, t, extra = '') => `<img src="/assets/img/${g.photo}" alt="${esc(t.guideAlt[g.id])}" loading="lazy" decoding="async" ${extra}>`;
const ext = (g, ev = 'guide_open') => `href="https://${g.domain}/" data-ev="${ev}" data-guide="${g.domain}"`;

// ---------- Componentes ----------
function header(lang, key) {
  const t = C[lang], u = t.ui;
  const navItem = (k, label) => `<a href="${path(k, lang)}"${k === key ? ' aria-current="page"' : ''}>${label}</a>`;
  const svcLinks = SERVICES.map(s => `<a href="${path(SERVICE_ROUTE[s.id], lang)}"${s.id === key ? ' aria-current="page"' : ''}>${icon(s.id)}${t.services[s.id].name}</a>`).join('');
  const langs = SITE.langs.map(l => `<a href="${path(key in ROUTES ? key : 'home', l)}" hreflang="${l}" lang="${l}"${l === lang ? ' aria-current="true"' : ''}>${l.toUpperCase()}</a>`).join('');
  return `<a class="skip" href="#main">${u.skip}</a>
<header><div class="wrap bar">${brand(lang)}
<nav id="nav" aria-label="${u.menu}">${navItem('guides', u.nav.guides)}
<div class="drop"><button type="button" aria-expanded="false" aria-controls="svcmenu">${u.nav.services} <span aria-hidden="true">▾</span></button><div class="dropmenu" id="svcmenu">${svcLinks}<a class="all" href="${path('services', lang)}">${u.allServices} →</a></div></div>
${navItem('ads', u.nav.ads)}${navItem('pricing', u.nav.pricing)}${navItem('projects', u.nav.projects)}</nav>
<div class="row"><div class="langs" role="group" aria-label="${u.langLabel}">${langs}</div><a class="btn" href="${path('contact', lang, '#consulta')}" data-ev="proposal_start">${u.ask} →</a><button type="button" class="menu" aria-label="${u.menu}" aria-expanded="false" aria-controls="nav">☰</button></div></div></header>`;
}

function footer(lang) {
  const t = C[lang], u = t.ui;
  const col = (title, links) => `<div><h2>${title}</h2>${links.map(([h, l]) => `<a href="${h}">${l}</a>`).join('')}</div>`;
  return `<footer class="foot"><div class="wrap"><div class="cols"><div class="about">${brand(lang)}<p>${u.footerAbout}</p><p><small>${u.footerNetwork}</small></p></div>
${col(u.footerCols.guides, [[path('guides', lang), u.nav.guides], ...live.map(g => [`https://${g.domain}/`, g.domain]), [path('add', lang), u.add]])}
${col(u.footerCols.services, [...SERVICES.map(s => [path(SERVICE_ROUTE[s.id], lang), t.services[s.id].name]), [path('services', lang), u.allServices]])}
${col(u.footerCols.company, [[path('pricing', lang), u.nav.pricing], [path('projects', lang), u.nav.projects], [path('about', lang), t.pages.about.h1], [path('home', lang, '#preguntas'), u.footerFaq], [path('contact', lang), t.pages.contact.h1], [`mailto:${SITE.email}`, SITE.email]])}
</div><div class="bar legal"><small>© 2026 Alejandro Rosàs Navarro · ${u.rights}</small><nav class="legalnav" aria-label="${LEGAL[lang].footer}">${['legal', 'privacy', 'cookies'].map(k => `<a href="${path(k, lang)}">${LEGAL[lang][k].h1}</a>`).join('')}</nav><a class="link" href="#top">${u.backTop} ↑</a></div></div></footer>
<dialog id="list" aria-labelledby="listTitle"><div class="bar"><h2 id="listTitle" class="h3">${u.chooseGuide}</h2><button type="button" class="x" data-close aria-label="${u.close}">×</button></div><p>${u.chooseGuideNote}</p>${live.map(g => `<a href="https://${g.domain}${ADD_BUSINESS_PATH}" data-ev="listing_start" data-guide="${g.domain}"><span>${g.name}</span><small>${g.domain}</small></a>`).join('')}</dialog>`;
}

function head(lang, key, seo, extra = {}) {
  const t = C[lang];
  const url = SITE.url + path(key, lang);
  const alts = SITE.langs.map(l => `<link rel="alternate" hreflang="${l}" href="${SITE.url + path(key, l)}">`).join('') + `<link rel="alternate" hreflang="x-default" href="${SITE.url + path(key, 'es')}">`;
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(seo.title)}</title><meta name="description" content="${esc(seo.desc)}">
<link rel="canonical" href="${url}">${alts}
<meta property="og:type" content="website"><meta property="og:site_name" content="Guias.ai"><meta property="og:locale" content="${t.locale}"><meta property="og:title" content="${esc(seo.title)}"><meta property="og:description" content="${esc(seo.desc)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${SITE.url}/assets/img/${extra.ogImage || 'sitges.webp'}"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/img/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/assets/fonts/manrope-800.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/css/v2.css"><link rel="stylesheet" href="/assets/css/site.css">
${CONSENT.head}
</head>`;
}

function page(lang, key, seo, body, extra) {
  const t = C[lang];
  const strings = { ...t.ui.form, noMatch: t.ui.noMatch, soon: t.ui.soon, email: SITE.email, origins: GUIDES.map(g => g.domain) };
  return `${head(lang, key, seo, extra)}<body id="top" class="p-${key}">${header(lang, key)}<main id="main">${body}</main>${footer(lang)}
<script>window.GUIAS=${JSON.stringify(strings)}</script><script src="/assets/js/site.js" defer></script>
${CONSENT.banner[lang]}</body></html>`;
}

const crumbs = (lang, items) => `<nav class="crumbs" aria-label="breadcrumb"><a href="${path('home', lang)}">${C[lang].ui.breadcrumbHome}</a>${items.map(([h, l]) => h ? ` / <a href="${h}">${l}</a>` : ` / <span aria-current="page">${l}</span>`).join('')}</nav>`;
const pageHero = (lang, eyebrow, h1, intro, crumbItems, aside = '') => `<section class="intro inner"><div class="wrap">${crumbs(lang, crumbItems)}<div class="innerhero"><div>${eyebrow ? `<div class="ey">${eyebrow}</div>` : ''}<h1>${h1}</h1><p class="lead">${intro}</p></div>${aside}</div></div></section>`;

function tiles(lang) {
  const t = C[lang], u = t.ui;
  return `<div class="grid" id="tiles">${live.map(g => `<a class="tile" ${ext(g)} data-search="${esc([g.name, g.domain, g.alias || ''].join(' '))}">${img(g, t)}<div class="caption bar"><div><h3>${g.name}</h3><small>${t.guideTheme[g.id]}${g.regional ? ' · ' + u.regional : ''}</small></div><span class="circle" aria-hidden="true">→</span></div></a>`).join('')}
<div class="soon" id="soonbox"><div class="ey">${u.soon}</div><ul class="soonlist">${soon.map(g => `<li data-search="${esc([g.name, g.domain, g.alias || ''].join(' '))}">${g.domain[0].toUpperCase() + g.domain.slice(1)} · <span>${u.soon}</span></li>`).join('')}</ul></div></div>
<div id="empty" role="status" aria-live="polite"></div>`;
}

function searchBox(lang) {
  const u = C[lang].ui;
  return `<label class="sr" for="q">${u.searchLabel}</label><input class="search" type="search" id="q" placeholder="${u.searchPh}" autocomplete="off" data-seeall="${esc(u.seeAllGuides)}">`;
}

function serviceCards(lang, ids = SERVICES.map(s => s.id)) {
  const t = C[lang];
  return `<div class="three">${ids.map(id => `<article class="service">${icon(id)}<h3>${t.services[id].name}</h3><p>${t.services[id].card}</p><a class="more" href="${path(SERVICE_ROUTE[id], lang)}" data-ev="service_view" data-service="${id}">${t.ui.more} →</a></article>`).join('')}</div>`;
}

function planCards(lang) {
  const t = C[lang], u = t.ui, h = t.home;
  const plans = [['listing', 'listing', -1], ['webPromo', 'webPromo', 'web'], ['maintenance', 'maintenance', 'care']];
  return `<div class="three">${plans.map(([k, p, s]) => {
    const pr = PRICES[p];
    const price = euro(pr.amount, lang);
    const period = pr.unit === 'free' ? u.free : pr.unit === 'once' ? u.oneOff : u.yearly;
    const btn = s === -1 ? `<button type="button" class="btn" data-open="list" data-ev="listing_start">${u.add} →</button>` : `<a class="btn" href="${path('contact', lang, '?servicio=' + s + '#consulta')}" data-ev="proposal_start" data-service="${s}">${u.ask} →</a>`;
    return `<article class="card"><h3>${h.plans[k][0]}</h3><div class="price">${pr.amount ? `<small>${u.from}</small> ` : ''}${price}${pr.unit === 'year' ? `<small>${u.perYear}</small>` : ''}</div><div class="period">${period}${pr.amount ? ' · ' + u.plusVat : ''}</div><p>${h.plans[k][1]}</p>${btn}</article>`;
  }).join('')}</div>`;
}

function contactForm(lang, preset = '') {
  const t = C[lang], f = t.ui.form;
  const opts = SERVICES.map(s => `<option value="${s.id}"${s.id === preset ? ' selected' : ''}>${t.services[s.id].name}</option>`).join('') + `<option value="audit">${f.audit}</option><option value="other">${f.other}</option>`;
  return `<form class="draft" novalidate data-lang="${lang}"><h3>${f.title}</h3>
<label>${f.service}<select name="service">${opts}</select></label>
<label>${f.biz}<input name="biz" required maxlength="120" autocomplete="organization"><span class="err" hidden>${f.required}</span></label>
<label>${f.msg}<textarea name="msg" rows="4" required maxlength="700" aria-describedby="msgHelp-${preset || 'x'}"></textarea><small id="msgHelp-${preset || 'x'}">${f.msgHelp} ${f.noKeys}</small><span class="err" hidden>${f.required}</span></label>
<input type="hidden" name="origin">
<button class="btn" data-ev="proposal_start">${f.submit} →</button><small>${f.note}</small><div class="result" aria-live="polite"></div></form>`;
}

function contactBlock(lang, preset = '', title, text) {
  const t = C[lang], h = t.home;
  return `<section class="dark" id="consulta"><div class="wrap split"><div><div class="ey">${t.ui.ask}</div><h2>${title || h.contactTitle}</h2><p>${text || h.contactText}</p><p><a class="link" href="mailto:${SITE.email}">${SITE.email}</a></p></div>${contactForm(lang, preset)}</div></section>`;
}

function faqList(items) {
  return items.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('');
}

// ---------- Páginas ----------
function home(lang) {
  const t = C[lang], u = t.ui, h = t.home;
  const mosaic = MOSAIC.map(id => GUIDES.find(g => g.id === id)).map(g => `<a class="work" ${ext(g)}><div class="tab"><span>${g.domain}</span></div>${img(g, t, 'width="400" height="244"')}<span>${t.guideTheme[g.id]}<b aria-hidden="true">→</b></span></a>`).join('');
  const body = `<section class="intro"><div class="wrap hero"><div><div class="ey">${h.eyebrow}</div><h1>${h.h1}</h1><p class="lead">${h.lead}</p>
<div class="row"><a class="btn" href="#consulta" data-ev="proposal_start">${h.cta} →</a><a href="#directorio" class="link">${u.exploreGuides} ↓</a></div>
<div class="stats">${[live.length, soon.length, SITE.langs.length].map((n, i) => `<span><b>${n}</b>${h.stats[i]}</span>`).join('')}</div></div>
<div class="mosaic" aria-label="${h.mosaicLabel}"><div class="works">${mosaic}</div></div></div></section>
<section class="block white" id="directorio"><div class="wrap"><div class="ey">${h.dirEyebrow}</div><div class="bar heading"><h2>${h.dirTitle}</h2>${searchBox(lang)}</div>${tiles(lang)}
<p class="note">${h.garrafNote}</p><div class="row">${h.missing} <button type="button" class="link" data-open="list" data-ev="listing_start">${u.add} →</button></div></div></section>
<section class="dark block" id="servicios"><div class="wrap"><div class="ey">${h.servEyebrow}</div><h2>${h.servTitle}</h2>${serviceCards(lang)}</div></section>
<section class="white block"><div class="wrap"><h2>${h.stepsTitle}</h2><ol class="steps">${h.steps.map(([a, b], i) => `<li><span aria-hidden="true">0${i + 1}</span><h3>${a}</h3><p>${b}</p></li>`).join('')}</ol></div></section>
<section id="tarifas" class="block wrap"><div class="ey">${h.priceEyebrow}</div><h2>${h.priceTitle}</h2>${planCards(lang)}<p><small>${h.priceNote}</small> <a class="link" href="${path('ads', lang)}">${h.adsLink} →</a></p></section>
<section class="white" id="proyectos"><div class="wrap split"><div class="art">${img(live.find(g => g.id === 'sitges'), t)}</div><div><div class="ey">${h.projEyebrow}</div><h2>Sitges.si</h2><p>${h.sitgesText}</p><a class="link" ${ext(live.find(g => g.id === 'sitges'))}>Sitges.si →</a><hr><h3>Garraf.si</h3><p>${h.garrafText}</p><a class="link" ${ext(live.find(g => g.id === 'garraf'))}>Garraf.si →</a><p><a class="link" href="${path('projects', lang)}">${h.allProjects} →</a></p></div></div></section>
<section class="wrap split" id="preguntas"><div><div class="ey">${h.aiEyebrow}</div><h2>${h.aiTitle}</h2><p>${h.aiText}</p><p><small>${h.aiNote} <a href="${path('ai', lang)}">${t.services.ai.name} →</a></small></p><a href="#directorio" class="btn">${u.exploreGuides} →</a></div>
<div><h2 class="h3">${u.faqTitle}</h2>${faqList(h.faq)}</div></section>
${contactBlock(lang)}`;
  return page(lang, 'home', h.seo, body);
}

function guidesPage(lang) {
  const t = C[lang], u = t.ui, p = t.pages.guides;
  const body = `${pageHero(lang, t.home.dirEyebrow, p.h1, p.intro, [[null, u.nav.guides]], `<div class="heroSearch">${searchBox(lang)}</div>`)}
<section class="block white"><div class="wrap"><h2>${p.liveTitle}</h2>${tiles(lang)}<p class="note">${t.home.garrafNote}</p></div></section>
<section class="block wrap"><h2>${p.soonTitle}</h2><p>${p.soonText}</p><ul class="pills">${soon.map(g => `<li><b>${g.name}</b> <span>${g.domain} · ${u.soon}</span></li>`).join('')}</ul>
<h2>${p.howTitle}</h2><div class="three plain">${p.how.map(([a, b]) => `<div><h3>${a}</h3><p>${b}</p></div>`).join('')}</div></section>
<section class="dark block"><div class="wrap bar heading"><div><h2>${p.bizTitle}</h2><p>${p.bizText}</p></div><div class="row"><button type="button" class="btn" data-open="list" data-ev="listing_start">${u.add} →</button><a class="link" href="${path('contact', lang, '#consulta')}">${u.ask} →</a></div></div></section>`;
  return page(lang, 'guides', p.seo, body);
}

function addPage(lang) {
  const t = C[lang], u = t.ui, p = t.pages.add;
  const body = `${pageHero(lang, u.free, p.h1, p.intro, [[path('guides', lang), u.nav.guides], [null, u.add]])}
<section class="block wrap"><h2>${p.step1}</h2><div class="three choice">
<article class="card"><h3>${p.yesTitle}</h3><p>${p.yesText}</p><div class="links">${live.map(g => `<a class="link" ${ext(g)}>${g.domain} →</a>`).join('')}</div></article>
<article class="card"><h3>${p.noTitle}</h3><p>${p.noText}</p><div class="links">${live.map(g => `<a class="link" href="https://${g.domain}${ADD_BUSINESS_PATH}" data-ev="listing_start" data-guide="${g.domain}">${p.goTo} ${g.name} <small>(${g.domain})</small> →</a>`).join('')}</div></article>
<article class="card"><h3>${p.soonTitle}</h3><p>${p.soonText}</p><p><small>${soon.map(g => g.name).join(' · ')}</small></p><a class="btn" href="${path('contact', lang, '?servicio=other#consulta')}">${p.soonCta} →</a></article></div></section>
<section class="white block"><div class="wrap split"><div><h2>${p.needTitle}</h2><ul class="ticks">${p.need.map(x => `<li>${x}</li>`).join('')}</ul></div><div><h2>${p.afterTitle}</h2><p>${p.afterText}</p><a class="btn" href="${path('services', lang)}">${u.nav.services} →</a></div></div></section>`;
  return page(lang, 'add', p.seo, body);
}

function servicesPage(lang) {
  const t = C[lang], u = t.ui, p = t.pages.services;
  const body = `${pageHero(lang, t.home.servEyebrow, p.h1, p.intro, [[null, u.nav.services]])}
<section class="block wrap"><div class="needs">${p.groups.map(([title, ids]) => `<div class="need"><h2 class="h3">${title}</h2>${ids.map(id => `<a href="${path(SERVICE_ROUTE[id], lang)}" data-ev="service_view" data-service="${id}">${icon(id)}<span>${t.services[id].name}</span></a>`).join('')}</div>`).join('')}</div></section>
<section class="dark block"><div class="wrap"><h2>${p.allTitle}</h2>${serviceCards(lang)}</div></section>
<section class="white block"><div class="wrap"><h2>${t.home.stepsTitle}</h2><ol class="steps">${t.home.steps.map(([a, b], i) => `<li><span aria-hidden="true">0${i + 1}</span><h3>${a}</h3><p>${b}</p></li>`).join('')}</ol></div></section>
${contactBlock(lang)}`;
  return page(lang, 'services', p.seo, body);
}

function servicePage(lang, id) {
  const t = C[lang], u = t.ui, s = t.services[id], L = t.svc;
  const list = arr => `<ul class="ticks">${arr.map(x => `<li>${x}</li>`).join('')}</ul>`;
  const compare = s.compare ? `<section class="block wrap"><h2>${s.compareTitle}</h2><div class="three plain">${s.compare.map(([a, b]) => `<div class="cmp"><h3>${a}</h3><p>${b}</p></div>`).join('')}</div></section>` : '';
  const body = `${pageHero(lang, s.name, s.h1, s.answer, [[path('services', lang), u.nav.services], [null, s.name]], `<div class="bigicon">${icon(id)}<a class="btn" href="#consulta" data-ev="proposal_start" data-service="${id}">${s.cta} →</a></div>`)}
<section class="block wrap"><div class="split tight"><div><h2>${L.audience}</h2>${list(s.audience)}</div><div><h2>${L.problem}</h2><p>${s.problem}</p></div></div></section>
${compare}
<section class="white block"><div class="wrap split tight"><div><h2>${L.deliverables}</h2>${list(s.deliverables)}</div><div><h2>${L.limits}</h2>${list(s.limits)}</div></div></section>
<section class="block wrap"><div class="split tight"><div class="example"><div class="ey">${L.example}</div><p>${s.example}</p></div><div><h2>${L.quote}</h2>${list(s.quote)}<h3>${L.price}</h3><p>${s.priceText} <small>${u.vat}</small></p><a class="link" href="${path('pricing', lang)}">${u.nav.pricing} →</a></div></div></section>
<section class="white block"><div class="wrap split tight"><div><h2>${u.faqTitle}</h2>${faqList(s.faq)}</div><div><h2>${u.related}</h2>${serviceCards(lang, s.related).replace('class="three"', 'class="rel"')}</div></div></section>
${contactBlock(lang, id, s.cta + '.', s.answer.split('. ')[0] + '.')}`;
  return page(lang, SERVICE_ROUTE[id], s.seo, body);
}

function pricingPage(lang) {
  const t = C[lang], u = t.ui, p = t.pages.pricing, h = t.home;
  const body = `${pageHero(lang, h.priceEyebrow, p.h1, p.intro, [[null, u.nav.pricing]])}
<section class="block wrap">${planCards(lang)}<p><small>${h.priceNote}</small></p></section>
<section class="white block"><div class="wrap"><h2>${p.compareTitle}</h2><div class="tablewrap"><table><thead><tr><th scope="col"></th>${['listing', 'webPromo', 'maintenance'].map(k => `<th scope="col">${h.plans[k][0]}</th>`).join('')}</tr></thead><tbody>${p.rows.map(r => `<tr><th scope="row">${r[0]}</th>${r.slice(1).map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div></section>
<section class="block wrap split tight"><div><h2>${p.customTitle}</h2><p>${p.customText}</p><a class="link" href="${path('ads', lang)}">${h.adsLink} →</a><h2>${p.whenTitle}</h2><ul class="ticks">${p.when.map(x => `<li>${x}</li>`).join('')}</ul></div><div><h2>${p.extrasTitle}</h2><p>${p.extrasText}</p></div></section>
${contactBlock(lang)}`;
  return page(lang, 'pricing', p.seo, body);
}

function projectsPage(lang) {
  const t = C[lang], u = t.ui, p = t.pages.projects, h = t.home;
  const sit = live.find(g => g.id === 'sitges'), gar = live.find(g => g.id === 'garraf');
  const proj = (g, text, d) => `<div class="wrap split"><div class="art">${img(g, t)}</div><div><div class="ey">${u.ownProject}</div><h2>${g.name}.si</h2><p>${text}</p><p>${d.goal}</p><p>${d.path}</p><a class="link" ${ext(g)}>${g.domain} →</a></div></div>`;
  const others = live.filter(g => !['sitges', 'garraf'].includes(g.id));
  const body = `${pageHero(lang, u.ownProject, p.h1, p.intro, [[null, u.nav.projects]])}
<section class="white">${proj(sit, h.sitgesText, p.sitges)}</section><section>${proj(gar, h.garrafText, p.garraf)}</section>
<section class="white block"><div class="wrap"><h2>${p.othersTitle}</h2><div class="grid four">${others.map(g => `<a class="tile" ${ext(g)}>${img(g, t)}<div class="caption bar"><div><h3>${g.name}</h3><small>${u.ownProject} · ${t.guideTheme[g.id]}</small></div></div></a>`).join('')}</div></div></section>
<section class="dark block"><div class="wrap bar heading"><div><h2>${p.nextTitle}</h2><p>${p.nextText}</p></div><a class="btn" href="${path('web', lang)}">${t.services.web.name} →</a></div></section>`;
  return page(lang, 'projects', p.seo, body);
}

function aboutPage(lang) {
  const t = C[lang], u = t.ui, p = t.pages.about;
  const body = `${pageHero(lang, 'Guias.ai', p.h1, p.intro, [[null, p.h1]])}
<section class="block wrap"><div class="two">${p.blocks.map(([a, b]) => `<div><h2 class="h3">${a}</h2><p>${b}</p></div>`).join('')}</div></section>
<section class="white block"><div class="wrap"><h2>${t.home.stepsTitle}</h2><ol class="steps">${t.home.steps.map(([a, b], i) => `<li><span aria-hidden="true">0${i + 1}</span><h3>${a}</h3><p>${b}</p></li>`).join('')}</ol></div></section>
<section class="dark block"><div class="wrap bar heading"><div><h2>${t.home.dirTitle}</h2></div><div class="row"><a class="btn" href="${path('guides', lang)}">${u.exploreGuides} →</a><a class="link" href="${path('contact', lang)}">${t.pages.contact.h1} →</a></div></div></section>`;
  return page(lang, 'about', p.seo, body);
}

function contactPage(lang) {
  const t = C[lang], u = t.ui, p = t.pages.contact;
  const body = `${pageHero(lang, u.ask, p.h1, p.intro, [[null, p.h1]])}
<section class="block wrap"><div class="two"><article class="card"><h2 class="h3">${p.listingTitle}</h2><p>${p.listingText}</p><button type="button" class="btn" data-open="list" data-ev="listing_start">${u.add} →</button><a class="link" href="${path('add', lang)}">${t.pages.add.yesTitle} →</a></article>
<article class="card"><h2 class="h3">${p.quoteTitle}</h2><p>${p.quoteText}</p><a class="btn" href="#consulta">${u.form.submit} ↓</a></article></div></section>
${contactBlock(lang)}`;
  return page(lang, 'contact', p.seo, body);
}

function legalPage(lang, key) {
  const L = LEGAL[lang][key];
  const fill = s => esc(s).replace(/\{name\}/g, OWNER.name).replace(/\{nif\}/g, OWNER.nif).replace(/\{site\}/g, SITE.domain).replace(/\{email\}/g, `<a href="mailto:${OWNER.email}">${OWNER.email}</a>`);
  const body = `${pageHero(lang, LEGAL[lang].footer, L.h1, '', [[null, L.h1]])}<section class="block wrap legaltext">${L.s.map(([h, p]) => `<h2 class="h3">${esc(h)}</h2><p>${fill(p)}</p>`).join('')}${key === 'cookies' ? `<p><button type="button" class="btn" onclick="window.ssiConsentOpen&&ssiConsentOpen()">${esc(L.change)}</button></p>` : ''}</section>`;
  return page(lang, key, { title: L.title, desc: L.desc }, body);
}

function notFound() {
  const t = C.es;
  const body = `<section class="intro inner"><div class="wrap"><h1>${t.notFound.h1}</h1><p class="lead">${t.notFound.text}</p><div class="row"><a class="btn" href="/es/">${t.ui.breadcrumbHome} →</a><a class="link" href="/es/guias/">${t.ui.exploreGuides} →</a></div></div></section>`;
  return page('es', 'home', { title: t.notFound.title, desc: t.notFound.text }, body).replace('<link rel="canonical"', '<meta name="robots" content="noindex"><link rel="x"');
}

// ---------- Escritura ----------
fs.rmSync(OUT, { recursive: true, force: true });
const write = (p, html) => { fs.mkdirSync(OUT + p, { recursive: true }); fs.writeFileSync(OUT + p + 'index.html', html); };
const urls = [];
for (const lang of SITE.langs) {
  const pages = { home, guides: guidesPage, add: addPage, services: servicesPage, pricing: pricingPage, projects: projectsPage, about: aboutPage, contact: contactPage };
  for (const [key, fn] of Object.entries(pages)) { write(path(key, lang), fn(lang)); urls.push(path(key, lang)); }
  for (const k of ['legal', 'privacy', 'cookies']) { write(path(k, lang), legalPage(lang, k)); urls.push(path(k, lang)); }
  for (const s of SERVICES) { write(path(SERVICE_ROUTE[s.id], lang), servicePage(lang, s.id)); urls.push(path(SERVICE_ROUTE[s.id], lang)); }
}
fs.writeFileSync(OUT + '/404.html', notFound());
fs.cpSync('assets', OUT + '/assets', { recursive: true });
// Sitemaps (16/12/2026, pedido por Alex): sitemap.xml es un índice con las páginas de guias.ai y el sitemap de cada guía activa,
// para que Google encuentre todas las guías. robots.txt también enumera cada sitemap.
const guideSitemaps = GUIDES.filter(g => g.status === 'live' && g.sitemap).map(g => `https://${g.domain}/${g.sitemap}`);
const today = new Date().toISOString().slice(0, 10);
fs.writeFileSync(OUT + '/sitemap-paginas.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `<url><loc>${SITE.url}${u}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(OUT + '/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[`${SITE.url}/sitemap-paginas.xml`, ...guideSitemaps].map(u => `<sitemap><loc>${u}</loc><lastmod>${today}</lastmod></sitemap>`).join('\n')}\n</sitemapindex>\n`);
fs.writeFileSync(OUT + '/robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE.url}/sitemap.xml\nSitemap: ${SITE.url}/sitemap-paginas.xml\n${guideSitemaps.map(u => `Sitemap: ${u}`).join('\n')}\n`);
// La portada castellana vive solo en /es/. La raíz redirige (301 en Apache; meta refresh en local).
fs.writeFileSync(OUT + '/index.html', `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Guias.ai</title><meta name="robots" content="noindex"><link rel="canonical" href="${SITE.url}/es/"><meta http-equiv="refresh" content="0; url=/es/"></head><body><a href="/es/">Guias.ai</a></body></html>`);
fs.writeFileSync(OUT + '/.htaccess', `DirectoryIndex index.html
ErrorDocument 404 /404.html
RewriteEngine On
RewriteCond %{HTTPS} off
RewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]
RewriteCond %{HTTP_HOST} ^www\\.(.+)$ [NC]
RewriteRule ^ https://%1%{REQUEST_URI} [L,R=301]
RewriteRule ^$ /es/ [L,R=301]
# Servicio retirado (13/12/2026): alojamientos turísticos
RewriteRule ^es/alojamientos-turisticos/?$ /es/servicios/ [L,R=301]
RewriteRule ^ca/allotjaments-turistics/?$ /ca/serveis/ [L,R=301]
RewriteRule ^en/tourist-accommodation/?$ /en/services/ [L,R=301]
<IfModule mod_expires.c>
ExpiresActive On
ExpiresByType image/webp "access plus 1 year"
ExpiresByType font/woff2 "access plus 1 year"
ExpiresByType text/css "access plus 1 week"
ExpiresByType application/javascript "access plus 1 week"
</IfModule>
`);
console.log(`OK: ${urls.length} páginas + 404 en ${OUT}/`);

// Copia navegable sin servidor (doble clic en index.html): rutas relativas.
const LOCAL = 'dist-local';
fs.rmSync(LOCAL, { recursive: true, force: true });
fs.cpSync(OUT, LOCAL, { recursive: true });
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(d + '/' + e.name) : [d + '/' + e.name]);
for (const f of walk(LOCAL).filter(f => f.endsWith('.html'))) {
  const depth = f.slice(LOCAL.length + 1).split('/').length - 1;
  const up = '../'.repeat(depth) || './';
  let h = fs.readFileSync(f, 'utf8');
  h = h.replace(/(href|src)="\/(?!\/)([^"#?]*)([^"]*)"/g, (m, a, p, rest) => {
    const isDir = p === '' || p.endsWith('/');
    return `${a}="${up}${p}${isDir ? 'index.html' : ''}${rest}"`;
  }).replace(/url\(\/assets/g, `url(${up}assets`);
  h = h.replace(/<link rel="preload"[^>]*>/, '');
  if (f === LOCAL + '/index.html') h = h.replace('url=/es/', 'url=es/index.html').replace('href="./es/index.html"', 'href="es/index.html"');
  fs.writeFileSync(f, h);
}
fs.writeFileSync(LOCAL + '/assets/css/v2.css', fs.readFileSync(LOCAL + '/assets/css/v2.css', 'utf8').replace(/url\(\/assets\/fonts\//g, 'url(../fonts/'));
console.log('OK: copia local en ' + LOCAL + '/');
