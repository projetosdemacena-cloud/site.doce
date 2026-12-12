/* =====================================================
   RaynhaCakes - Script principal
   ===================================================== */

/* ---------- CONFIGURAÇÕES (EDITE AQUI) ---------- */
const CONFIG = {
  storeName: 'RaynhaCakes',
  whatsapp: '5581999999999',   // DDI + DDD + número, somente dígitos
  adminPassword: 'raynha123',  // TROQUE esta senha
  currency: 'BRL'
};

/* ---------- PRODUTOS PADRÃO ---------- */
const DEFAULT_PRODUCTS = [
  { id: 1,  name: 'Bolo de Chocolate',     category: 'Bolos',      price: 45.00, emoji: '🎂', image: '', description: 'Massa fofinha com recheio e cobertura cremosa de chocolate belga.', available: true },
  { id: 2,  name: 'Bolo de Morango',       category: 'Bolos',      price: 52.00, emoji: '🍓', image: '', description: 'Massa branca, creme de baunilha e morangos frescos selecionados.', available: true },
  { id: 3,  name: 'Bolo de Cenoura',       category: 'Bolos',      price: 38.00, emoji: '🥕', image: '', description: 'Clássico bolo de cenoura com cobertura crocante de brigadeiro.', available: true },
  { id: 4,  name: 'Brigadeiro Gourmet',    category: 'Brigadeiros', price: 3.50, emoji: '🍫', image: '', description: 'Unidade de brigadeiro com chocolate nobre e granulado belga.', available: true },
  { id: 5,  name: 'Beijinho de Coco',      category: 'Brigadeiros', price: 3.00, emoji: '🥥', image: '', description: 'Docinho cremoso de coco envolvido em coco ralado.', available: true },
  { id: 6,  name: 'Caixa com 12 Docinhos', category: 'Brigadeiros', price: 38.00, emoji: '🎁', image: '', description: 'Seleção sortida de brigadeiros e beijinhos em caixa especial.', available: true },
  { id: 7,  name: 'Cupcake de Baunilha',   category: 'Cupcakes',   price: 9.00,  emoji: '🧁', image: '', description: 'Cupcake macio com cobertura de buttercream rosé.', available: true },
  { id: 8,  name: 'Cupcake Red Velvet',    category: 'Cupcakes',   price: 10.00, emoji: '❤️', image: '', description: 'Massa red velvet com cobertura de cream cheese.', available: true },
  { id: 9,  name: 'Torta de Limão',        category: 'Tortas',     price: 8.50,  emoji: '🍋', image: '', description: 'Fatia de torta com base crocante e mousse de limão siciliano.', available: true },
  { id: 10, name: 'Cheesecake de Frutas Vermelhas', category: 'Tortas', price: 14.00, emoji: '🍰', image: '', description: 'Fatia de cheesecake com calda artesanal de frutas vermelhas.', available: true },
  { id: 11, name: 'Brownie com Nozes',     category: 'Tortas',     price: 11.00, emoji: '🍪', image: '', description: 'Brownie úmido de chocolate meio amargo com nozes.', available: true },
  { id: 12, name: 'Donut Recheado',        category: 'Cupcakes',   price: 8.00,  emoji: '🍩', image: '', description: 'Donut macio com recheio de doce de leite e cobertura de chocolate.', available: true }
];

/* ---------- CHAVES DO LOCALSTORAGE ---------- */
const STORAGE = {
  products: 'raynhacakes_products',
  cart: 'raynhacakes_cart'
};

/* ---------- ESTADO ---------- */
const state = {
  products: [],
  cart: [],            // [{ id, qty }]
  category: 'Todos',
  search: '',
  isAdmin: false
};

/* ---------- ATALHOS ---------- */
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);

