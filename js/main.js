/* =====================================================
   ALMA — Main JavaScript
   SPA · Carousels · Video · Calendar · Store · Cart
   ===================================================== */
'use strict';

const $  = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];

const showToast = (msg, icon = '✦') => {
  const t = $('#toast'), m = $('#toastMsg');
  m.textContent = msg;
  $('.toast-icon').textContent = icon;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 3000);
};

/* ════════════════════════════════════════
   SPA ROUTER
════════════════════════════════════════ */
const PAGES = ['inicio','nosotros','servicios','tienda','membresias','contacto'];

function navigateTo(page) {
  if (!PAGES.includes(page)) page = 'inicio';
  $$('.page').forEach(p => p.classList.add('hidden'));
  const target = $(`#page-${page}`);
  if (target) {
    target.classList.remove('hidden');
    target.style.animation = 'none';
    void target.offsetWidth;
    target.style.animation = '';
  }
  $$('.nav-link').forEach(l => l.classList.toggle('active', l.dataset.page === page));
  $('#navMenu').classList.remove('open');
  $('#hamburger').classList.remove('open');
  window.scrollTo({ top: 0, behavior: 'smooth' });
  history.pushState({ page }, '', `#${page}`);
  if (page === 'tienda') renderProducts('all');
}

window.addEventListener('load', () => {
  const hash = location.hash.replace('#','') || 'inicio';
  navigateTo(hash);
});
window.addEventListener('popstate', e => navigateTo(e.state?.page || 'inicio'));

document.addEventListener('click', e => {
  const link = e.target.closest('[data-page]');
  if (!link) return;
  e.preventDefault();
  navigateTo(link.dataset.page);
});

/* ════════════════════════════════════════
   NAVBAR SCROLL
════════════════════════════════════════ */
window.addEventListener('scroll', () => {
  $('#navbar').classList.toggle('scrolled', window.scrollY > 40);
}, { passive: true });

$('#hamburger').addEventListener('click', () => {
  $('#hamburger').classList.toggle('open');
  $('#navMenu').classList.toggle('open');
});

/* Agenda trigger buttons */
['btnAgendaNav','btnAgendaHero','btnAgendaNosotros','btnAgendaMem',
 'btnAgendaContacto','btnSvcPilates','btnSvcYoga','btnSvcZumba',
 'btnSvcPT','btnSvcSpa','btnSvcSauna','btnSvcCabello','btnSvcUnas',
 'btnSvcNutri','btnPlanBasica','btnPlanPremium','btnPlanVip']
  .forEach(id => document.getElementById(id)?.addEventListener('click', openCalendar));

/* ════════════════════════════════════════
   VIDEO SECTION
════════════════════════════════════════ */
document.addEventListener('click', e => {
  const tab = e.target.closest('.video-tab');
  if (!tab) return;
  const vid = document.getElementById('mainVideo');
  if (!vid) return;
  $$('.video-tab').forEach(t => t.classList.remove('active'));
  tab.classList.add('active');
  vid.src = tab.dataset.video;
  vid.load();
  vid.play().catch(() => {});
});

/* ════════════════════════════════════════
   CAROUSELS  (responsive)
════════════════════════════════════════ */
const carousels = {};

function initCarousel(id, trackId, visibleFn) {
  const track = document.getElementById(trackId);
  if (!track) return;
  const getVc = typeof visibleFn === 'function' ? visibleFn : () => visibleFn;
  let current = 0;

  function apply() {
    const vc  = getVc();
    const max = Math.max(0, track.children.length - vc);
    current   = Math.min(current, max);
    [...track.children].forEach(s => { s.style.minWidth = `${100 / vc}%`; });
    track.style.transform = `translateX(-${(100 / vc) * current}%)`;
    carousels[id] = {
      prev() { current = Math.max(0, current - 1); apply(); },
      next() { current = Math.min(Math.max(0, track.children.length - getVc()), current + 1); apply(); }
    };
  }

  apply();

  /* ── Touch / swipe support ── */
  let touchStartX = 0;
  const wrap = track.parentElement;
  wrap.addEventListener('touchstart', e => {
    touchStartX = e.touches[0].clientX;
  }, { passive: true });
  wrap.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) < 40) return;
    dx < 0 ? carousels[id]?.next() : carousels[id]?.prev();
  }, { passive: true });

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => { current = 0; apply(); }, 150);
  }, { passive: true });
}

