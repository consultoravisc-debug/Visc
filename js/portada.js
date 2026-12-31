// Portada de Consultora VISC: calculadora, vista de ejemplo, planes y contacto
const $ = id => document.getElementById(id);
$('anio').textContent = new Date().getFullYear();

addEventListener('scroll', () => {
  $('nav').classList.toggle('scrolled', scrollY > 30);
  document.querySelector('.linea-tab').classList.toggle('ver', scrollY > innerHeight * .8);
}, {passive: true});

// ── Qué exige la ley según el tamaño ──
// Tramos revisados en el DS 44 (arts. 23, 50, 65 y 66) y el art. 153 del Código del Trabajo, 30-12-2026
const EXIGE = [
  {si: n => n <= 100, t: 'Persona capacitada en prevención', a: 'DS 44, art. 65'},
  {si: n => n >= 10, t: 'Reglamento interno de orden', a: 'Código del Trabajo, art. 153'},
  {si: n => n >= 10 && n <= 25, t: 'Delegado de seguridad y salud', a: 'DS 44, art. 66'},
  {si: n => n > 25, t: 'Comité paritario', a: 'DS 44, art. 23'},
  {si: n => n > 100, t: 'Departamento de prevención', a: 'DS 44, art. 50'}
];
const rango = $('n');
function calcular() {
  const n = +rango.value, max = +rango.max;
  $('nv').textContent = n === max ? n + ' o más' : n;
  rango.style.setProperty('--v', (n - 1) / (max - 1) * 100 + '%');
  const html = EXIGE.filter(e => e.si(n)).map(e => `<li>${e.t}<small>${e.a}</small></li>`).join('');
  if ($('tam').innerHTML !== html) $('tam').innerHTML = html;
}
rango.addEventListener('input', calcular);
calcular();
const form = $('contact-form');
$('falta').addEventListener('click', () => {
  form.trabajadores.value = 'No sé, necesito orientación';
  form.mensaje.value = `Somos ${$('nv').textContent} personas en la empresa. Queremos revisar qué nos falta en prevención de riesgos.`;
});

// ── Vista de ejemplo de la plataforma ──
const DEMO = {
  Capacitaciones: ['Evaluaciones aprobadas', 86, [['Uso de extintores', '18 de 20', 1], ['Trabajo en altura', '12 de 12', 1], ['Primeros auxilios', 'Programada', 0]]],
  Inspecciones: ['Puntos conformes', 92, [['Vehículos', 'Sin observaciones', 1], ['Elementos de protección', 'Al día', 1], ['Extintores', '1 por recargar', 0]]],
  Visitas: ['Compromisos cerrados', 71, [['Acta de visita', 'Disponible', 1], ['Orden de bodega', 'Cerrado', 1], ['Señalética de escape', 'En curso', 0]]],
  Documentos: ['Documentos vigentes', 90, [['Matriz de riesgos', 'Vigente', 1], ['Reglamento interno', 'Vigente', 1], ['Plan de emergencia', 'En revisión', 0]]]
};
const tabs = document.querySelector('.tabs');
function ver(k) {
  const [t, p, filas] = DEMO[k];
  [...tabs.children].forEach(b => { const s = b.textContent === k; b.setAttribute('aria-selected', s); b.tabIndex = s ? 0 : -1; });
  $('panel').innerHTML = `<div class="av"><span>${t}</span><span>${p} %</span></div><div class="tira"><i style="width:${p}%"></i></div>` +
    filas.map(([a, b, ok]) => `<div class="fila">${a}<span class="est ${ok ? 'ok' : 'pend'}">${b}</span></div>`).join('');
}
Object.keys(DEMO).forEach(k => {
  const b = document.createElement('button');
  b.type = 'button'; b.textContent = k; b.setAttribute('role', 'tab'); b.setAttribute('aria-controls', 'panel');
  b.onclick = () => ver(k);
  tabs.append(b);
});
tabs.addEventListener('keydown', e => {
  const d = {ArrowRight: 1, ArrowLeft: -1}[e.key]; if (!d) return;
  const l = [...tabs.children], b = l[(l.indexOf(document.activeElement) + d + l.length) % l.length];
  b.focus(); ver(b.textContent);
});
ver('Capacitaciones');

// ── Planes ──
const botones = document.querySelectorAll('.elige button');
botones.forEach((b, i) => b.addEventListener('click', () => {
  document.querySelector('.planes-table').dataset.v = i + 1;
  botones.forEach(x => x.setAttribute('aria-pressed', x === b));
}));
document.querySelectorAll('[data-plan]').forEach(a => a.addEventListener('click', () => { form.trabajadores.value = a.dataset.plan; }));

// ── Formulario de contacto ──
function setContactStatus(type, text) {
  $('contact-status').className = 'form-status show ' + type;
  $('contact-status').textContent = text;
}
async function sendForm(e) {
  e.preventDefault();
  const btn = form.querySelector('.c-submit'), original = btn.textContent;
  const datos = {};
  ['nombre', 'empresa', 'correo', 'telefono', 'trabajadores', 'mensaje'].forEach(k => { datos[k] = form[k].value.trim(); });
  btn.disabled = true; btn.textContent = 'Enviando…';
  try {
    const res = await callAPI('enviarSolicitudContacto', {datos});
    if (!res || !res.success) throw new Error((res && res.message) || 'No se pudo enviar la solicitud.');
    setContactStatus('ok', 'Solicitud enviada. Te contactaremos pronto.');
    form.reset();
  } catch (err) {
    setContactStatus('err', err.message || 'No se pudo enviar. Intenta nuevamente.');
  }
  btn.disabled = false; btn.textContent = original;
}