const els = {
  grid: $('#productGrid'),
  empty: $('#emptyMessage'),
  filters: $('#categoryFilters'),
  search: $('#searchInput'),
  cartBtn: $('#cartBtn'),
  cartCount: $('#cartCount'),
  cartDrawer: $('#cartDrawer'),
  cartClose: $('#cartClose'),
  cartItems: $('#cartItems'),
  cartTotal: $('#cartTotal'),
  clearCart: $('#clearCart'),
  checkoutBtn: $('#checkoutBtn'),
  overlay: $('#overlay'),
  toast: $('#toast'),
  menuToggle: $('#menuToggle'),
  nav: $('#nav'),
  checkoutForm: $('#checkoutForm'),
  addressFields: $('#addressFields'),
  formError: $('#formError'),
  adminOpen: $('#adminOpen'),
  loginForm: $('#loginForm'),
  loginError: $('#loginError'),
  adminPanel: $('#adminPanel'),
  adminList: $('#adminList'),
  productForm: $('#productForm')
};

/* ---------- UTILITÁRIOS ---------- */
function formatPrice(value) {
  return Number(value).toLocaleString('pt-BR', { style: 'currency', currency: CONFIG.currency });
}

function escapeHTML(text) {
  const div = document.createElement('div');
  div.textContent = String(text ?? '');
  return div.innerHTML;
}

function safeURL(url) {
  try {
    const parsed = new URL(url);
    return ['http:', 'https:'].includes(parsed.protocol) ? parsed.href : '';
  } catch {
    return '';
  }
}

function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    showToast('Não foi possível salvar os dados neste navegador.');
  }
}

let toastTimer;
function showToast(message) {
  els.toast.textContent = message;
  els.toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => els.toast.classList.remove('show'), 2600);
}

