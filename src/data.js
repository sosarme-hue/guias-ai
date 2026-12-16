// Datos centralizados de Guias.ai: precios, guías, servicios y rutas.
// Edita aquí y vuelve a ejecutar `node build.js`. Los textos de cada idioma
// están en src/content/{es,ca,en}.js y leen estos valores, nunca los copian.

export const SITE = {
  domain: 'guias.ai',
  url: 'https://guias.ai',
  langs: ['es', 'ca', 'en'],
  // Contacto: buzón propio (14/12/2026). El formulario prepara un correo para este buzón.
  email: 'info@guias.ai',
};

// Titular de la web (datos facilitados por Alex el 13/12/2026).
export const OWNER = {
  name: 'Alejandro Rosàs Navarro',
  nif: '35056148P',
  email: 'info@guias.ai',
};

// Precios orientativos de la V2, sin IVA. null = se presupuesta.
export const PRICES = {
  listing: { amount: 0, unit: 'free' },
  webPromo: { amount: 1500, unit: 'once' },
  maintenance: { amount: 500, unit: 'year' },
  ads: null, multiTown: null, seo: null, ai: null, ecommerce: null, social: null, hosting: null,
};

// 19 guías: 15 activas (Gavà Mar desde el 16/12/2026, pedido por Alex); antes 18 guías: 14 activas (Penedès desde el 16/12/2026, pedido por Alex); antes 17 guías: 13 activas (Maresme desde el 15/12/2026, pedido por Alex); antes 16 guías: 12 activas y 4 en preparación (Salou y Calafell activas desde el 14/12/2026; Cambrils desde el 15/12/2026, pedido por Alex).
// sitemap: archivo de sitemap de cada guía activa (WordPress usa wp-sitemap.xml). guias.ai lo enlaza en su sitemap.xml y robots.txt para que Google encuentre todas las guías (16/12/2026).
// photo: archivo en assets/img. addPath: alta local en cada guía.
export const GUIDES = [
  { id: 'eivissa', domain: 'eivissa.si', sitemap: 'wp-sitemap.xml', name: 'Eivissa', alias: 'Ibiza', status: 'live', photo: 'eivissa.webp', key: 'eivissa' },
  { id: 'sitges', domain: 'sitges.si', sitemap: 'wp-sitemap.xml', name: 'Sitges', status: 'live', photo: 'sitges.webp', key: 'sitges' },
  { id: 'vilanova', domain: 'vilanova.si', sitemap: 'wp-sitemap.xml', name: 'Vilanova i la Geltrú', status: 'live', photo: 'vilanova.webp', key: 'vilanova' },
  { id: 'santcugat', domain: 'santcugat.si', sitemap: 'wp-sitemap.xml', name: 'Sant Cugat del Vallès', status: 'live', photo: 'santcugat.webp', key: 'santcugat' },
  { id: 'castelldefels', domain: 'castelldefels.si', sitemap: 'wp-sitemap.xml', name: 'Castelldefels', status: 'live', photo: 'castelldefels.webp', key: 'castelldefels' },
  { id: 'santperederibes', domain: 'santperederibes.si', sitemap: 'wp-sitemap.xml', name: 'Sant Pere de Ribes', status: 'live', photo: 'santperederibes.webp', key: 'santperederibes' },
  { id: 'garraf', domain: 'garraf.si', sitemap: 'wp-sitemap.xml', name: 'Garraf', regional: true, status: 'live', photo: 'garraf.webp', key: 'garraf' },
  { id: 'cadaques', domain: 'cadaques.si', sitemap: 'wp-sitemap.xml', name: 'Cadaqués', status: 'live', photo: 'cadaques.webp', key: 'cadaques' },
  { id: 'vilafranca', domain: 'vilafranca.si', sitemap: 'sitemap.xml', name: 'Vilafranca del Penedès', alias: 'Vilafranca', status: 'live', photo: 'vilafranca.webp', key: 'vilafranca' },
  { id: 'salou', domain: 'salou.si', sitemap: 'sitemap.xml', name: 'Salou', alias: 'La Pineda Vila-seca', status: 'live', photo: 'salou.webp', key: 'salou' },
  { id: 'calafell', domain: 'calafell.si', sitemap: 'sitemap.xml', name: 'Calafell', alias: 'Segur de Calafell', status: 'live', photo: 'calafell.webp', key: 'calafell' },
  { id: 'cambrils', domain: 'cambrils.si', sitemap: 'sitemap.xml', name: 'Cambrils', alias: 'Vilafortuny', status: 'live', photo: 'cambrils.webp', key: 'cambrils' },
  { id: 'maresme', domain: 'maresme.si', sitemap: 'sitemap.xml', name: 'Maresme', alias: 'Mataró Calella Sant Pol de Mar Arenys', regional: true, status: 'live', photo: 'maresme.webp', key: 'maresme' },
  { id: 'penedes', domain: 'penedes.si', sitemap: 'sitemap.xml', name: 'Penedès', alias: 'Alt Penedès Baix Penedès Sant Sadurní d’Anoia El Vendrell Subirats', regional: true, status: 'live', photo: 'penedes.webp', key: 'penedes' },
  { id: 'gavamar', domain: 'gavamar.si', sitemap: 'sitemap.xml', name: 'Gavà Mar', alias: 'Gavà', status: 'live', photo: 'gavamar.webp', key: 'gavamar' },
  { id: 'girona', domain: 'girona.si', name: 'Girona', alias: 'Gerona', status: 'soon' },
  { id: 'tarragona', domain: 'tarragona.si', name: 'Tarragona', status: 'soon' },
  { id: 'badalona', domain: 'badalona.si', name: 'Badalona', status: 'soon' },
  { id: 'lleida', domain: 'lleida.si', name: 'Lleida', alias: 'Lérida', status: 'soon' },
];
export const ADD_BUSINESS_PATH = '/anade-tu-negocio/';
export const MOSAIC = ['sitges', 'eivissa', 'vilanova', 'santcugat'];
// Dominios admitidos en ?origen= (solo las 15 guías).
export const ORIGINS = () => GUIDES.map(g => g.domain);

