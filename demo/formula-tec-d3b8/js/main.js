/* Web de taller completa: comportamiento común (herramientas/web-taller/main.js).
   Sin dependencias. Cada bloque comprueba si su pieza está en la página; si no, no hace nada. */
document.documentElement.classList.add('js');

// Menú del móvil
(() => {
  const boton = document.querySelector('[data-menu-boton]');
  const menu = document.getElementById('menu');
  if (!boton || !menu) return;
  const cerrar = () => { menu.classList.remove('abierto'); boton.setAttribute('aria-expanded', 'false'); };
  boton.addEventListener('click', () => {
    const abierto = menu.classList.toggle('abierto');
    boton.setAttribute('aria-expanded', String(abierto));
  });
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) cerrar(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') cerrar(); });
})();

// Sombra en la cabecera al bajar
(() => {
  const cabecera = document.querySelector('.cabecera');
  if (!cabecera) return;
  const marcar = () => cabecera.classList.toggle('con-sombra', window.scrollY > 8);
  marcar();
  window.addEventListener('scroll', marcar, { passive: true });
})();

// «Abierto ahora / Cerrado», con la hora de Madrid aunque se mire desde fuera.
// data-horario: {"1": ["08:00-14:00", "15:30-19:00"], ...}, 0 = domingo.
(() => {
  const estado = document.querySelector('[data-estado]');
  if (!estado) return;
  let horario;
  try { horario = JSON.parse(estado.dataset.horario); } catch { return; }
  const partes = Object.fromEntries(new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Madrid', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(new Date()).map((p) => [p.type, p.value]));
  const hoy = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(partes.weekday);
  const nombres = ['el domingo', 'el lunes', 'el martes', 'el miércoles', 'el jueves', 'el viernes', 'el sábado'];
  const ahora = parseInt(partes.hour, 10) * 60 + parseInt(partes.minute, 10);
  const minutos = (t) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
  const legible = (t) => t.replace(/^0/, '');
  const tramos = (d) => (horario[d] || []).map((t) => t.split('-'));
  const actual = tramos(hoy).find(([a, c]) => ahora >= minutos(a) && ahora < minutos(c));
  let texto = '';
  if (actual) {
    texto = `Abierto ahora, hasta las ${legible(actual[1])}`;
    estado.classList.add('abierto');
  } else {
    for (let i = 0; i < 8 && !texto; i++) {
      const dia = (hoy + i) % 7;
      const sig = tramos(dia).find(([a]) => i > 0 || minutos(a) > ahora);
      if (sig) texto = `Cerrado. Abrimos ${i === 0 ? 'hoy' : i === 1 ? 'mañana' : nombres[dia]} a las ${legible(sig[0])}`;
    }
  }
  if (texto) { estado.textContent = texto; estado.hidden = false; }
})();

// Galería: la foto en grande, con flechas y teclado
(() => {
  const visor = document.querySelector('[data-visor]');
  const botones = [...document.querySelectorAll('[data-foto]')];
  if (!visor || !botones.length || typeof visor.showModal !== 'function') return;
  const img = visor.querySelector('img');
  const pie = visor.querySelector('p');
  let i = 0;
  const ver = (n) => {
    i = (n + botones.length) % botones.length;
    const b = botones[i];
    img.src = b.dataset.foto;
    img.alt = b.querySelector('img').alt;
    pie.textContent = b.querySelector('figcaption')?.textContent || '';
  };
  botones.forEach((b, n) => b.addEventListener('click', () => { ver(n); visor.showModal(); }));
  visor.querySelector('[data-cerrar]').addEventListener('click', () => visor.close());
  visor.querySelector('[data-ant]').addEventListener('click', () => ver(i - 1));
  visor.querySelector('[data-sig]').addEventListener('click', () => ver(i + 1));
  visor.addEventListener('click', (e) => { if (e.target === visor) visor.close(); });
  visor.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') ver(i - 1);
    if (e.key === 'ArrowRight') ver(i + 1);
  });
})();

