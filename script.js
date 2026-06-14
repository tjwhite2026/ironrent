/* ═══════════════════════════════════════════════════════
   IRONRENT — script.js
   ═══════════════════════════════════════════════════════ */

'use strict';

/* ── Product Data ─────────────────────────────────────── */
const PRODUCTS = [
  { id: 1,  name: 'Rotary Hammer Drill',       cat: 'Power Tools',      icon: '🔨', desc: 'SDS-Plus 1-1/8″ — drills concrete, brick & masonry with ease.',      price: 45,  badge: 'available' },
  { id: 2,  name: 'Air Compressor 60gal',      cat: 'Air Tools',        icon: '💨', desc: '6.5HP twin-cylinder, 135 PSI. Powers framing guns & spray gear.',    price: 65,  badge: 'available' },
  { id: 3,  name: 'Concrete Mixer 6cf',        cat: 'Concrete',         icon: '🌀', desc: 'Electric drum mixer for slabs, footings, and repair mortar.',        price: 75,  badge: 'available' },
  { id: 4,  name: 'Generator 7,000W',          cat: 'Generators',       icon: '⚡', desc: 'Gas-powered 7kW continuous. Handles tools, lights & site power.',    price: 89,  badge: 'limited'   },
  { id: 5,  name: 'Plate Compactor',           cat: 'Earthmoving',      icon: '🏗️', desc: '3,500 lbs forward-plate force. Compacts soil, gravel & asphalt.',   price: 95,  badge: 'available' },
  { id: 6,  name: 'Pressure Washer 4200PSI',   cat: 'Cleaning',         icon: '💦', desc: 'Gas-powered cold-water unit for concrete, decks & wash-down.',       price: 72,  badge: 'available' },
  { id: 7,  name: 'Scissor Lift 19ft',         cat: 'Lifting & Access', icon: '🔝', desc: 'Electric indoor scissor lift, 800 lb capacity. Fits doorways.',      price: 220, badge: 'available' },
  { id: 8,  name: 'Demolition Breaker',        cat: 'Power Tools',      icon: '⚒️', desc: '70 lb electric breaker, hex shank. Busts concrete & asphalt fast.', price: 55,  badge: 'available' },
  { id: 9,  name: 'Skid Steer Loader',         cat: 'Earthmoving',      icon: '🚜', desc: '60hp diesel skid steer, 1,750 lb rated. Multiple attachments.',      price: 395, badge: 'limited'   },
  { id: 10, name: 'Walk-Behind Trencher',      cat: 'Earthmoving',      icon: '⛏️', desc: 'Cuts 4″×36″ trenches for utilities, irrigation & drainage.',         price: 185, badge: 'available' },
  { id: 11, name: 'Scaffold Set 5-Frame',      cat: 'Lifting & Access', icon: '🏛️', desc: 'Steel rolling scaffold, 5-frame, 6ft wide × 20ft tall. w/ outriggers.', price: 110, badge: 'available' },
  { id: 12, name: 'Floor Sander Drum',         cat: 'Flooring',         icon: '🪵', desc: 'Drum sander for refinishing hardwood floors. Starter kit included.', price: 85,  badge: 'available' },
];

/* Booked & limited dates per product id */
const BOOKED_DATES = {
  1: ['2026-06-16','2026-06-17','2026-06-18'],
  4: ['2026-06-14','2026-06-15'],
  9: ['2026-06-15','2026-06-16','2026-06-17','2026-06-18','2026-06-19'],
};
const LIMITED_DATES = {
  7:  ['2026-06-20','2026-06-21'],
  11: ['2026-06-22','2026-06-23'],
};

const MOCK_RENTALS = [
  { icon: '🔨', name: 'Rotary Hammer Drill',  dates: 'Jun 10 – Jun 13, 2026', status: 'completed', price: '$135' },
  { icon: '⚡', name: 'Generator 7,000W',      dates: 'Jun 18 – Jun 22, 2026', status: 'upcoming',  price: '$356' },
  { icon: '🏗️', name: 'Plate Compactor',       dates: 'Jun 14 – Jun 16, 2026', status: 'active',    price: '$190' },
];

/* ── State ────────────────────────────────────────────── */
let cart          = [];
let currentUser   = null;
let activeCat     = 'All';
let selectedProd  = null;
let promoApplied  = false;
let calYear       = 2026;
let calMonth      = 5; // June (0-indexed)
let calStartDate  = null;

/* ── Utility ──────────────────────────────────────────── */
function today() {
  return new Date().toISOString().split('T')[0];
}
function addDays(dateStr, n) {
  const d = new Date(dateStr);
  d.setDate(d.getDate() + n);
  return d.toISOString().split('T')[0];
}
function daysBetween(start, end) {
  return Math.max(1, Math.round((new Date(end) - new Date(start)) / 86400000));
}
function fmt(dateStr) {
  return new Date(dateStr + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

/* ── Toast ────────────────────────────────────────────── */
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.remove('show'), 3200);
}

