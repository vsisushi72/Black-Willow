/* journal.js — escala cada pantalla (móvil 402px / escritorio 1440px) al ancho real del navegador */
(() => {
  const screens = document.querySelectorAll('.screen');
  if (!screens.length) return;

  let pending = false;

  const fit = () => {
    pending = false;
    const width = window.innerWidth;
    screens.forEach((screen) => {
      const design = Number(screen.dataset.design) || 402;
      screen.style.zoom = width / design;
    });
  };

  /* requestAnimationFrame evita recalcular varias veces por cuadro durante el resize */
  const schedule = () => {
    if (pending) return;
    pending = true;
    requestAnimationFrame(fit);
  };

  fit();
  window.addEventListener('resize', schedule, { passive: true });
  window.addEventListener('orientationchange', schedule, { passive: true });
})();

/* Videos como GIF: al pulsar play se carga el GIF encima de la imagen fija del marco */
document.querySelectorAll('.play').forEach((btn) => {
  btn.addEventListener('click', () => {
    const gif = btn.parentElement.querySelector('.gif');
    if (!gif) return;
    gif.src = gif.dataset.gif;
    gif.hidden = false;
    btn.hidden = true;
  });
});

/* Hamburguesa de escritorio: muestra u oculta el menú con el botón de Willow Pass */
document.querySelectorAll('.dburger').forEach((btn) => {
  const menu = btn.parentElement.querySelector('.dmenu');
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    menu.hidden = !menu.hidden;
    btn.setAttribute('aria-expanded', String(!menu.hidden));
  });
  document.addEventListener('click', (e) => {
    if (!menu.contains(e.target)) {
      menu.hidden = true;
      btn.setAttribute('aria-expanded', 'false');
    }
  });
});

/* ---------- Buscador (lupa) ----------
   Cada entrada: título que se muestra, palabras clave, página y la altura (en px del diseño)
   a la que hay que bajar: m = versión móvil, d = versión de escritorio. */
const BUSQUEDA = [
  { id: 'inicio', t: 'The Black Willow Journal', k: 'inicio home menu journal portada', p: 'journal.html', m: 0, d: 0 },
  { id: 'world', t: 'The World of Black Willow', k: 'the doll stories dolls munecas personajes characters historias', p: 'world.html', m: 0, d: 0 },
  { id: 'witch', t: 'Black Sunflower Witch', k: 'doll muneca bruja girasol sunflower witch', p: 'world.html', m: 276, d: 394 },
  { id: 'pumpkin', t: 'Pumpkin Lady', k: 'doll muneca calabaza pumpkin', p: 'world.html', m: 552, d: 394 },
  { id: 'consuelo', t: 'Consuelo', k: 'doll muneca', p: 'world.html', m: 799, d: 394 },
  { id: 'lucia', t: 'Lucia', k: 'doll muneca', p: 'world.html', m: 1122, d: 1091 },
  { id: 'vera', t: 'Vera', k: 'doll muneca ghost fantasma', p: 'world.html', m: 1509, d: 1069 },
  { id: 'izel', t: 'Izel', k: 'doll muneca', p: 'world.html', m: 1947, d: 1069 },
  { id: 'sketch', t: 'From Sketch to a Little Creature', k: 'sketch to creation boceto dibujo proceso creature making of', p: 'sketch.html', m: 0, d: 0 },
  { id: 'behind', t: 'Behind Black Willow', k: 'artistas artists hands manos equipo', p: 'behind.html', m: 0, d: 0 },
  { id: 'lupe', t: 'Lupe Flores', k: 'artista artist pintora painter chicana compton doll maker stitched souls black willow gallery', p: 'behind.html', m: 296, d: 512 },
  { id: 'saide', t: 'Saide García', k: 'artista artist escultora sculptor woodworking madera carpinteria miniature victorian houses spirit boards tarot', p: 'behind.html', m: 1328, d: 1160 },
  { id: 'inspire', t: 'Things That Inspire Us', k: 'inspiracion inspiration altar catrina marigold cempasuchil polilla moth', p: 'inspire.html', m: 0, d: 0 },
  { id: 'making', t: 'The Art of Making', k: 'arte de hacer videos materiales materials', p: 'making.html', m: 0, d: 0 },
  { id: 'spoon', t: 'Tiny Twisted Spoon Keychain', k: 'video llavero cuchara spoon keychain', p: 'making.html', m: 290, d: 559 },
  { id: 'minipainting', t: 'Minipainting', k: 'video pintura painting mini', p: 'making.html', m: 1033, d: 559 },
  { id: 'spiritboard', t: 'Miniature Spirit Board with Drawer', k: 'video ouija tabla board cajon drawer', p: 'making.html', m: 1765, d: 559 },
  { id: 'pass', t: 'Willow Pass', k: 'punch card tarjeta lealtad', url: 'https://punch-card-demo.vercel.app/index.html' },
  { id: 'shop', t: 'Black Willow Gallery (tienda)', k: 'shop tienda comprar store', url: 'https://blackwillowgallery.com/' }
];

