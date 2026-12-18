# Genera /assets/anim/{es,ca,en}.html para incrustar en la home de guias.ai (imágenes y fuentes por URL).
import json,re
from PIL import Image
A='/home/user/guias-ai/assets/'
names={'eivissa':'Eivissa','sitges':'Sitges','vilanova':'Vilanova i la Geltrú','santcugat':'Sant Cugat del Vallès','castelldefels':'Castelldefels','santperederibes':'Sant Pere de Ribes','garraf':'Garraf','cadaques':'Cadaqués','vilafranca':'Vilafranca del Penedès','salou':'Salou','calafell':'Calafell','cambrils':'Cambrils','maresme':'Maresme','penedes':'Penedès','gavamar':'Gavà Mar','badalona':'Badalona'}
tint=lambda c,f:'#%02x%02x%02x'%tuple(int(v+(255-v)*f) for v in c)
G=[]
for k,n in names.items():
    sm=Image.open(A+f'img/{k}.webp').convert('RGB').resize((1,1)).getpixel((0,0))
    G.append({'id':k,'name':n,'domain':k+'.si','img':f'../img/{k}.webp','tint':f"{tint(sm,.55)},{tint(sm,.75)},#ffffff"})
logo='<svg width="30" height="35" viewBox="0 0 36 42" aria-hidden="true"><path fill="#ff8045" d="M18 42Q1 27 1 18a17 17 0 1 1 34 0Q35 27 18 42"/><path fill="#101629" d="M18 4l3 11 10 3-10 3-3 10-3-10-10-3 10-3z"/></svg>'
T={
'ca':[('Tu negocio,<br>en las guías locales.','El teu negoci,<br>a les guies locals.'),('¿Te encuentran<br>cuando te <em>buscan?</em>','Et troben<br>quan et <em>busquen?</em>'),('Guías activas en la red','Guies actives a la xarxa'),('Cataluña e Ibiza · Castellano, catalán e inglés','Catalunya i Eivissa · Castellà, català i anglès'),('Una red · dieciséis destinos','Una xarxa · setze destinacions'),('Vecinos y visitantes.<br>Una misma red.','Veïns i visitants.<br>Una mateixa xarxa.'),('Cómo trabajamos','Com treballem'),('>Tu negocio<','>El teu negoci<'),('Restaurante del puerto','Restaurant del port'),('Ver la carta y reservar','Veure la carta i reservar'),('● Publicado · ficha en la guía local','● Publicat · fitxa a la guia local'),('Tu web en tres idiomas.<br><em>Tu ficha en la guía.</em>','El teu web en tres idiomes.<br><em>La teva fitxa a la guia.</em>'),('Ficha básica en tu guía local','Fitxa bàsica a la teva guia local'),('Revisada antes de publicarse','Revisada abans de publicar-se'),('Web y promoción: aprox. 1.500 € + IVA · Mantenimiento opcional: aprox. 500 € + IVA al año','Web i promoció: aprox. 1.500 € + IVA · Manteniment opcional: aprox. 500 € + IVA l’any'),('Diseño web y publicidad<br>en guías locales.','Disseny web i publicitat<br>a guies locals.'),('Hablemos de tu proyecto →','Parlem del teu projecte →'),('Ficha básica gratuita · Web en ES, CA y EN · Promoción en guías locales','Fitxa bàsica gratuïta · Web en ES, CA i EN · Promoció a guies locals'),
 ('"Análisis","Conocemos tu negocio y tu zona"','"Anàlisi","Coneixem el teu negoci i la teva zona"'),('"Propuesta","Precio y alcance por escrito"','"Proposta","Preu i abast per escrit"'),('"Diseño","Tu web, adaptada al móvil y en tres idiomas"','"Disseny","El teu web, adaptat al mòbil i en tres idiomes"'),('"Publicación","Web en línea y ficha en tu guía local"','"Publicació","Web en línia i fitxa a la teva guia local"'),('"Mantenimiento","Solo si lo contratas"','"Manteniment","Només si el contractes"'),
 ("'Añade tu negocio','ES · CA · EN','Agenda local','Cómo llegar'","'Afegeix el teu negoci','ES · CA · EN','Agenda local','Com arribar-hi'"),('Guía activa','Guia activa'),("'Pausa'","'Pausa'"),("'Seguir'","'Continua'"),('>Repetir<','>Repeteix<')],
'en':[('Tu negocio,<br>en las guías locales.','Your business,<br>in the local guides.'),('¿Te encuentran<br>cuando te <em>buscan?</em>','Can people find you<br>when they <em>search?</em>'),('Guías activas en la red','Active guides in the network'),('Cataluña e Ibiza · Castellano, catalán e inglés','Catalonia and Ibiza · Spanish, Catalan and English'),('Una red · dieciséis destinos','One network · sixteen destinations'),('Vecinos y visitantes.<br>Una misma red.','Locals and visitors.<br>One network.'),('Cómo trabajamos','How we work'),('>Tu negocio<','>Your business<'),('Restaurante del puerto','Harbour restaurant'),('Ver la carta y reservar','See the menu and book'),('● Publicado · ficha en la guía local','● Live · listed in the local guide'),('Tu web en tres idiomas.<br><em>Tu ficha en la guía.</em>','Your website in three languages.<br><em>Your listing in the guide.</em>'),('Ficha básica en tu guía local','Basic listing in your local guide'),('Revisada antes de publicarse','Reviewed before it goes live'),('Web y promoción: aprox. 1.500 € + IVA · Mantenimiento opcional: aprox. 500 € + IVA al año','Website and promotion: approx. €1,500 + VAT · Optional maintenance: approx. €500 + VAT per year'),('Diseño web y publicidad<br>en guías locales.','Web design and advertising<br>in local guides.'),('Hablemos de tu proyecto →','Let’s talk about your project →'),('Ficha básica gratuita · Web en ES, CA y EN · Promoción en guías locales','Free basic listing · Website in ES, CA and EN · Promotion in local guides'),
 ('"Análisis","Conocemos tu negocio y tu zona"','"Analysis","We get to know your business and area"'),('"Propuesta","Precio y alcance por escrito"','"Proposal","Price and scope in writing"'),('"Diseño","Tu web, adaptada al móvil y en tres idiomas"','"Design","Your website, mobile-ready, in three languages"'),('"Publicación","Web en línea y ficha en tu guía local"','"Launch","Website online and listing in your local guide"'),('"Mantenimiento","Solo si lo contratas"','"Maintenance","Only if you sign up for it"'),
 ("'Añade tu negocio','ES · CA · EN','Agenda local','Cómo llegar'","'Add your business','ES · CA · EN','Local events','Getting there'"),('Guía activa','Active guide'),("'Pausa'","'Pause'"),("'Seguir'","'Play'"),('>Pausa<','>Pause<'),('>Repetir<','>Replay<')],
'es':[]}
base=open('tpl.html').read()
for k,f in [('{{F_MAN}}','manrope-800'),('{{F_I4}}','inter-400'),('{{F_I6}}','inter-600')]:
    base=base.replace(f'url(data:font/woff2;base64,{k})',f'url(../fonts/{f}.woff2)')