function whatsappLink(text = '') {
  const base = `https://wa.me/${CONFIG.whatsapp}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

/* ---------- PRODUTOS ---------- */
function loadProducts() {
  const saved = loadJSON(STORAGE.products, null);
  state.products = Array.isArray(saved) && saved.length ? saved : structuredClone(DEFAULT_PRODUCTS);
}

function saveProducts() {
  saveJSON(STORAGE.products, state.products);
}

function getCategories() {
  const cats = [...new Set(state.products.map((p) => p.category))];
  return ['Todos', ...cats];
}

function renderFilters() {
  const categories = getCategories();
  if (!categories.includes(state.category)) state.category = 'Todos';

  els.filters.innerHTML = categories
    .map((cat) => `<button class="filter-btn ${cat === state.category ? 'active' : ''}" data-category="${escapeHTML(cat)}">${escapeHTML(cat)}</button>`)
    .join('');
}

function productImageHTML(product) {
  const url = product.image ? safeURL(product.image) : '';
  if (url) return `<img src="${escapeHTML(url)}" alt="${escapeHTML(product.name)}" loading="lazy">`;
  return escapeHTML(product.emoji || '🍬');
}

function renderProducts() {
  const term = state.search.trim().toLowerCase();

  const list = state.products.filter((p) => {
    const matchCategory = state.category === 'Todos' || p.category === state.category;
    const matchSearch = !term || p.name.toLowerCase().includes(term) || p.description.toLowerCase().includes(term);
    return matchCategory && matchSearch;
  });

  els.empty.hidden = list.length > 0;

  els.grid.innerHTML = list
    .map((p, index) => `
      <article class="card ${p.available ? '' : 'unavailable'}" style="animation-delay:${index * 0.05}s">
        <div class="card__img">
          ${productImageHTML(p)}
          <span class="card__cat">${escapeHTML(p.category)}</span>
        </div>
        <div class="card__body">
          <h3>${escapeHTML(p.name)}</h3>
          <p>${escapeHTML(p.description)}</p>
          <div class="card__foot">
            <span class="price">${formatPrice(p.price)}</span>
            <button class="add-btn" data-add="${p.id}" ${p.available ? '' : 'disabled'}>
              ${p.available ? '+ Adicionar' : 'Indisponível'}
            </button>
          </div>
        </div>
      </article>
    `)
    .join('');
}

/* ---------- CARRINHO ---------- */
function loadCart() {
  const saved = loadJSON(STORAGE.cart, []);
  state.cart = Array.isArray(saved) ? saved.filter((i) => i && i.id && i.qty > 0) : [];
}

function saveCart() {
  saveJSON(STORAGE.cart, state.cart);
}

function getProduct(id) {
  return state.products.find((p) => p.id === id);
}

function addToCart(id) {
  const product = getProduct(id);
  if (!product || !product.available) return;

  const item = state.cart.find((i) => i.id === id);
  if (item) item.qty += 1;
  else state.cart.push({ id, qty: 1 });

  saveCart();
  renderCart();
  showToast(`${product.name} adicionado ao carrinho 🛒`);

  els.cartCount.classList.remove('bump');
  void els.cartCount.offsetWidth; // reinicia a animação
  els.cartCount.classList.add('bump');
}

function changeQty(id, delta) {
  const item = state.cart.find((i) => i.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) state.cart = state.cart.filter((i) => i.id !== id);
  saveCart();
  renderCart();
}

function removeFromCart(id) {
  state.cart = state.cart.filter((i) => i.id !== id);
  saveCart();
  renderCart();
}

function clearCart() {
  state.cart = [];
  saveCart();
  renderCart();
}

function cartLines() {
  // Ignora itens cujo produto foi removido do cardápio
  return state.cart
    .map((item) => ({ product: getProduct(item.id), qty: item.qty }))
    .filter((line) => line.product);
}

function cartTotal() {
  return cartLines().reduce((sum, line) => sum + line.product.price * line.qty, 0);
}

function renderCart() {
  const lines = cartLines();
  const count = lines.reduce((sum, l) => sum + l.qty, 0);
  els.cartCount.textContent = count;
  els.cartTotal.textContent = formatPrice(cartTotal());
  els.checkoutBtn.disabled = lines.length === 0;
  els.checkoutBtn.style.opacity = lines.length === 0 ? '0.5' : '1';

  if (!lines.length) {
    els.cartItems.innerHTML = `
      <div class="cart-empty">
        <span>🧁</span>
        <p>Seu carrinho está vazio.<br>Que tal adicionar um docinho?</p>
      </div>`;
    return;
  }

  els.cartItems.innerHTML = lines
    .map(({ product, qty }) => `
      <div class="cart-item">
        <div class="cart-item__thumb">${productImageHTML(product)}</div>
        <div>
          <h4>${escapeHTML(product.name)}</h4>
          <small>${formatPrice(product.price)} cada</small>
          <div class="qty">
            <button data-dec="${product.id}" aria-label="Diminuir">−</button>
            <span>${qty}</span>
            <button data-inc="${product.id}" aria-label="Aumentar">+</button>
          </div>
        </div>
        <button class="cart-item__remove" data-remove="${product.id}" aria-label="Remover item">🗑️</button>
      </div>
    `)
    .join('');
}

function openCart() {
  els.cartDrawer.classList.add('open');
  els.overlay.classList.add('show');
  document.body.classList.add('no-scroll');
}

function closeCart() {
  els.cartDrawer.classList.remove('open');
  if (!document.querySelector('.modal.show')) {
    els.overlay.classList.remove('show');
    document.body.classList.remove('no-scroll');
  }
}

/* ---------- MODAIS ---------- */
function openModal(id) {
  closeCart();
  els.overlay.classList.remove('show');
  $('#' + id).classList.add('show');
  document.body.classList.add('no-scroll');
}

function closeModal(id) {
  $('#' + id).classList.remove('show');
  if (!document.querySelector('.modal.show')) document.body.classList.remove('no-scroll');
}

function closeAllModals() {
  $$('.modal.show').forEach((m) => m.classList.remove('show'));
  document.body.classList.remove('no-scroll');
}

/* ---------- CHECKOUT ---------- */
function toggleAddress() {
  const delivery = document.querySelector('input[name="delivery"]:checked').value;
  els.addressFields.style.display = delivery === 'Entrega' ? 'block' : 'none';
}

function maskPhone(value) {
  const digits = value.replace(/\D/g, '').slice(0, 11);
  if (digits.length <= 2) return digits;
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

function showFormError(message) {
  els.formError.textContent = message;
  els.formError.hidden = false;
}

function buildOrderMessage(data) {
  const lines = cartLines();
  const itemsText = lines
    .map(({ product, qty }) => `• ${qty}x ${product.name} — ${formatPrice(product.price * qty)}`)
    .join('\n');

  let text = `*Novo pedido — ${CONFIG.storeName}* 👑\n\n`;
  text += `*Cliente:* ${data.name}\n`;
  text += `*WhatsApp:* ${data.phone}\n`;
  text += `*Recebimento:* ${data.delivery}\n`;
  if (data.delivery === 'Entrega') {
    text += `*Endereço:* ${data.address}\n`;
    if (data.complement) text += `*Complemento:* ${data.complement}\n`;
  }
  text += `*Pagamento:* ${data.payment}\n\n`;
  text += `*Itens do pedido:*\n${itemsText}\n\n`;
  text += `*Total: ${formatPrice(cartTotal())}*`;
  if (data.notes) text += `\n\n*Observações:* ${data.notes}`;
  return text;
}

function handleCheckout(event) {
  event.preventDefault();
  els.formError.hidden = true;

  if (!cartLines().length) {
    showFormError('Seu carrinho está vazio.');
    return;
  }

  const data = {
    name: $('#cName').value.trim(),
    phone: $('#cPhone').value.trim(),
    delivery: document.querySelector('input[name="delivery"]:checked').value,
    address: $('#cAddress').value.trim(),
    complement: $('#cComplement').value.trim(),
    payment: $('#cPayment').value,
    notes: $('#cNotes').value.trim()
  };

  if (data.name.length < 3) return showFormError('Informe seu nome completo.');
  if (data.phone.replace(/\D/g, '').length < 10) return showFormError('Informe um WhatsApp válido com DDD.');
  if (data.delivery === 'Entrega' && data.address.length < 6) return showFormError('Informe o endereço para entrega.');

  const url = whatsappLink(buildOrderMessage(data));
  window.open(url, '_blank', 'noopener');

  clearCart();
  els.checkoutForm.reset();
  toggleAddress();
  closeModal('checkoutModal');
  showToast('Pedido enviado! Aguarde nosso retorno 💖');
}

/* ---------- ADMIN ---------- */
/* ATENÇÃO: esta área usa senha no próprio navegador e serve apenas como
   conveniência. Para segurança real, é necessário um servidor/back-end. */
function renderAdminList() {
  els.adminList.innerHTML = state.products
    .map((p) => `
      <div class="admin-item">
        <div>
          <strong>${escapeHTML(p.emoji || '🍬')} ${escapeHTML(p.name)}</strong><br>
          <small>${escapeHTML(p.category)} • ${formatPrice(p.price)} • ${p.available ? 'Disponível' : 'Indisponível'}</small>
        </div>
        <div>
          <button class="mini-btn" data-toggle="${p.id}">${p.available ? 'Pausar' : 'Ativar'}</button>
          <button class="mini-btn danger" data-delete="${p.id}">Excluir</button>
        </div>
      </div>
    `)
    .join('');
}

function refreshStore() {
  saveProducts();
  renderFilters();
  renderProducts();
  renderCart();
  renderAdminList();
}

function handleLogin(event) {
  event.preventDefault();
  const pass = $('#adminPass').value;

  if (pass === CONFIG.adminPassword) {
    state.isAdmin = true;
    els.loginForm.hidden = true;
    els.adminPanel.hidden = false;
    els.loginError.hidden = true;
    $('#adminPass').value = '';
    renderAdminList();
  } else {
    els.loginError.hidden = false;
  }
}

function handleLogout() {
  state.isAdmin = false;
  els.adminPanel.hidden = true;
  els.loginForm.hidden = false;
  closeModal('adminModal');
}

function handleAddProduct(event) {
  event.preventDefault();

  const name = $('#pName').value.trim();
  const category = $('#pCategory').value.trim();
  const price = parseFloat($('#pPrice').value);
  const description = $('#pDesc').value.trim();
  const emoji = $('#pEmoji').value.trim() || '🍬';
  const image = $('#pImage').value.trim();

  if (!name || !category || !description || Number.isNaN(price) || price < 0) {
    showToast('Preencha todos os campos corretamente.');
    return;
  }

  const nextId = state.products.reduce((max, p) => Math.max(max, p.id), 0) + 1;
  state.products.push({ id: nextId, name, category, price, emoji, image, description, available: true });

  els.productForm.reset();
  refreshStore();
  showToast('Produto adicionado com sucesso ✅');
}

function handleAdminListClick(event) {
  const toggleId = event.target.dataset.toggle;
  const deleteId = event.target.dataset.delete;

  if (toggleId) {
    const product = getProduct(Number(toggleId));
    if (product) product.available = !product.available;
    refreshStore();
  }

  if (deleteId) {
    const product = getProduct(Number(deleteId));
    if (product && confirm(`Excluir "${product.name}" do cardápio?`)) {
      state.products = state.products.filter((p) => p.id !== product.id);
      state.cart = state.cart.filter((i) => i.id !== product.id);
      saveCart();
      refreshStore();
    }
  }
}

function resetProducts() {
  if (confirm('Restaurar o cardápio padrão? Seus produtos personalizados serão perdidos.')) {
    state.products = structuredClone(DEFAULT_PRODUCTS);
    refreshStore();
    showToast('Cardápio padrão restaurado.');
  }
}

/* ---------- EVENTOS ---------- */
function bindEvents() {
  // Filtros
  els.filters.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-category]');
    if (!btn) return;
    state.category = btn.dataset.category;
    renderFilters();
    renderProducts();
  });

  // Busca
  els.search.addEventListener('input', (e) => {
    state.search = e.target.value;
    renderProducts();
  });

  // Adicionar ao carrinho
  els.grid.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-add]');
    if (btn) addToCart(Number(btn.dataset.add));
  });

  // Carrinho
  els.cartBtn.addEventListener('click', openCart);
  els.cartClose.addEventListener('click', closeCart);
  els.clearCart.addEventListener('click', () => {
    if (state.cart.length && confirm('Deseja limpar o carrinho?')) clearCart();
  });

  els.cartItems.addEventListener('click', (e) => {
    const inc = e.target.closest('[data-inc]');
    const dec = e.target.closest('[data-dec]');
    const rem = e.target.closest('[data-remove]');
    if (inc) changeQty(Number(inc.dataset.inc), 1);
    if (dec) changeQty(Number(dec.dataset.dec), -1);
    if (rem) removeFromCart(Number(rem.dataset.remove));
  });

  els.checkoutBtn.addEventListener('click', () => {
    if (!cartLines().length) return;
    openModal('checkoutModal');
  });

  // Overlay fecha o carrinho
  els.overlay.addEventListener('click', closeCart);

  // Checkout
  els.checkoutForm.addEventListener('submit', handleCheckout);
  $$('input[name="delivery"]').forEach((r) => r.addEventListener('change', toggleAddress));
  $('#cPhone').addEventListener('input', (e) => { e.target.value = maskPhone(e.target.value); });

  // Fechar modais pelos botões e clicando fora
  $$('[data-close]').forEach((btn) => btn.addEventListener('click', () => closeModal(btn.dataset.close)));
  $$('.modal').forEach((modal) => {
    modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(modal.id); });
  });

  // Tecla ESC
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeAllModals();
      closeCart();
    }
  });

  // Admin
  els.adminOpen.addEventListener('click', () => {
    openModal('adminModal');
    if (state.isAdmin) renderAdminList();
  });
  els.loginForm.addEventListener('submit', handleLogin);
  els.productForm.addEventListener('submit', handleAddProduct);
  els.adminList.addEventListener('click', handleAdminListClick);
  $('#resetProducts').addEventListener('click', resetProducts);
  $('#adminLogout').addEventListener('click', handleLogout);

  // Menu mobile
  els.menuToggle.addEventListener('click', () => els.nav.classList.toggle('open'));
  els.nav.addEventListener('click', (e) => {
    if (e.target.tagName === 'A') els.nav.classList.remove('open');
  });
}

/* ---------- INICIALIZAÇÃO ---------- */
function init() {
  loadProducts();
  loadCart();

  $('#year').textContent = new Date().getFullYear();
  $('#contactWhats').href = whatsappLink(`Olá! Vim pelo site da ${CONFIG.storeName} e gostaria de mais informações. 💖`);

  renderFilters();
  renderProducts();
  renderCart();
  toggleAddress();
  bindEvents();
}

document.addEventListener('DOMContentLoaded', init);