const normalizar = (txt) => txt.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

const esEscritorio = () => window.innerWidth > 768;

/* Baja hasta la posición de una entrada, escalando la altura del diseño al ancho real */
const irA = (entrada) => {
  const pantalla = document.querySelector(esEscritorio() && document.querySelector('.screen.desktop') ? '.screen.desktop' : '.screen.mobile');
  const diseno = Number(pantalla.dataset.design) || 402;
  const y = (esEscritorio() ? entrada.d : entrada.m) || 0;
  const zoom = window.innerWidth / diseno;
  window.scrollTo({ top: Math.max(0, (y - 100) * zoom), behavior: 'smooth' });
};

const paginaActual = () => location.pathname.split('/').pop() || 'journal.html';

const abrirEntrada = (entrada) => {
  if (entrada.url) {
    window.open(entrada.url, '_blank', 'noopener');
    return;
  }
  if (entrada.p === paginaActual() || (paginaActual() === '' && entrada.p === 'journal.html')) {
    cerrarBuscador();
    irA(entrada);
  } else {
    location.href = entrada.p + '#' + entrada.id;
  }
};

/* Al llegar desde otra página con #id, baja a esa sección */
window.addEventListener('load', () => {
  const id = location.hash.slice(1);
  const entrada = BUSQUEDA.find((e) => e.id === id);
  if (entrada) setTimeout(() => irA(entrada), 150);
});

const panel = document.createElement('div');
panel.className = 'buscador';
panel.hidden = true;
panel.innerHTML = '<div class="buscador-caja"><input class="buscador-input" type="search" placeholder="Search…" aria-label="Search" autocomplete="off"><ul class="buscador-lista"></ul></div>';
document.body.appendChild(panel);

const campo = panel.querySelector('.buscador-input');
const lista = panel.querySelector('.buscador-lista');
let resultados = [];
let activo = -1;

const pintar = () => {
  lista.innerHTML = '';
  if (!campo.value.trim()) return;
  if (!resultados.length) {
    const vacio = document.createElement('li');
    vacio.className = 'buscador-vacio';
    vacio.textContent = 'No results';
    lista.appendChild(vacio);
    return;
  }
  resultados.forEach((r, i) => {
    const li = document.createElement('li');
    li.textContent = r.t;
    if (i === activo) li.className = 'activo';
    li.addEventListener('click', () => abrirEntrada(r));
    lista.appendChild(li);
  });
};

const buscar = () => {
  const palabras = normalizar(campo.value).split(/\s+/).filter(Boolean);
  resultados = palabras.length
    ? BUSQUEDA.filter((e) => {
        const texto = normalizar(e.t + ' ' + e.k);
        return palabras.every((w) => texto.includes(w));
      }).sort((a, b) => Number(normalizar(b.t).includes(palabras[0])) - Number(normalizar(a.t).includes(palabras[0])))
    : [];
  activo = resultados.length ? 0 : -1;
  pintar();
};

function cerrarBuscador() {
  panel.hidden = true;
  campo.value = '';
  lista.innerHTML = '';
}

document.querySelectorAll('.icon.search').forEach((btn) => {
  btn.addEventListener('click', () => {
    panel.hidden = false;
    campo.focus();
  });
});

campo.addEventListener('input', buscar);
campo.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') cerrarBuscador();
  if (e.key === 'ArrowDown' && resultados.length) { activo = (activo + 1) % resultados.length; pintar(); e.preventDefault(); }
  if (e.key === 'ArrowUp' && resultados.length) { activo = (activo - 1 + resultados.length) % resultados.length; pintar(); e.preventDefault(); }
  if (e.key === 'Enter' && resultados[activo]) abrirEntrada(resultados[activo]);
});
panel.addEventListener('click', (e) => {
  if (e.target === panel) cerrarBuscador();
});