// ¿Cuándo te toca la ITV? Turismos de uso particular: la primera a los 4 años de la
// matriculación, luego cada 2 años hasta los 10 y, a partir de ahí, cada año.
(() => {
  const form = document.querySelector('[data-itv]');
  if (!form) return;
  const resultado = form.querySelector('[data-resultado]');
  const fecha = form.querySelector('[data-fecha]');
  const detalle = form.querySelector('[data-detalle]');
  const mes = new Intl.DateTimeFormat('es-ES', { month: 'long', year: 'numeric' });
  const anyos = form.querySelector('[data-anyos]');
  const actual = new Date().getFullYear();
  for (let x = actual; x >= 1980; x--) anyos.add(new Option(String(x), String(x), false, x === actual - 8));
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const a = Number(form.anyo.value);
    const m = Number(form.mes.value);
    if (!a || !m) return;
    const hoy = new Date();
    const inicioMes = new Date(hoy.getFullYear(), hoy.getMonth(), 1);
    const edades = [4, 6, 8, 10];
    for (let x = 11; x < 80; x++) edades.push(x);
    const proxima = edades.map((n) => new Date(a + n, m - 1, 1)).find((d) => d >= inicioMes);
    if (!proxima) return;
    const meses = (proxima.getFullYear() - hoy.getFullYear()) * 12 + (proxima.getMonth() - hoy.getMonth());
    fecha.textContent = mes.format(proxima);
    detalle.textContent = meses <= 0
      ? 'Te toca este mes. Llámanos y te hacemos la pre-ITV estos días.'
      : `Dentro de ${meses} ${meses === 1 ? 'mes' : 'meses'}, cuando el coche cumpla ${proxima.getFullYear() - a} años. Te recomendamos la pre-ITV unas semanas antes.`;
    resultado.classList.toggle('urgente', meses <= 1);
    resultado.hidden = false;
  });
})();

// ---------- Común de las propuestas finales (herramientas/completar-propuestas.py) ----------

// Pide cita: no hay servidor. Se compone el mensaje y se abre el WhatsApp o el correo de quien
// escribe, con el texto ya puesto. No se guarda nada en ningún sitio.
(() => {
  const form = document.querySelector('[data-cita]');
  if (!form) return;
  form.hidden = false;
  form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const datos = new FormData(form);
    const lineas = [`Hola, soy ${datos.get('nombre').trim()}.`];
    const extra = datos.get('coche');
    if (extra && extra.trim()) lineas.push(`${form.dataset.prefijo || 'Mi coche'}: ${extra.trim()}.`);
    lineas.push(datos.get('mensaje').trim());
    const texto = lineas.join('\n');
    const via = (ev.submitter && ev.submitter.dataset.via) || (form.dataset.whatsapp ? 'whatsapp' : 'correo');
    window.location.href = via === 'whatsapp'
      ? `https://wa.me/${form.dataset.whatsapp}?text=${encodeURIComponent(texto)}`
      : `mailto:${form.dataset.correo}?subject=${encodeURIComponent((form.dataset.asunto || 'Cita') + ' desde la web de ' + form.dataset.taller)}&body=${encodeURIComponent(texto)}`;
  });
})();

// Mapa: el de Google solo se carga si se pulsa el botón, para no meter cookies de terceros sin permiso
(() => {
  document.querySelectorAll('[data-mapa]').forEach((caja) => {
    const boton = caja.querySelector('button');
    if (!boton) return;
    boton.addEventListener('click', () => {
      const mapa = document.createElement('iframe');
      mapa.src = `https://maps.google.com/maps?q=${encodeURIComponent(caja.dataset.q)}&z=16&output=embed`;
      mapa.title = `Mapa: ${caja.dataset.q}`;
      mapa.loading = 'lazy';
      mapa.referrerPolicy = 'no-referrer-when-downgrade';
      caja.replaceChildren(mapa);
      caja.classList.add('mapa--abierto');
    });
  });
})();

// Año del pie
document.querySelectorAll('[data-anyo]').forEach((el) => { el.textContent = new Date().getFullYear(); });