document.addEventListener('click', e => {
  const btn = e.target.closest('.carousel-arrow');
  if (!btn) return;
  const id = btn.dataset.carousel;
  if (!carousels[id]) return;
  btn.classList.contains('prev') ? carousels[id].prev() : carousels[id].next();
});

const carouselVc = () => window.innerWidth <= 640 ? 1 : window.innerWidth <= 900 ? 2 : 3;
initCarousel('about', 'aboutTrack', carouselVc);
initCarousel('store', 'storeTrack', carouselVc);

/* ════════════════════════════════════════
   FAQ ACCORDION
════════════════════════════════════════ */
document.addEventListener('click', e => {
  const q = e.target.closest('.faq-q');
  if (!q) return;
  const item = q.closest('.faq-item');
  const wasOpen = item.classList.contains('open');
  $$('.faq-item.open').forEach(i => i.classList.remove('open'));
  if (!wasOpen) item.classList.add('open');
});

/* ════════════════════════════════════════
   CONTACT FORM
════════════════════════════════════════ */
document.getElementById('contactForm')?.addEventListener('submit', e => {
  e.preventDefault();
  e.target.style.display = 'none';
  document.getElementById('formSuccess').classList.add('visible');
  showToast('¡Mensaje enviado exitosamente!');
});

/* ════════════════════════════════════════
   PRODUCTS
════════════════════════════════════════ */
const PRODUCTS = [
  { id:1,  name:'Bolso Deportivo ALMA',         cat:'accesorios', alma:true,  price:89,  tag:'NUEVO',     desc:'Bolso de lona premium con logo ALMA. Compartimento para calzado y botella.' },
  { id:2,  name:'Vela Aromática Lavanda',        cat:'bienestar',  alma:true,  price:38,  tag:'BESTSELLER',desc:'Vela de soja con fragancia de lavanda y vainilla. 45 horas de quema.' },
  { id:3,  name:'Termo ALMA 32oz',               cat:'accesorios', alma:true,  price:45,  tag:'',          desc:'Termo de acero inoxidable doble pared. Mantiene temperatura 24 horas.' },
  { id:4,  name:'Mat de Yoga Premium',           cat:'accesorios', alma:false, price:68,  tag:'',          desc:'Mat antideslizante de 6mm con alineación visual. Material eco-friendly.' },
  { id:5,  name:'Colágeno Marino ALMA',          cat:'bienestar',  alma:true,  price:54,  tag:'',          desc:'Colágeno marino hidrolizado para cabello, piel y uñas. Sin sabor.' },
  { id:6,  name:'Leggings ALMA Sculpt',          cat:'ropa',       alma:true,  price:72,  tag:'NUEVO',     desc:'Leggings de compresión moldeadores. Cintura alta, tela 4-way stretch.' },
  { id:7,  name:'Sports Bra ALMA Essentials',    cat:'ropa',       alma:true,  price:48,  tag:'',          desc:'Top deportivo con soporte medio y espalda cruzada. Tela transpirable.' },
  { id:8,  name:'Set Bandas de Resistencia',     cat:'accesorios', alma:false, price:32,  tag:'',          desc:'Set de 3 bandas de tela (liviana, media, fuerte). Antideslizantes.' },
  { id:9,  name:'Difusor + 3 Aceites Esenciales',cat:'bienestar', alma:false, price:65,  tag:'',          desc:'Difusor ultrasónico + aceites de lavanda, eucalipto y rosa.' },
  { id:10, name:'Hoodie ALMA Logo',              cat:'ropa',       alma:true,  price:85,  tag:'',          desc:'Hoodie sobredimensionado en felpa premium. Logo bordado en dorado.' },
  { id:11, name:'Proteína Whey Femenino',        cat:'bienestar',  alma:true,  price:58,  tag:'',          desc:'Proteína de suero para mujeres. 24g proteína por porción.' },
  { id:12, name:'Kit Masaje Facial',             cat:'bienestar',  alma:false, price:42,  tag:'BESTSELLER',desc:'Gua sha de cuarzo rosa + roller de jade + aceite facial de rosa mosqueta.' },
];