// Ocho servicios (alojamientos turísticos retirado el 13/12/2026), en el orden de la V2. icon = trazos SVG de la V2.
const ring = (x, y, r = 2) => `<circle cx="${x}" cy="${y}" r="${r}"/>`;
export const SERVICES = [
  { id: 'web', price: 'webPromo', icon: '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8m-4-4v4M2 13h20"/>' },
  { id: 'ads', price: 'ads', icon: '<path d="M3 9h6l11-5v15L9 14H3ZM9 9v5m-4 0 2 6h4l-2-6m13-4v3"/>' },
  { id: 'seo', price: 'seo', icon: ring(10, 10, 8) + '<path d="m16 16 6 6M5 12l4-4 3 3 3-4"/>' },
  { id: 'shop', price: 'ecommerce', icon: '<path d="M2 3h3l3 13h11l3-10H6"/>' + ring(9, 20, 1.4) + ring(18, 20, 1.4) },
  { id: 'care', price: 'maintenance', icon: ring(12, 12, 3.3) + '<path d="M10 2h4l.7 3 2 .8 2.6-1.3 2.2 3-2 2.2.5 2 2 1v3l-3 1-.9 1.4.4 2.3-3 1.6-2-2h-3l-2 2-3-1.6.4-2.3L5 16.7l-3-1v-3l2-1 .5-2-2-2.2 2.2-3 2.6 1.3 2-.8z"/>' },
  { id: 'ai', price: 'ai', icon: ring(12, 12, 3) + ring(4, 5) + ring(20, 5) + ring(4, 19) + ring(20, 19) + '<path d="m6 6 4 4m4 4 4 4M6 18l4-4m4-4 4-4M4 7v10M20 7v10"/>' },
  { id: 'host', price: 'hosting', icon: '<path d="M19 8V3H2v8h8M2 11v9h7M5 7h1m-1 8h1m10-6 6 2v4q0 4-6 7-6-3-6-7v-4zM13 15l2 2 4-4"/>' },
  { id: 'social', price: 'social', icon: ring(5, 12, 3) + ring(19, 5, 3) + ring(19, 19, 3) + '<path d="m8 11 8-5M8 13l8 5"/>' },
];

// Rutas localizadas (archivo 02). La clave es común a los tres idiomas.
export const ROUTES = {
  home:     { es: '', ca: '', en: '' },
  guides:   { es: 'guias', ca: 'guies', en: 'guides' },
  add:      { es: 'anadir-negocio', ca: 'afegir-negoci', en: 'list-your-business' },
  services: { es: 'servicios', ca: 'serveis', en: 'services' },
  web:      { es: 'diseno-web', ca: 'disseny-web', en: 'web-design' },
  ads:      { es: 'publicidad', ca: 'publicitat', en: 'advertising' },
  seo:      { es: 'seo-local', ca: 'seo-local', en: 'local-seo' },
  shop:     { es: 'comercio-electronico', ca: 'comerc-electronic', en: 'ecommerce' },
  care:     { es: 'mantenimiento-web', ca: 'manteniment-web', en: 'website-maintenance' },
  ai:       { es: 'inteligencia-artificial', ca: 'intelligencia-artificial', en: 'artificial-intelligence' },
  host:     { es: 'hosting-seguridad', ca: 'hosting-seguretat', en: 'hosting-security' },
  social:   { es: 'redes-sociales', ca: 'xarxes-socials', en: 'social-media' },
  pricing:  { es: 'tarifas', ca: 'tarifes', en: 'pricing' },
  projects: { es: 'proyectos', ca: 'projectes', en: 'projects' },
  about:    { es: 'sobre-nosotros', ca: 'qui-som', en: 'about' },
  contact:  { es: 'contacto', ca: 'contacte', en: 'contact' },
  legal:    { es: 'aviso-legal', ca: 'avis-legal', en: 'legal-notice' },
  privacy:  { es: 'privacidad', ca: 'privacitat', en: 'privacy' },
  cookies:  { es: 'cookies', ca: 'galetes', en: 'cookies' },
};
export const path = (key, lang, hash = '') => `/${lang}/${ROUTES[key][lang] ? ROUTES[key][lang] + '/' : ''}${hash}`;