base=base.replace('{{LOGO}}',logo).replace('{{GUIDES}}',json.dumps(G,ensure_ascii=False))
# modo incrustado: ocupa todo el iframe, arranca al verse, para al salir, respeta movimiento reducido
base=base.replace('</style>','body.embed{padding:0;background:transparent;display:block}.embed .stage{width:100%;height:100vh;aspect-ratio:auto;border-radius:0;box-shadow:none}.embed .fl{width:clamp(60px,13vw,150px)}\n@media (max-width:640px){.embed .fl:nth-child(even),.embed .fl.chip,.embed .ticker{display:none}.embed .fl b{font-size:9px;left:6px;bottom:5px}.embed .split{grid-template-columns:1fr;grid-template-rows:auto 1fr;padding:10% 7% 16%;gap:4%}.embed .h{font-size:clamp(22px,7.6vw,34px)}.embed .cf{height:100%}.embed .card{width:50%;margin-left:-25%}.embed .dashes{margin-top:10px}.embed .phone{display:none}.embed .left .h{font-size:clamp(22px,7vw,32px)}.embed #sc-steps .split{grid-template-rows:1fr;align-items:center}.embed .stepsub{font-size:15px}.embed .price{width:92%;padding:16px 18px;gap:12px}.embed .price b{white-space:nowrap}.embed .note{padding:0 6%}.embed .ctrl{top:auto;bottom:12px;right:12px}.embed .ctrl button{padding:5px 10px;font-size:11px}}\n</style>')
base=base.replace("if(location.hash==='#rec')","""document.body.classList.add('embed');
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
function pauseAt(t){pt=t;paused=true;document.getElementById('pp').textContent=PLAY;}
function resume(){if(!paused)return;t0=performance.now()-pt*1000;paused=false;document.getElementById('pp').textContent=PAUSE;}
let userPaused=false;document.getElementById('pp').addEventListener('click',()=>{userPaused=paused;});
if(RM){pauseAt(T[T.length-1]+1);userPaused=true;}else{pauseAt(0);
 new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting&&!userPaused)resume();else if(!e.isIntersecting&&!paused)pauseAt((performance.now()-t0)/1000);}),{threshold:.35}).observe(stage);}
if(location.hash==='#rec')""")
base=base.replace("e.target.textContent='Pausa'","e.target.textContent=PAUSE").replace("e.target.textContent='Seguir'","e.target.textContent=PLAY").replace("document.getElementById('pp').textContent='Pausa'","document.getElementById('pp').textContent=PAUSE")
base=base.replace('const G=',"const PAUSE='Pausa',PLAY='Seguir';\nconst G=")
import os;os.makedirs(A+'anim',exist_ok=True)
for lang,rep in T.items():
    s=base.replace('<html lang="es">',f'<html lang="{lang}">').replace('<title>Guias.ai · animación de portada (prueba)</title>','<title>Guias.ai</title><meta name="robots" content="noindex">')
    for a,b in rep:
        if a not in s: print('FALTA',lang,a[:40])
        s=s.replace(a,b)
    if lang=='en': s=s.replace("PAUSE='Pausa',PLAY='Seguir'","PAUSE='Pause',PLAY='Play'")
    if lang=='ca': s=s.replace("PAUSE='Pausa',PLAY='Seguir'","PAUSE='Pausa',PLAY='Continua'")
    open(A+f'anim/{lang}.html','w').write(s);print(lang,len(s))