/* ── Page Navigation ──────────────────────────────────── */
function showPage(pg) {
  if (pg === 'account' && !currentUser) { showPage('auth'); return; }

  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  const el = document.getElementById('page-' + pg);
  if (el) el.classList.add('active');

  document.querySelectorAll('.nav-links a').forEach(a => a.classList.remove('al'));
  const nl = document.getElementById('nl-' + pg);
  if (nl) nl.classList.add('al');

  // Close mobile nav
  document.getElementById('navLinks').classList.remove('open');

  window.scrollTo({ top: 0, behavior: 'smooth' });

  if (pg === 'account') renderAccTab('rentals');
  if (pg === 'checkout') setTimeout(buildOrderSummary, 50);
  if (pg === 'emails') initEmailTabs();
}

function scrollToHow() {
  showPage('home');
  setTimeout(() => {
    document.getElementById('how-section').scrollIntoView({ behavior: 'smooth' });
  }, 120);
}

function closeModal(id) {
  document.getElementById(id).classList.remove('open');
}

/* ── Mobile Nav ───────────────────────────────────────── */
function toggleMobileNav() {
  const links = document.getElementById('navLinks');
  const btn   = document.getElementById('navHamburger');
  const open  = links.classList.toggle('open');
  btn.setAttribute('aria-expanded', open);
}

/* ── Category Initialization ──────────────────────────── */
function initCategories() {
  const cats = ['All', ...new Set(PRODUCTS.map(p => p.cat))];
  const container = document.getElementById('catPills');
  container.innerHTML = '';
  cats.forEach(cat => {
    const btn = document.createElement('button');
    btn.className = 'cat-pill' + (cat === 'All' ? ' active' : '');
    btn.textContent = cat;
    btn.setAttribute('aria-pressed', cat === 'All');
    btn.onclick = () => {
      activeCat = cat;
      document.querySelectorAll('.cat-pill').forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-pressed', 'true');
      filterProds();
    };
    container.appendChild(btn);
  });
}

/* ── Product Filtering & Rendering ───────────────────── */
function filterProds() {
  const search = (document.getElementById('searchInput').value || '').toLowerCase();
  const price  = document.getElementById('priceFilter').value;
  const sort   = document.getElementById('sortFilter').value;

  let list = PRODUCTS.filter(p => {
    const matchCat  = activeCat === 'All' || p.cat === activeCat;
    const matchText = p.name.toLowerCase().includes(search) ||
                      p.desc.toLowerCase().includes(search) ||
                      p.cat.toLowerCase().includes(search);
    let matchPrice  = true;
    if (price === 'low')  matchPrice = p.price < 75;
    if (price === 'mid')  matchPrice = p.price >= 75 && p.price <= 200;
    if (price === 'high') matchPrice = p.price > 200;
    return matchCat && matchText && matchPrice;
  });

  if (sort === 'asc')  list.sort((a, b) => a.price - b.price);
  if (sort === 'desc') list.sort((a, b) => b.price - a.price);
  if (sort === 'name') list.sort((a, b) => a.name.localeCompare(b.name));

  renderProducts(list);
}

function renderProducts(list) {
  const grid  = document.getElementById('prodGrid');
  const count = document.getElementById('prodCount');
  count.textContent = list.length + ' items';

  if (!list.length) {
    grid.innerHTML = '<p style="color:var(--muted); padding:1.5rem 0; grid-column:1/-1;">No equipment matches your search. Try different keywords or filters.</p>';
    return;
  }

  grid.innerHTML = list.map(p => `
    <div class="prod-card" role="listitem" onclick="openRentalModal(${p.id})" tabindex="0"
         onkeydown="if(event.key==='Enter')openRentalModal(${p.id})"
         aria-label="Rent ${p.name} — $${p.price}/day">
      <div class="prod-card-img">
        <span class="prod-badge ${p.badge}">${p.badge === 'available' ? 'Available' : 'Limited'}</span>
        <span aria-hidden="true">${p.icon}</span>
      </div>
      <div class="prod-card-body">
        <div class="prod-cat">${p.cat}</div>
        <div class="prod-name">${p.name}</div>
        <p class="prod-desc">${p.desc}</p>
        <div class="prod-price-row">
          <div class="prod-price">$${p.price}<span>/day</span></div>
          <button class="btn-rent"
            onclick="event.stopPropagation(); openRentalModal(${p.id})"
            aria-label="Rent ${p.name}">Rent Now</button>
        </div>
      </div>
    </div>
  `).join('');
}

/* ── Rental Modal ─────────────────────────────────────── */
function openRentalModal(id) {
  selectedProd = PRODUCTS.find(p => p.id === id);
  calYear  = 2026;
  calMonth = 5;
  calStartDate = null;

  const start = today();
  const end   = addDays(start, 1);

  document.getElementById('rmc').innerHTML = `
    <h3>Rent This Equipment</h3>
    <div class="tool-detail-row">
      <div class="tdr-icon">${selectedProd.icon}</div>
      <div class="tdr-meta">
        <strong>${selectedProd.name}</strong>
        <span>${selectedProd.cat}</span>
        <span class="tdr-price">$${selectedProd.price}/day</span>
      </div>
    </div>

    <div class="cal-label">Availability Calendar</div>
    <div id="calendarWidget"></div>

    <div class="date-row" style="margin-top:0.8rem;">
      <div class="fg">
        <label for="sDate">Start Date</label>
        <input type="date" id="sDate" value="${start}" min="${start}" onchange="calcRentalTotal()" />
      </div>
      <div class="fg">
        <label for="eDate">End Date</label>
        <input type="date" id="eDate" value="${end}" min="${end}" onchange="calcRentalTotal()" />
      </div>
    </div>

    <div class="fg">
      <label for="dAddr">Delivery Address</label>
      <input type="text" id="dAddr" placeholder="123 Main St, Columbus OH" />
    </div>
    <div class="fg">
      <label for="dNotes">Site Instructions (optional)</label>
      <input type="text" id="dNotes" placeholder="Gate code, access notes..." />
    </div>

    <div class="rental-summary">
      <span class="days-label" id="daysLbl">1 day × $${selectedProd.price}</span>
      <span class="rental-total" id="rTotal">$${selectedProd.price}</span>
    </div>
    <div class="rental-notes">✅ Damage protection included &nbsp; 🚚 Delivery available &nbsp; 🏷️ 30% off for 7+ days</div>

    <div class="modal-actions">
      <button class="btn-modal-cancel" onclick="closeRM()">Cancel</button>
      <button class="btn-modal-add" onclick="addToCart()">Add to Cart</button>
    </div>
  `;

  renderCalendar();
  document.getElementById('rentalOverlay').classList.add('open');
}

