/* Talleres Fórmula Tec — calculadora de ITV, estado de apertura, barra en móvil y año del pie.
   Sin dependencias. Cada bloque es independiente: si una web no usa
   alguna pieza, se borra su bloque y el resto sigue funcionando. */

// «Abierto ahora / Cerrado», con la hora de Madrid aunque se mire desde fuera.
// El horario sale del atributo data-horario: {"1": ["08:30-14:00", ...], ...}, 0 = domingo.
(() => {
  const estado = document.querySelector('[data-estado]');
  if (!estado) return;

  let horario;
  try { horario = JSON.parse(estado.dataset.horario); } catch { return; }

  const partes = Object.fromEntries(
    new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Europe/Madrid', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
    }).formatToParts(new Date()).map((p) => [p.type, p.value])
  );
  const dias = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const nombres = ['el domingo', 'el lunes', 'el martes', 'el miércoles', 'el jueves', 'el viernes', 'el sábado'];
  const hoy = dias.indexOf(partes.weekday);
  const ahora = parseInt(partes.hour, 10) * 60 + parseInt(partes.minute, 10);
  const minutos = (hhmm) => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; };
  const legible = (hhmm) => hhmm.replace(/^0/, '');
  const tramos = (dia) => (horario[dia] || []).map((t) => t.split('-'));

  let texto = '';
  let abierto = false;
  const actual = tramos(hoy).find(([a, c]) => ahora >= minutos(a) && ahora < minutos(c));
  if (actual) {
    abierto = true;
    texto = `Abierto ahora, hasta las ${legible(actual[1])}`;
  } else {
    for (let i = 0; i < 7 && !texto; i++) {
      const dia = (hoy + i) % 7;
      const siguiente = tramos(dia).find(([a]) => i > 0 || minutos(a) > ahora);
      if (!siguiente) continue;
      const cuando = i === 0 ? 'hoy' : i === 1 ? 'mañana' : nombres[dia];
      texto = `Cerrado. Abrimos ${cuando} a las ${legible(siguiente[0])}`;
    }
  }
  if (!texto) return;

  estado.textContent = texto;
  estado.classList.add(abierto ? 'estado--abierto' : 'estado--cerrado');
  estado.hidden = false;

  // Resaltar la fila de hoy en la tabla
  document.querySelectorAll('.horario [data-dias]').forEach((fila) => {
    if (fila.dataset.dias.split(',').map(Number).includes(hoy)) fila.classList.add('hoy');
  });
})();

// Barra de acciones en móvil: aparece al dejar atrás la portada
(() => {
  const hero = document.querySelector('.portada');
  if (!hero || !('IntersectionObserver' in window)) return;
  new IntersectionObserver(([entrada]) => {
    document.body.classList.toggle('barra-visible', !entrada.isIntersecting);
  }).observe(hero);
})();

// Año del pie, para no tener que actualizarlo a mano cada enero
(() => {
  const anyo = new Date().getFullYear();
  document.querySelectorAll('[data-anyo]').forEach((el) => { el.textContent = anyo; });
})();

// ¿Cuándo te toca la ITV? Turismos de uso particular: la primera a los 4 años de la
// matriculación, luego cada 2 años hasta los 10 y, a partir de ahí, cada año.
// Es una aproximación: la fecha exacta es la de la tarjeta ITV.
(() => {
  const form = document.querySelector('[data-itv]');
  if (!form) return;
  const resultado = form.querySelector('[data-resultado]');
  const fecha = form.querySelector('[data-fecha]');
  const detalle = form.querySelector('[data-detalle]');
  const mes = new Intl.DateTimeFormat('es-ES', { month: 'long', year: 'numeric' });
  // Años de la lista: del actual hacia atrás, con un año de hace 8 ya elegido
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
    const proxima = edades.map((anos) => new Date(a + anos, m - 1, 1)).find((d) => d >= inicioMes);
    if (!proxima) return;
    const meses = (proxima.getFullYear() - hoy.getFullYear()) * 12 + (proxima.getMonth() - hoy.getMonth());
    const anosCoche = proxima.getFullYear() - a;
    fecha.textContent = mes.format(proxima);
    detalle.textContent = meses <= 0
      ? 'Te toca este mes. Llámanos y te hacemos la pre-ITV estos días.'
      : `Dentro de ${meses} ${meses === 1 ? 'mes' : 'meses'}, cuando el coche cumpla ${anosCoche} años. Te recomendamos la pre-ITV unas semanas antes.`;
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
    if (datos.get('coche').trim()) lineas.push(`Mi coche: ${datos.get('coche').trim()}.`);
    lineas.push(datos.get('mensaje').trim());
    const texto = lineas.join('\n');
    const via = (ev.submitter && ev.submitter.dataset.via) || (form.dataset.whatsapp ? 'whatsapp' : 'correo');
    const destino = via === 'whatsapp'
      ? `https://wa.me/${form.dataset.whatsapp}?text=${encodeURIComponent(texto)}`
      : `mailto:${form.dataset.correo}?subject=${encodeURIComponent('Cita desde la web de ' + form.dataset.taller)}&body=${encodeURIComponent(texto)}`;
    window.location.href = destino;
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