/* Use one of the women photos as a "lifestyle" placeholder for all products */
const PRODUCT_IMG = 'img/MujerconRopaGimnasioEstirandoseConLosPiesHaciaArriba.jpeg';

function renderProducts(filter) {
  const grid = document.getElementById('productsGrid');
  if (!grid) return;
  const list = filter === 'all' ? PRODUCTS
    : filter === 'alma' ? PRODUCTS.filter(p => p.alma)
    : PRODUCTS.filter(p => p.cat === filter);

  grid.innerHTML = list.map(p => `
    <div class="product-card" data-id="${p.id}">
      <div class="product-img-wrap">
        ${p.tag ? `<div class="product-tag">${p.tag}</div>` : ''}
        <img src="${PRODUCT_IMG}" alt="${p.name}" loading="lazy"
             style="object-position:center top;">
      </div>
      <div class="product-info">
        <div class="product-name">${p.name}</div>
        <div class="product-desc">${p.desc}</div>
        <div class="product-footer">
          <div class="product-price">$${p.price}</div>
          <button class="btn-add-cart" data-product-id="${p.id}" title="Agregar al carrito">+</button>
        </div>
      </div>
    </div>
  `).join('');
}

document.getElementById('shopFilters')?.addEventListener('click', e => {
  const btn = e.target.closest('.filter-btn');
  if (!btn) return;
  $$('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderProducts(btn.dataset.filter);
});

/* ════════════════════════════════════════
   CART
════════════════════════════════════════ */
let cart = JSON.parse(localStorage.getItem('alma-cart') || '[]');

const saveCart  = () => localStorage.setItem('alma-cart', JSON.stringify(cart));
const cartCount = () => cart.reduce((s,i) => s + i.qty, 0);
const cartSum   = () => cart.reduce((s,i) => s + i.price * i.qty, 0).toFixed(2);

function updateCartUI() {
  const cnt = cartCount();
  const badge = document.getElementById('cartBadge');
  badge.textContent = cnt;
  badge.classList.toggle('visible', cnt > 0);
  document.getElementById('cartTotal').textContent = `$${cartSum()}`;

  const container = document.getElementById('cartItems');
  container.querySelectorAll('.cart-item').forEach(e => e.remove());
  document.getElementById('cartEmpty').style.display = cart.length ? 'none' : 'block';

  cart.forEach(item => {
    const div = document.createElement('div');
    div.className = 'cart-item';
    div.innerHTML = `
      <div class="cart-item-img">
        <img src="${PRODUCT_IMG}" alt="${item.name}" style="object-position:center top;">
      </div>
      <div>
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-price">$${item.price} × ${item.qty}</div>
      </div>
      <button class="cart-item-remove" data-remove-id="${item.id}">✕</button>
    `;
    container.appendChild(div);
  });
}

function addToCart(productId) {
  const product = PRODUCTS.find(p => p.id === productId);
  if (!product) return;
  const existing = cart.find(i => i.id === productId);
  existing ? existing.qty++ : cart.push({ id:product.id, name:product.name, price:product.price, qty:1 });
  saveCart(); updateCartUI();
  showToast(`"${product.name}" agregado al carrito`);
  document.getElementById('cartSidebar').classList.add('open');
}

document.addEventListener('click', e => {
  const btn = e.target.closest('.btn-add-cart');
  if (btn) addToCart(parseInt(btn.dataset.productId));
  const rm = e.target.closest('[data-remove-id]');
  if (rm) {
    cart = cart.filter(i => i.id !== parseInt(rm.dataset.removeId));
    saveCart(); updateCartUI();
  }
});

document.getElementById('cartBtn').addEventListener('click', () =>
  document.getElementById('cartSidebar').classList.add('open'));
document.getElementById('cartClose').addEventListener('click', () =>
  document.getElementById('cartSidebar').classList.remove('open'));
document.getElementById('btnCheckout').addEventListener('click', () => {
  if (!cart.length) { showToast('Tu carrito está vacío.', '⚠'); return; }
  showToast('¡Gracias! Redirigiendo a pago seguro.');
  setTimeout(() => {
    cart = []; saveCart(); updateCartUI();
    document.getElementById('cartSidebar').classList.remove('open');
  }, 1500);
});

updateCartUI();

/* ════════════════════════════════════════
   CALENDAR / BOOKING
════════════════════════════════════════ */
const SERVICES_LIST = [
  'Visita Gratuita (Tour)',
  'Pilates Reformer', 'Pilates Mat',
  'Yoga - Clase Grupal', 'Yoga Privado',
  'Zumba', 'Zumba Toning',
  'Personal Training (sesión individual)', 'Personal Training (duo)',
  'Masaje Relajante', 'Masaje Terapéutico', 'Masaje de Piedras Calientes',
  'Facial Premium', 'Tratamiento Corporal',
  'Sauna', 'Infrared Sauna (cabina privada)',
  'Nail Salon - Manicure', 'Nail Salon - Pedicure', 'Nail Art', 'Uñas Gel/Polygel',
  'Hair - Lavado y Secado', 'Hair - Peinado Especial',
  'Consulta Nutrición', 'Nutrición Coaching (seguimiento)',
  'Childcare'
];
const MORNING   = ['7:00am','8:00am','9:00am','10:00am','11:00am'];
const AFTERNOON = ['12:00pm','1:00pm','2:00pm','3:00pm','4:00pm','5:00pm'];
const EVENING   = ['6:00pm','7:00pm','8:00pm'];

let bk = { step:1, date:null, service:null, time:null, name:'', email:'', phone:'' };

function openCalendar() {
  bk = { step:1, date:null, service:null, time:null, name:'', email:'', phone:'' };
  document.getElementById('calendarModal').classList.add('open');
  render();
}
function closeCalendar() {
  document.getElementById('calendarModal').classList.remove('open');
}
window.openCalendar = openCalendar;

document.getElementById('modalClose').addEventListener('click', closeCalendar);
document.getElementById('calendarModal').addEventListener('click', e => {
  if (e.target === document.getElementById('calendarModal')) closeCalendar();
});

document.getElementById('calBtnNext').addEventListener('click', advance);
document.getElementById('calBtnBack').addEventListener('click', () => {
  bk.step = Math.max(1, bk.step - 1); render();
});

function advance() {
  if (bk.step === 1) {
    if (!bk.date) { showToast('Selecciona una fecha.', '⚠'); return; }
    bk.step = 2;
  } else if (bk.step === 2) {
    if (!bk.service) { showToast('Selecciona un servicio.', '⚠'); return; }
    if (!bk.time)    { showToast('Selecciona una hora.', '⚠'); return; }
    bk.step = 3;
  } else if (bk.step === 3) {
    const name  = $('#calName')?.value.trim();
    const email = $('#calEmail')?.value.trim();
    if (!name || !email) { showToast('Completa nombre y correo.', '⚠'); return; }
    bk.name  = name;
    bk.email = email;
    bk.phone = $('#calPhone')?.value.trim() || '';
    bk.step  = 4;
    saveBooking();
  }
  render();
}

function saveBooking() {
  const bookings = JSON.parse(localStorage.getItem('alma-bookings') || '[]');
  bookings.push({ ...bk, id: Date.now() });
  localStorage.setItem('alma-bookings', JSON.stringify(bookings));
}

function takenSlots(dateStr) {
  return JSON.parse(localStorage.getItem('alma-bookings') || '[]')
    .filter(b => b.date === dateStr).map(b => b.time);
}

let calView = (() => { const d = new Date(); return { y: d.getFullYear(), m: d.getMonth() }; })();

const MONTHS = ['Enero','Febrero','Marzo','Abril','Mayo','Junio',
                'Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
const DAYS   = ['Dom','Lun','Mar','Mié','Jue','Vie','Sáb'];
const WEEKDAYS= ['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'];

function formatDate(str) {
  if (!str) return '';
  const [y,m,d] = str.split('-').map(Number);
  const dt = new Date(y, m-1, d);
  return `${WEEKDAYS[dt.getDay()]}, ${d} de ${MONTHS[m-1]} de ${y}`;
}

function render() {
  /* step bar */
  $$('.step-node').forEach(n => {
    const s = parseInt(n.dataset.step);
    n.classList.toggle('active', s === bk.step);
    n.classList.toggle('done',   s < bk.step);
  });
  const back = document.getElementById('calBtnBack');
  const next = document.getElementById('calBtnNext');
  back.style.opacity = bk.step === 1 ? '0' : '1';
  back.style.pointerEvents = bk.step === 1 ? 'none' : 'auto';
  next.style.display = bk.step === 4 ? 'none' : '';
  next.textContent = bk.step === 3 ? 'CONFIRMAR CITA' : 'CONTINUAR →';

  /* body */
  const body = document.getElementById('modalBody');
  if (bk.step === 1) { body.innerHTML = calHTML(); bindCal(); }
  else if (bk.step === 2) { body.innerHTML = svcHTML(); bindSvc(); }
  else if (bk.step === 3) { body.innerHTML = dataHTML(); }
  else { body.innerHTML = confirmHTML(); }
}

/* Step 1 — calendar */
function calHTML() {
  const today = new Date(); today.setHours(0,0,0,0);
  const first  = new Date(calView.y, calView.m, 1).getDay();
  const days   = new Date(calView.y, calView.m+1, 0).getDate();
  let cells = '';
  for (let i=0;i<first;i++) cells += `<div class="cal-day empty"></div>`;
  for (let d=1;d<=days;d++) {
    const dt  = new Date(calView.y, calView.m, d);
    const str = `${calView.y}-${String(calView.m+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
    const isPast = dt < today;
    let cls = 'cal-day' + (isPast ? ' past' : (dt.getTime()===today.getTime() ? ' today available' : ' available'));
    if (bk.date === str) cls += ' selected';
    cells += `<div class="${cls}" data-date="${str}">${d}</div>`;
  }
  return `
    <div class="cal-nav">
      <button class="cal-nav-btn" id="calPrev">&#8249;</button>
      <div class="cal-month">${MONTHS[calView.m]} ${calView.y}</div>
      <button class="cal-nav-btn" id="calNext">&#8250;</button>
    </div>
    <div class="cal-grid">
      ${DAYS.map(d=>`<div class="cal-day-name">${d}</div>`).join('')}
      ${cells}
    </div>
    ${bk.date ? `<p style="margin-top:1rem;font-size:.8rem;color:var(--gold-dk);font-weight:600;">✦ Seleccionado: ${formatDate(bk.date)}</p>` : ''}
  `;
}

function bindCal() {
  $('#calPrev')?.addEventListener('click', () => {
    calView.m--; if(calView.m<0){calView.m=11;calView.y--;}
    document.getElementById('modalBody').innerHTML = calHTML(); bindCal();
  });
  $('#calNext')?.addEventListener('click', () => {
    calView.m++; if(calView.m>11){calView.m=0;calView.y++;}
    document.getElementById('modalBody').innerHTML = calHTML(); bindCal();
  });
  $$('.cal-day.available').forEach(day => {
    day.addEventListener('click', () => {
      bk.date = day.dataset.date;
      $$('.cal-day').forEach(d => d.classList.remove('selected'));
      day.classList.add('selected');
      const note = $('[data-date] ~ p', document.getElementById('modalBody'));
      const p = document.createElement('p');
      p.style.cssText = 'margin-top:1rem;font-size:.8rem;color:var(--gold-dk);font-weight:600;';
      p.textContent = `✦ Seleccionado: ${formatDate(bk.date)}`;
      const existing = document.getElementById('modalBody').querySelector('p');
      existing ? existing.replaceWith(p) : document.getElementById('modalBody').appendChild(p);
    });
  });
}

/* Step 2 — service + time */
function slotRow(label, slots) {
  const taken = takenSlots(bk.date);
  return `<p class="cal-section-title">${label}</p>
    <div class="time-slots">
      ${slots.map(s => {
        const tk = taken.includes(s);
        return `<div class="time-slot${tk?' taken':''}${bk.time===s?' selected':''}" data-time="${s}">${s}</div>`;
      }).join('')}
    </div>`;
}

function svcHTML() {
  return `
    <div class="form-group">
      <label style="font-size:.67rem;font-weight:700;letter-spacing:.12em;color:var(--txt-md);display:block;margin-bottom:.5rem;">SERVICIO</label>
      <select id="calService" style="width:100%;padding:.82rem 1rem;border:1.5px solid var(--beige-mid);border-radius:4px;font-size:.87rem;color:var(--txt);background:var(--white);outline:none;">
        <option value="">Selecciona un servicio...</option>
        ${SERVICES_LIST.map(s=>`<option${bk.service===s?' selected':''}>${s}</option>`).join('')}
      </select>
    </div>
    <p style="font-size:.7rem;font-weight:700;letter-spacing:.12em;color:var(--txt-lt);text-transform:uppercase;margin:.5rem 0 .3rem;">📅 ${formatDate(bk.date)}</p>
    ${slotRow('MAÑANA', MORNING)}
    ${slotRow('TARDE', AFTERNOON)}
    ${slotRow('NOCHE', EVENING)}
  `;
}

function bindSvc() {
  document.getElementById('calService')?.addEventListener('change', e => { bk.service = e.target.value; });
  $$('.time-slot:not(.taken)').forEach(s => {
    s.addEventListener('click', () => {
      $$('.time-slot').forEach(x => x.classList.remove('selected'));
      s.classList.add('selected'); bk.time = s.dataset.time;
    });
  });
}

/* Step 3 — contact */
function dataHTML() {
  const inp = (id, type, label, placeholder, val='') =>
    `<div class="form-group" style="margin-bottom:1rem;">
      <label style="font-size:.67rem;font-weight:700;letter-spacing:.1em;color:var(--txt-md);display:block;margin-bottom:.4rem;">${label}</label>
      <input id="${id}" type="${type}" placeholder="${placeholder}" value="${val}"
        style="width:100%;padding:.82rem 1rem;border:1.5px solid var(--beige-mid);border-radius:4px;font-size:.87rem;outline:none;">
    </div>`;
  return `
    <p class="cal-section-title" style="margin-top:0;">RESUMEN</p>
    <div class="booking-summary" style="margin-bottom:1.4rem;">
      <div class="summary-row"><strong>Fecha</strong><span>${formatDate(bk.date)}</span></div>
      <div class="summary-row"><strong>Hora</strong><span>${bk.time}</span></div>
      <div class="summary-row"><strong>Servicio</strong><span>${bk.service}</span></div>
    </div>
    <p class="cal-section-title">TUS DATOS</p>
    ${inp('calName','text','NOMBRE COMPLETO *','Tu nombre completo', bk.name)}
    ${inp('calEmail','email','CORREO ELECTRÓNICO *','correo@ejemplo.com', bk.email)}
    ${inp('calPhone','tel','TELÉFONO','(305) 000-0000', bk.phone)}
  `;
}

/* Step 4 — confirmation */
function confirmHTML() {
  return `
    <div class="booking-confirm">
      <div class="confirm-icon" style="color:var(--gold);">✦</div>
      <h3>¡Cita Confirmada!</h3>
      <p>Hemos registrado tu reserva exitosamente.</p>
      <p style="font-size:.76rem;color:var(--txt-lt);">Recibirás un correo en <strong>${bk.email}</strong></p>
      <div class="booking-summary">
        <div class="summary-row"><strong>Nombre</strong><span>${bk.name}</span></div>
        <div class="summary-row"><strong>Servicio</strong><span>${bk.service}</span></div>
        <div class="summary-row"><strong>Fecha</strong><span>${formatDate(bk.date)}</span></div>
        <div class="summary-row"><strong>Hora</strong><span>${bk.time}</span></div>
        <div class="summary-row"><strong>Ubicación</strong><span>1234 Brickell Ave, Miami FL</span></div>
      </div>
      <p style="font-size:.76rem;color:var(--txt-md);">Para cancelar: <strong>info@alma.miami</strong> · (305) 123-4567</p>
      <button class="btn-primary" style="margin-top:1.4rem;" onclick="document.getElementById('calendarModal').classList.remove('open');">CERRAR</button>
    </div>
  `;
}