function closeRM() {
  document.getElementById('rentalOverlay').classList.remove('open');
}

/* ── Availability Calendar ────────────────────────────── */
const MONTH_NAMES = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const DAY_LABELS  = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

function renderCalendar() {
  const el = document.getElementById('calendarWidget');
  if (!el || !selectedProd) return;

  const firstDay    = new Date(calYear, calMonth, 1).getDay();
  const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
  const booked  = BOOKED_DATES[selectedProd.id]  || [];
  const limited = LIMITED_DATES[selectedProd.id] || [];

  const dayHeaders = DAY_LABELS.map(d => `<div class="cal-day-lbl">${d}</div>`).join('');
  let cells = '';

  for (let i = 0; i < firstDay; i++) cells += '<div class="cal-day empty" aria-hidden="true"></div>';

  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${calYear}-${String(calMonth + 1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
    let cls = 'available';
    let ariaLabel = `${d} ${MONTH_NAMES[calMonth]} — Available`;
    if (booked.includes(dateStr))  { cls = 'booked';  ariaLabel = `${d} ${MONTH_NAMES[calMonth]} — Unavailable`; }
    if (limited.includes(dateStr)) { cls = 'limited'; ariaLabel = `${d} ${MONTH_NAMES[calMonth]} — Limited availability`; }
    const clickable = cls !== 'booked' ? `onclick="selectCalDay('${dateStr}','${cls}')"` : '';
    cells += `<div class="cal-day ${cls}" ${clickable} aria-label="${ariaLabel}" role="button" tabindex="${cls==='booked'?'-1':'0'}">${d}</div>`;
  }

  el.innerHTML = `
    <div class="cal-nav">
      <button onclick="changeMonth(-1)" aria-label="Previous month">◀</button>
      <span class="cal-month">${MONTH_NAMES[calMonth]} ${calYear}</span>
      <button onclick="changeMonth(1)" aria-label="Next month">▶</button>
    </div>
    <div class="cal-day-labels">${dayHeaders}</div>
    <div class="cal-grid">${cells}</div>
    <div class="cal-legend">
      <div class="leg-item"><div class="leg-dot" style="background:#D1FAE5"></div> Available</div>
      <div class="leg-item"><div class="leg-dot" style="background:#FEF3C7"></div> Limited</div>
      <div class="leg-item"><div class="leg-dot" style="background:#FEE2E2"></div> Booked</div>
    </div>
  `;
}

function changeMonth(dir) {
  calMonth += dir;
  if (calMonth > 11) { calMonth = 0; calYear++; }
  if (calMonth < 0)  { calMonth = 11; calYear--; }
  renderCalendar();
}

function selectCalDay(dateStr, cls) {
  if (cls === 'booked') { showToast('This date is unavailable. Please choose another.'); return; }

  const sDate = document.getElementById('sDate');
  const eDate = document.getElementById('eDate');
  if (!sDate || !eDate) return;

  if (!calStartDate) {
    calStartDate = dateStr;
    sDate.value  = dateStr;
    // Highlight selected
    document.querySelectorAll('.cal-day.selected').forEach(c => c.classList.remove('selected'));
    event.target.classList.add('selected');
  } else {
    if (dateStr <= calStartDate) {
      calStartDate = dateStr;
      sDate.value  = dateStr;
      document.querySelectorAll('.cal-day.selected').forEach(c => c.classList.remove('selected'));
      event.target.classList.add('selected');
    } else {
      eDate.value = dateStr;
      calStartDate = null;
      calcRentalTotal();
    }
  }
}

function calcRentalTotal() {
  if (!selectedProd) return;
  const sEl = document.getElementById('sDate');
  const eEl = document.getElementById('eDate');
  const daysLbl = document.getElementById('daysLbl');
  const rTotal  = document.getElementById('rTotal');
  if (!sEl || !eEl || !daysLbl || !rTotal) return;

  const days    = daysBetween(sEl.value, eEl.value);
  const discount = days >= 7;
  const raw      = days * selectedProd.price;
  const total    = discount ? Math.round(raw * 0.7) : raw;

  daysLbl.textContent = `${days} day${days > 1 ? 's' : ''} × $${selectedProd.price}${discount ? ' — 30% weekly discount!' : ''}`;
  rTotal.textContent  = `$${total}`;
}

/* ── Cart ─────────────────────────────────────────────── */
function addToCart() {
  if (!selectedProd) return;
  const sDate = document.getElementById('sDate');
  const eDate = document.getElementById('eDate');
  const addr  = document.getElementById('dAddr');
  if (!sDate || !eDate) return;

  const days     = daysBetween(sDate.value, eDate.value);
  const discount = days >= 7;
  const total    = discount ? Math.round(days * selectedProd.price * 0.7) : days * selectedProd.price;

  cart.push({
    ...selectedProd,
    sd: sDate.value,
    ed: eDate.value,
    addr: addr ? addr.value : '',
    days,
    discount,
    total,
    cid: Date.now(),
  });

  updateBadge();
  closeRM();
  showToast(`${selectedProd.name} added to cart!`);
}

function removeFromCart(cid) {
  cart = cart.filter(i => i.cid !== cid);
  updateBadge();
  renderCart();
}

function updateBadge() {
  document.getElementById('cartBadge').textContent = cart.length;
}

function toggleCart() {
  const overlay = document.getElementById('cartOverlay');
  const isOpen  = overlay.classList.toggle('open');
  if (isOpen) renderCart();
}

function renderCart() {
  const itemsEl  = document.getElementById('cartItems');
  const footerEl = document.getElementById('cartFooter');

  if (!cart.length) {
    itemsEl.innerHTML  = '<div class="empty-cart">🛒<br><br>Your cart is empty.<br>Add some equipment to get started!</div>';
    footerEl.innerHTML = '';
    return;
  }

  itemsEl.innerHTML = cart.map(item => `
    <div class="cart-item">
      <div class="ci-icon">${item.icon}</div>
      <div class="ci-info">
        <strong>${item.name}</strong>
        <div class="ci-dates">${fmt(item.sd)} → ${fmt(item.ed)} (${item.days} day${item.days > 1 ? 's' : ''})</div>
        <div class="ci-price">
          $${item.total}
          ${item.discount ? '<span class="ci-discount"> 30% off</span>' : ''}
        </div>
      </div>
      <button class="remove-item-btn" onclick="removeFromCart(${item.cid})" aria-label="Remove ${item.name}">×</button>
    </div>
  `).join('');

  const grand = cart.reduce((s, i) => s + i.total, 0);
  footerEl.innerHTML = `
    <div class="cart-total-row"><span>Total</span><span>$${grand}</span></div>
    <button class="btn-checkout-cart" onclick="goCheckout()">Proceed to Checkout →</button>
    <p class="cart-secure-note">🔒 Secure checkout via Stripe</p>
  `;
}

function goCheckout() {
  if (!currentUser) {
    toggleCart();
    showToast('Please sign in to checkout');
    setTimeout(() => showPage('auth'), 500);
    return;
  }
  toggleCart();
  showPage('checkout');
  // Prefill name/email from user
  if (currentUser) {
    const parts = currentUser.name.split(' ');
    const fn = document.getElementById('ckFirst');
    const ln = document.getElementById('ckLast');
    const em = document.getElementById('ckEmail');
    if (fn) fn.value = parts[0] || '';
    if (ln) ln.value = parts[1] || '';
    if (em) em.value = currentUser.email || '';
  }
}

/* ── Checkout ─────────────────────────────────────────── */
function buildOrderSummary() {
  const linesEl  = document.getElementById('orderLines');
  const totalEl  = document.getElementById('orderTotal');
  const dpCheck  = document.getElementById('dpCheck');
  if (!linesEl || !totalEl) return;

  const dp         = dpCheck ? dpCheck.checked : false;
  const totalDays  = cart.reduce((s, i) => s + i.days, 0);
  const dpCost     = dp ? totalDays * 12 : 0;
  const subtotal   = cart.reduce((s, i) => s + i.total, 0);
  const delivery   = subtotal >= 200 ? 0 : 35;
  const discount   = promoApplied ? Math.round(subtotal * 0.1) : 0;
  const grand      = subtotal + dpCost + delivery - discount;

  let lines = cart.map(i => `
    <div class="order-line">
      <span>${i.icon} ${i.name} (${i.days}d)</span>
      <span>$${i.total}</span>
    </div>
  `).join('');

  lines += delivery > 0
    ? `<div class="order-line"><span>Delivery &amp; Pickup</span><span>$${delivery}</span></div>`
    : `<div class="order-line"><span>Delivery &amp; Pickup</span><span class="order-line-green">Free</span></div>`;

  if (dp) {
    lines += `<div class="order-line"><span>Damage Protection (${totalDays}d × $12)</span><span>$${dpCost}</span></div>`;
  }
  if (promoApplied) {
    lines += `<div class="order-line order-line-green"><span>Promo IRON10 (10% off)</span><span>−$${discount}</span></div>`;
  }

  linesEl.innerHTML = lines;
  totalEl.textContent = `$${grand}`;
}

function applyPromo() {
  const code = (document.getElementById('promoCode').value || '').trim().toUpperCase();
  const msg  = document.getElementById('promoMsg');
  if (!msg) return;
  if (code === 'IRON10') {
    promoApplied = true;
    msg.innerHTML = '<div class="promo-success">✅ Promo IRON10 applied — 10% off your order</div>';
    buildOrderSummary();
  } else {
    msg.innerHTML = '<div class="promo-error">Invalid promo code. Try IRON10 for 10% off.</div>';
  }
}

/* Card formatting helpers */
function fmtCard(el) {
  let v = el.value.replace(/\D/g, '').substring(0, 16);
  el.value = v.replace(/(.{4})/g, '$1 ').trim();
  const brand = document.getElementById('cardBrand');
  if (!brand) return;
  if (v.startsWith('4'))      brand.textContent = '💳 Visa';
  else if (v.startsWith('5')) brand.textContent = '💳 MC';
  else if (v.startsWith('3')) brand.textContent = '💳 Amex';
  else                        brand.textContent = '';
}

function fmtExp(el) {
  let v = el.value.replace(/\D/g, '');
  if (v.length >= 2) v = v.substring(0, 2) + ' / ' + v.substring(2, 4);
  el.value = v;
}

function doCheckout() {
  const ckFirst = document.getElementById('ckFirst');
  const ckEmail = document.getElementById('ckEmail');
  const cardNum = document.getElementById('cardNum');
  const cardExp = document.getElementById('cardExp');
  const cardCvv = document.getElementById('cardCvv');

  if (!ckFirst.value || !ckEmail.value || !cardNum.value || !cardExp.value || !cardCvv.value) {
    showToast('Please fill in all required fields');
    return;
  }
  if (!cart.length) {
    showToast('Your cart is empty');
    return;
  }

  const dp         = document.getElementById('dpCheck').checked;
  const totalDays  = cart.reduce((s, i) => s + i.days, 0);
  const dpCost     = dp ? totalDays * 12 : 0;
  const subtotal   = cart.reduce((s, i) => s + i.total, 0);
  const delivery   = subtotal >= 200 ? 0 : 35;
  const discount   = promoApplied ? Math.round(subtotal * 0.1) : 0;
  const grand      = subtotal + dpCost + delivery - discount;

  // Populate success page
  const emailEl = document.getElementById('successEmail');
  if (emailEl) emailEl.textContent = ckEmail.value;

  const itemsEl = document.getElementById('successItems');
  if (itemsEl) {
    itemsEl.innerHTML = cart.map(i => `
      <div class="success-item-row">
        <span>${i.icon} ${i.name} (${i.days}d)</span>
        <span>$${i.total}</span>
      </div>
    `).join('');
  }

  const totalEl = document.getElementById('successTotal');
  if (totalEl) totalEl.textContent = `$${grand}`;

  const firstDate = cart.length ? new Date(cart[0].sd + 'T12:00:00') : new Date();
  firstDate.setDate(firstDate.getDate() + 1);
  const delivEl = document.getElementById('successDelivery');
  if (delivEl) {
    delivEl.textContent = firstDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  }

  showPage('success');
  showToast('Payment successful! Confirmation email sent.');
  promoApplied = false;
}

/* ── Auth ─────────────────────────────────────────────── */
function switchAuthTab(tab) {
  document.getElementById('signinForm').style.display = tab === 'signin' ? 'block' : 'none';
  document.getElementById('signupForm').style.display = tab === 'signup' ? 'block' : 'none';
  document.getElementById('tabSI').classList.toggle('active', tab === 'signin');
  document.getElementById('tabSU').classList.toggle('active', tab === 'signup');
  document.getElementById('tabSI').setAttribute('aria-selected', tab === 'signin');
  document.getElementById('tabSU').setAttribute('aria-selected', tab === 'signup');
  document.getElementById('authTitle').textContent = tab === 'signin' ? 'Welcome back' : 'Create your account';
  document.getElementById('authSub').textContent   = tab === 'signin'
    ? 'Sign in to manage rentals and track your equipment.'
    : 'Join IronRent to start renting professional equipment.';
}

function doSignIn() {
  const email = (document.getElementById('loginEmail').value || '').trim();
  const pass  = (document.getElementById('loginPass').value  || '').trim();
  if (!email || !pass) { showToast('Please fill in all fields'); return; }
  currentUser = { name: 'Jane Doe', email, initials: 'JD', company: '' };
  afterLogin();
}

function doGuestSignIn() {
  currentUser = { name: 'Guest User', email: 'guest@ironrent.com', initials: 'GU', company: '' };
  afterLogin();
}

function doSignUp() {
  const first   = (document.getElementById('regFirst').value   || '').trim();
  const last    = (document.getElementById('regLast').value    || '').trim();
  const email   = (document.getElementById('regEmail').value   || '').trim();
  const company = (document.getElementById('regCompany').value || '').trim();
  if (!first || !last || !email) { showToast('Please fill in all required fields'); return; }
  currentUser = {
    name: `${first} ${last}`,
    email,
    initials: (first[0] + (last[0] || '')).toUpperCase(),
    company,
  };
  afterLogin();
}

function afterLogin() {
  document.getElementById('navUserArea').innerHTML = `
    <div class="nav-user" onclick="showPage('account')" role="button" tabindex="0"
         aria-label="Account for ${currentUser.name}">
      <div class="nav-avatar">${currentUser.initials}</div>
      <span>${currentUser.name.split(' ')[0]}</span>
    </div>
  `;
  showToast(`Welcome, ${currentUser.name.split(' ')[0]}!`);
  showPage('home');
}

function doSignOut() {
  currentUser = null;
  document.getElementById('navUserArea').innerHTML = `
    <button class="nav-btn" onclick="showPage('auth')">Sign In</button>
  `;
  showToast('Signed out successfully');
  showPage('home');
}

/* ── Account Tabs ─────────────────────────────────────── */
function showAccTab(tab) {
  document.querySelectorAll('.acc-menu a').forEach(a => a.classList.remove('active'));
  const el = document.getElementById('at-' + tab);
  if (el) el.classList.add('active');
  renderAccTab(tab);
}

function renderAccTab(tab) {
  if (!currentUser) return;
  document.getElementById('accAvatar').textContent = currentUser.initials;
  document.getElementById('accName').textContent   = currentUser.name;
  document.getElementById('accEmail').textContent  = currentUser.email;

  const c = document.getElementById('accTabContent');

  if (tab === 'rentals') {
    c.innerHTML = `
      <div class="acc-content-title">My Rentals</div>
      <div class="stats-row">
        <div class="stat-card"><div class="sc-num">3</div><div class="sc-label">Total Rentals</div></div>
        <div class="stat-card"><div class="sc-num">$681</div><div class="sc-label">Total Spent</div></div>
        <div class="stat-card"><div class="sc-num">1</div><div class="sc-label">Active Now</div></div>
      </div>
      ${MOCK_RENTALS.map(r => `
        <div class="rental-row">
          <div class="rr-icon">${r.icon}</div>
          <div class="rr-info">
            <strong>${r.name}</strong>
            <div class="rr-dates">${r.dates}</div>
          </div>
          <span class="rr-status ${r.status}">${r.status.charAt(0).toUpperCase() + r.status.slice(1)}</span>
          <div class="rr-price">${r.price}</div>
        </div>
      `).join('')}
    `;

  } else if (tab === 'profile') {
    const [first, last] = currentUser.name.split(' ');
    c.innerHTML = `
      <div class="acc-content-title">Profile Information</div>
      <div class="two-col">
        <div class="fg"><label>First Name</label><input type="text" value="${first || ''}" /></div>
        <div class="fg"><label>Last Name</label><input type="text" value="${last || ''}" /></div>
        <div class="fg"><label>Email</label><input type="email" value="${currentUser.email}" /></div>
        <div class="fg"><label>Phone</label><input type="tel" placeholder="(614) 555-0100" /></div>
      </div>
      <div class="fg"><label>Company / Organization</label><input type="text" value="${currentUser.company || ''}" placeholder="ABC Construction LLC" /></div>
      <div class="fg"><label>New Password</label><input type="password" placeholder="Leave blank to keep current password" /></div>
      <button class="btn-save" onclick="showToast('Profile saved successfully!')">Save Changes</button>
    `;

  } else if (tab === 'addresses') {
    c.innerHTML = `
      <div class="acc-content-title">Saved Addresses</div>
      <div style="border:1.5px dashed #CBD5E0; border-radius:var(--radius-lg); padding:1.1rem; text-align:center; color:var(--muted); font-size:0.84rem; margin-bottom:1rem;">
        No saved addresses yet.
      </div>
      <div class="fg"><label>Nickname (e.g. "Main Job Site")</label><input type="text" placeholder="Job Site #1" /></div>
      <div class="fg"><label>Street Address</label><input type="text" placeholder="123 Main St" /></div>
      <div class="two-col">
        <div class="fg"><label>City</label><input type="text" placeholder="Columbus" /></div>
        <div class="fg"><label>ZIP Code</label><input type="text" placeholder="43215" /></div>
      </div>
      <button class="btn-save" onclick="showToast('Address saved!')">Save Address</button>
    `;

  } else if (tab === 'payments') {
    c.innerHTML = `
      <div class="acc-content-title">Payment Methods</div>
      <div style="border:1.5px dashed #CBD5E0; border-radius:var(--radius-lg); padding:1.1rem; text-align:center; color:var(--muted); font-size:0.84rem; margin-bottom:1rem;">
        No payment methods saved yet.
      </div>
      <div class="fg">
        <label>Card Number</label>
        <div class="card-input-wrap">
          <input type="text" class="card-field" placeholder="•••• •••• •••• ••••" maxlength="19" oninput="fmtCard(this)" />
          <span class="card-brand-icon"></span>
        </div>
      </div>
      <div class="two-col">
        <div class="fg"><label>Expiration Date</label><input type="text" class="card-field" placeholder="MM / YY" maxlength="7" oninput="fmtExp(this)" /></div>
        <div class="fg"><label>CVV</label><input type="text" class="card-field" placeholder="•••" maxlength="4" /></div>
      </div>
      <div class="fg"><label>Name on Card</label><input type="text" class="card-field" placeholder="Jane Smith" /></div>
      <button class="btn-save" onclick="showToast('Card saved securely!')">Save Card</button>
    `;
  }
}

/* ── Quote Page ───────────────────────────────────────── */
function submitQuote() {
  const first = (document.getElementById('qFirst').value || '').trim();
  const last  = (document.getElementById('qLast').value  || '').trim();
  const email = (document.getElementById('qEmail').value || '').trim();
  const equip = (document.getElementById('qEquip').value || '').trim();
  if (!first || !last || !email || !equip) {
    showToast('Please fill in all required fields');
    return;
  }
  // Clear form
  ['qFirst','qLast','qEmail','qPhone','qCompany','qSite','qEquip','qNotes'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  document.getElementById('qsOverlay').classList.add('open');
}

/* ── Email Templates ──────────────────────────────────── */
const EMAIL_TEMPLATES = {
  confirm: {
    subject: '✅ Booking Confirmed — IronRent Order #IR-2847',
    body: `
      <div class="em-header">
        <div class="em-logo">⚙ IRON<span>RENT</span></div>
        <div class="em-hero-txt">Your equipment rental is confirmed</div>
      </div>
      <div class="em-title">Booking Confirmed! 🎉</div>
      <div class="em-greeting">Hi Jane,<br><br>Great news — your rental order has been confirmed and is being prepared for delivery. Here's everything you need to know about your upcoming rental.</div>
      <div class="em-order-box">
        <div style="font-size:0.68rem;color:var(--muted);margin-bottom:3px;">ORDER NUMBER</div>
        <div class="em-order-num">#IR-2847</div>
        <div style="font-size:0.72rem;color:var(--muted);margin-top:4px;">Placed on June 14, 2026</div>
      </div>
      <div class="em-section">
        <div class="em-section-title">Items Rented</div>
        <div class="em-item-row"><span>🔨 Rotary Hammer Drill (3 days)</span><span>$135</span></div>
        <div class="em-item-row"><span>🏗️ Plate Compactor (2 days)</span><span>$190</span></div>
        <div class="em-item-row"><span>🚚 Delivery &amp; Pickup</span><span class="em-green">Free</span></div>
        <div class="em-item-row"><span>🛡️ Damage Protection (5 days)</span><span>$60</span></div>
        <div class="em-total-row"><span>Total Charged</span><span>$385</span></div>
      </div>
      <div class="em-section">
        <div class="em-section-title">Delivery &amp; Rental Details</div>
        <div class="em-info-grid">
          <div class="em-info-item"><span class="em-info-label">Delivery Date</span><span class="em-info-val">Mon, June 15, 2026</span></div>
          <div class="em-info-item"><span class="em-info-label">Return Date</span><span class="em-info-val">Thu, June 18, 2026</span></div>
          <div class="em-info-item"><span class="em-info-label">Delivery Address</span><span class="em-info-val">123 Build Ave, Columbus OH</span></div>
          <div class="em-info-item"><span class="em-info-label">Driver Contact</span><span class="em-info-val">Will text 30 min before</span></div>
        </div>
      </div>
      <div class="em-cta"><a class="em-cta-btn" href="#">Track My Order</a></div>
      <div class="em-footer">IronRent LLC · Columbus, OH · <a href="#">Unsubscribe</a> · <a href="#">Privacy Policy</a></div>
    `,
  },
  reminder: {
    subject: '🚚 Delivery Tomorrow — IronRent Order #IR-2847',
    body: `
      <div class="em-header">
        <div class="em-logo">⚙ IRON<span>RENT</span></div>
        <div class="em-hero-txt">Your equipment arrives tomorrow</div>
      </div>
      <div class="em-title">Your Equipment Arrives Tomorrow 🚚</div>
      <div class="em-greeting">Hi Jane,<br><br>Just a quick heads-up — your rental equipment from IronRent is scheduled for delivery <strong>tomorrow, Monday June 15</strong>. Here's what to expect.</div>
      <div class="em-order-box">
        <div style="font-size:0.68rem;color:var(--muted);margin-bottom:3px;">DELIVERY WINDOW</div>
        <div class="em-order-num">7:00 AM – 11:00 AM</div>
        <div style="font-size:0.72rem;color:var(--muted);margin-top:4px;">📍 123 Build Ave, Columbus OH 43215</div>
      </div>
      <div class="em-section">
        <div class="em-section-title">Items Being Delivered</div>
        <div class="em-item-row"><span>🔨 Rotary Hammer Drill</span><span class="em-green">Ready ✅</span></div>
        <div class="em-item-row"><span>🏗️ Plate Compactor</span><span class="em-green">Ready ✅</span></div>
      </div>
      <div class="em-section">
        <div class="em-section-title">Pre-Delivery Checklist</div>
        <div class="em-checklist">
          ✅ Ensure clear access to your delivery location<br>
          ✅ Have a site contact available 7AM–11AM<br>
          ✅ Confirm your gate code is active: <strong>1234#</strong><br>
          ✅ Review safety guidelines in the attached PDF
        </div>
      </div>
      <div class="em-warning">⚠️ Need to reschedule? Call us at (614) 555-0199 by 5PM today — no rescheduling fees.</div>
      <div class="em-cta"><a class="em-cta-btn" href="#">View Order Details</a></div>
      <div class="em-footer">IronRent LLC · Columbus, OH · <a href="#">Manage Preferences</a></div>
    `,
  },
  return: {
    subject: '📦 Return Pickup Tomorrow — IronRent Order #IR-2847',
    body: `
      <div class="em-header">
        <div class="em-logo">⚙ IRON<span>RENT</span></div>
        <div class="em-hero-txt">Return pickup is scheduled for tomorrow</div>
      </div>
      <div class="em-title">Return Pickup Tomorrow 📦</div>
      <div class="em-greeting">Hi Jane,<br><br>Your rental period ends tomorrow, <strong>Thursday June 18</strong>. Our team will arrive to collect the equipment. Please have it staged and ready.</div>
      <div class="em-order-box">
        <div style="font-size:0.68rem;color:var(--muted);margin-bottom:3px;">PICKUP WINDOW</div>
        <div class="em-order-num">8:00 AM – 12:00 PM</div>
        <div style="font-size:0.72rem;color:var(--muted);margin-top:4px;">📍 123 Build Ave, Columbus OH 43215</div>
      </div>
      <div class="em-section">
        <div class="em-section-title">Return Checklist</div>
        <div class="em-checklist">
          ⬜ Stage equipment near the access point<br>
          ⬜ Remove all attachments and accessories<br>
          ⬜ Note any damage or issues to report to our driver<br>
          ⬜ Ensure fuel levels are not below 25%<br>
          ⬜ Have site contact available during the pickup window
        </div>
      </div>
      <div class="em-section">
        <div class="em-section-title">Need More Time?</div>
        <div style="font-size:0.82rem;color:var(--charcoal);margin-bottom:0.75rem;">You can extend your rental up to 24 hours before pickup — no penalty fees apply.</div>
        <div class="em-cta"><a class="em-cta-btn" href="#">Extend My Rental</a></div>
      </div>
      <div class="em-footer">IronRent LLC · Columbus, OH · <a href="#">Help Center</a></div>
    `,
  },
  receipt: {
    subject: '🧾 Payment Receipt — IronRent Order #IR-2847 — $352.50',
    body: `
      <div class="em-header">
        <div class="em-logo">⚙ IRON<span>RENT</span></div>
        <div class="em-hero-txt">Payment receipt for your records</div>
      </div>
      <div class="em-title">Payment Receipt 🧾</div>
      <div class="em-greeting">Hi Jane,<br><br>Thank you for your rental with IronRent. Here is your official payment receipt. A PDF version is attached to this email for your records.</div>
      <div class="em-order-box" style="display:flex;justify-content:space-between;align-items:center;">
        <div>
          <div style="font-size:0.68rem;color:var(--muted);margin-bottom:3px;">RECEIPT NUMBER</div>
          <div class="em-order-num">#IR-2847</div>
        </div>
        <div style="text-align:right;">
          <div style="font-size:0.68rem;color:var(--muted);margin-bottom:3px;">PAYMENT DATE</div>
          <div style="font-family:var(--font-display);font-weight:700;font-size:1rem;color:var(--steel);">Jun 14, 2026</div>
        </div>
      </div>
      <div class="em-section">
        <div class="em-section-title">Payment Breakdown</div>
        <div class="em-item-row"><span>Rotary Hammer Drill (3 days × $45)</span><span>$135.00</span></div>
        <div class="em-item-row"><span>Plate Compactor (2 days × $95)</span><span>$190.00</span></div>
        <div class="em-item-row"><span>Damage Protection (5 days × $12)</span><span>$60.00</span></div>
        <div class="em-item-row"><span>Delivery &amp; Pickup</span><span class="em-green">$0.00</span></div>
        <div class="em-item-row em-green"><span>Promo Code IRON10 (10% off)</span><span>−$32.50</span></div>
        <div class="em-total-row"><span>Total Charged</span><span>$352.50</span></div>
      </div>
      <div class="em-section">
        <div class="em-section-title">Payment Method</div>
        <div class="em-info-grid">
          <div class="em-info-item"><span class="em-info-label">Card</span><span class="em-info-val">Visa ending ••••4242</span></div>
          <div class="em-info-item"><span class="em-info-label">Status</span><span class="em-info-val em-green">✅ Paid in Full</span></div>
        </div>
      </div>
      <div style="font-size:0.76rem;color:var(--muted);margin-bottom:1rem;">Questions? Contact billing at <a href="mailto:billing@ironrent.com" style="color:var(--steel);">billing@ironrent.com</a> or call (614) 555-0199.</div>
      <div class="em-footer">IronRent LLC · 123 Equipment Way, Columbus OH 43215 · Tax ID: 12-3456789 · <a href="#">Download PDF</a></div>
    `,
  },
};

function initEmailTabs() {
  const firstTab = document.querySelector('.etab');
  if (firstTab) showEmailTab('confirm', firstTab);
}

function showEmailTab(key, btn) {
  document.querySelectorAll('.etab').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  const tpl = EMAIL_TEMPLATES[key];
  if (!tpl) return;
  document.getElementById('emailContent').innerHTML = `
    <div style="font-size:0.72rem;color:var(--muted);margin-bottom:0.85rem;">
      <strong>Subject:</strong> ${tpl.subject}
    </div>
    ${tpl.body}
  `;
}

/* ── Keyboard accessibility: close modals on Escape ───── */
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    document.getElementById('rentalOverlay').classList.remove('open');
    document.getElementById('cartOverlay').classList.remove('open');
    document.getElementById('qsOverlay').classList.remove('open');
    document.getElementById('navLinks').classList.remove('open');
  }
});

/* ── Close overlays on backdrop click ─────────────────── */
document.getElementById('cartOverlay').addEventListener('click', function(e) {
  if (e.target === this) toggleCart();
});
document.getElementById('rentalOverlay').addEventListener('click', function(e) {
  if (e.target === this) closeRM();
});
document.getElementById('qsOverlay').addEventListener('click', function(e) {
  if (e.target === this) closeModal('qsOverlay');
});

/* ── Init ─────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  initCategories();
  filterProds();
  // Show correct nav link on load
  document.getElementById('nl-home').classList.add('al');
});
