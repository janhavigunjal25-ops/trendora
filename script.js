/* Paste your Google OAuth Web Client ID here to enable real Google Sign-In */
const GOOGLE_CLIENT_ID = '28899696373-varofmd0ul5n6o9u8r0vqmd7u5ivgu20.apps.googleusercontent.com';

/* ---------- Demo catalogue (used if the API is unavailable) ---------- */
const DEMO_PRODUCTS = [
  [1, 'Volt Runner', 'Fashion', 5499, 4.8, '1542291026-7eec264c27ff'],
  [2, 'Orbit Headphones', 'Tech', 7999, 4.9, '1505740420928-5e560c06d30e'],
  [3, 'Minute Watch', 'Tech', 6499, 4.6, '1523275335684-37898b6baf30'],
  [4, 'Sunset Shades', 'Fashion', 1899, 4.5, '1572635196237-14b3f281503f'],
  [5, 'Roam Backpack', 'Fashion', 3299, 4.7, '1553062407-98eeb64c6a62'],
  [6, 'Snapshot Camera', 'Tech', 8999, 4.4, '1526170375885-4d8ecf77b99f'],
  [7, 'Cloud Sneaker', 'Fashion', 4299, 4.6, '1549298916-b41d501d3772'],
  [8, 'Bloom Perfume', 'Beauty', 2799, 4.8, '1541643600914-78b084683601'],
  [9, 'City Handbag', 'Fashion', 3899, 4.5, '1584917865442-de89df76afd3'],
  [10, 'Halo Lamp', 'Home', 2499, 4.7, '1507473885765-e6ed057f782c'],
  [11, 'Dew Skincare Set', 'Beauty', 1599, 4.6, '1556228720-195a672e8a03'],
  [12, 'Slow Morning Mug', 'Home', 699, 4.9, '1514228742587-6b1558fcca3d'],
  [13, 'Everyday Tee', 'Fashion', 899, 4.5, '1521572163474-6864f9cf17ab'],
  [14, 'Indigo Denim', 'Fashion', 2199, 4.6, '1542272604-787c3835535d'],
  [15, 'Sprint Sneaker', 'Fashion', 4999, 4.7, '1491553895911-0055eca6402d'],
  [16, 'Pop Trainer', 'Fashion', 3799, 4.4, '1560343090-f0409e92791a'],
  [17, 'Boom Speaker', 'Tech', 3499, 4.7, '1608043152269-423dbba4e7e1'],
  [18, 'Pulse Smartwatch', 'Tech', 5999, 4.5, '1546868871-7041f2a55e12'],
  [19, 'Clicky Keyboard', 'Tech', 4599, 4.8, '1587829741301-dc798b83add3'],
  [20, 'Velvet Lipstick', 'Beauty', 799, 4.6, '1586495777744-4413f21062fa'],
  [21, 'Glow Makeup Kit', 'Beauty', 2299, 4.7, '1596462502278-27bfdc403348'],
  [22, 'Lounge Sofa', 'Home', 24999, 4.8, '1555041469-a586c61ea9bc'],
  [23, 'Leafy Friend Plant', 'Home', 649, 4.9, '1485955900006-10f4d324d411'],
  [24, 'Hydra Bottle', 'Home', 999, 4.5, '1602143407151-7111542de6e8']
].map(([id, name, cat, price, rating, photo]) => ({ id, name, cat, price, rating, photo }));

/* Start with demo products. The database products replace these after a successful API call. */
let PRODUCTS = [...DEMO_PRODUCTS];

/* Local development API address. Change this to your deployed Django API URL for Vercel. */
const API_URL = ['localhost', '127.0.0.1'].includes(location.hostname)
  ? 'http://127.0.0.1:8001/api/products/' // on your laptop: Django
  : 'products.json';                      // online demo: saved product list

/* The database currently has no product image column, so use a category-based placeholder photo. */
const API_PHOTOS = {
  Electronics: '1505740420928-5e560c06d30e',
  Clothing: '1521572163474-6864f9cf17ab',
  Footwear: '1542291026-7eec264c27ff',
  Fashion: '1521572163474-6864f9cf17ab',
  Tech: '1505740420928-5e560c06d30e',
  Beauty: '1541643600914-78b084683601',
  Home: '1507473885765-e6ed057f782c'
};

const TINT = {
  Fashion: '#ffc2bd',
  Tech: '#bfd0ff',
  Beauty: '#ddd0ff',
  Home: '#e2fa9f',
  Electronics: '#bfd0ff',
  Clothing: '#ffc2bd',
  Footwear: '#e2fa9f',
  Other: '#e2fa9f'
};

/* ---------- Helpers and storage ---------- */
const $ = selector => document.querySelector(selector);
const money = amount => '₹' + Number(amount || 0).toLocaleString('en-IN');
const find = id => PRODUCTS.find(product => product.id === Number(id));
const esc = value => String(value ?? '').replace(/[&<>"']/g, char => `&#${char.charCodeAt(0)};`);
const load = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem('kaleido_' + key)) ?? fallback;
  } catch {
    return fallback;
  }
};
const save = (key, value) => {
  try {
    localStorage.setItem('kaleido_' + key, JSON.stringify(value));
  } catch {
    toast('Your browser blocked saving');
  }
};

let cart = load('cart', {});       // { productId: quantity }
let wish = load('wish', []);       // [productId]
let user = load('user', null);
let promo = load('promo', false);
let category = 'All';
let shown = 12;

/* ---------- Images and product cards ---------- */
/* Placeholder tile (icon + name) for products that have no photo yet */
const tile = product => {
  const name = product.name || '';
  const icons = [[/mobile|phone(?!s)/i, '📱'], [/laptop/i, '💻'], [/headphone/i, '🎧'], [/playstation/i, '🎮'],
    [/shoe|sneaker/i, '👟'], [/slide|sandal/i, '🩴'], [/legging|pants|tights/i, '👖'], [/shorts/i, '🩳'],
    [/jacket|hoodie|sweatshirt/i, '🧥'], [/bra|shirt|tank|polo|jersey/i, '👕'], [/cooker|cooktop/i, '🍲'],
    [/toaster/i, '🍞'], [/kettle|water|geyser/i, '💧'], [/air cond|fan/i, '❄️'], [/microwave/i, '🍽️'],
    [/washing/i, '🧺'], [/refrigerator/i, '🧊'], [/vacuum/i, '🧹']];
  const icon = (icons.find(([pattern]) => pattern.test(name)) || [null, '🛍️'])[1];
  const words = name.split(' '), half = Math.ceil(words.length / 2);
  const lines = [words.slice(0, half).join(' '), words.slice(half).join(' ')];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300" width="300" height="300"><rect width="300" height="300" fill="#ddd0ff"/><text x="150" y="150" font-size="90" text-anchor="middle">${icon}</text>${lines.map((line, i) => `<text x="150" y="${215 + i * 26}" font-family="sans-serif" font-size="18" font-weight="bold" fill="#1d1747" text-anchor="middle">${esc(line)}</text>`).join('')}</svg>`;
  return 'data:image/svg+xml,' + encodeURIComponent(svg);
};

const img = (product, width = 600, extra = '') => {
  const source = product.imageUrl || tile(product);

  return `
    <img
      class="product-photo"
      src="${esc(source)}"
      alt="${esc(product.name)}"
      loading="lazy"
      ${extra}
      onerror="this.onerror=null;this.src='${tile(product).replace(/'/g, '%27')}'"
    >
  `;
};

const heart = id => `
  <button class="heart" data-wish="${id}" aria-pressed="${wish.includes(id)}" aria-label="Toggle wishlist">
    ${wish.includes(id) ? '♥' : '♡'}
  </button>
`;

const card = product => `
   <article class="card tilt reveal"
           style="--c:${TINT[product.cat] || '#e2fa9f'}">

    <div class="product-card-media">

      ${product.rating >= 4.8
        ? '<span class="tag">Loved</span>'
        : ''}

      ${heart(product.id)}

      <button class="pic"
              data-view="${product.id}"
              aria-label="View ${esc(product.name)}">
        ${img(product)}
      </button>

    </div>

    <div class="product-card-content">

      <h3>${esc(product.name)}</h3>

      <p class="product-rating">
        ★ ${Number(product.rating || 4.5).toFixed(1)}
        · ${esc(product.cat)}
      </p>

      <div class="product-card-footer">

        <strong>${money(product.price)}</strong>

        <button class="add" data-add="${product.id}">
          Add to cart
        </button>

      </div>

    </div>
  </article>
`;

/* ---------- Rendering ---------- */
const watcher = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('in');
      watcher.unobserve(entry.target);
    }
  });
});

const fill = (selector, html) => {
  const element = $(selector);
  if (!element) return;
  element.innerHTML = html;
  element.querySelectorAll('.reveal').forEach(item => watcher.observe(item));
};

function renderProducts() {
  const search = $('#search');
  const sortSelect = $('#sort');
  const q = search ? search.value.trim().toLowerCase() : '';
  const sort = sortSelect ? sortSelect.value : '';

  const list = PRODUCTS.filter(product => {
    const matchesCategory = category === 'All' || product.cat === category;
    const searchable = `${product.name} ${product.cat} ${product.brand || ''}`.toLowerCase();
    return matchesCategory && searchable.includes(q);
  });

  if (sort === 'low') list.sort((a, b) => a.price - b.price);
  if (sort === 'high') list.sort((a, b) => b.price - a.price);
  if (sort === 'rate') list.sort((a, b) => b.rating - a.rating);

  if ($('#shopTitle')) {
    $('#shopTitle').textContent = q ? 'Search results' : 'Trending now';
  }

  fill('#products', list.slice(0, shown).map(card).join('') ||
    '<p>No matches. Try another word or choose All.</p>');

  if ($('#more')) $('#more').hidden = list.length <= shown;

  const categories = ['All', ...new Set(PRODUCTS.map(product => product.cat))];
  if ($('#filters')) {
    $('#filters').innerHTML = categories.map(item => `
      <button data-cat="${esc(item)}" class="${item === category ? 'on' : ''}"
              style="--c:${TINT[item] || '#e2fa9f'}">${esc(item)}</button>
    `).join('');
  }
}

function renderWish() {
  fill('#wishGrid', wish.map(find).filter(Boolean).map(card).join('') ||
    '<p>Nothing saved yet. <a href="#shop"><strong>Browse products</strong></a> and tap a heart.</p>');
  if ($('#wishCount')) $('#wishCount').textContent = wish.length;
}

/* ---------- Cart and totals ---------- */
function totals() {
  const subtotal = Object.entries(cart).reduce((sum, [id, quantity]) => {
    return sum + (find(id)?.price || 0) * quantity;
  }, 0);
  const discount = promo ? Math.round(subtotal * 0.1) : 0;
  const shipping = !subtotal || subtotal - discount >= 4999 ? 0 : 149;
  return {
    sub: subtotal,
    off: discount,
    ship: shipping,
    total: subtotal - discount + shipping
  };
}

function renderCart() {
  const lines = Object.entries(cart)
    .filter(([id]) => find(id))
    .map(([id, quantity]) => {
      const product = find(id);
      return `
        <div class="line">
          ${img(product, 150)}
          <div>
            <strong>${esc(product.name)}</strong><br>
            ${money(product.price * quantity)}<br>
            <button data-qty="${id}" data-d="-1" aria-label="Decrease quantity">−</button>
            ${quantity}
            <button data-qty="${id}" data-d="1" aria-label="Increase quantity">+</button>
          </div>
          <button data-remove="${id}">Remove</button>
        </div>
      `;
    }).join('');

  const amount = totals();
  const summary = lines ? `
    <p class="row">Subtotal <b>${money(amount.sub)}</b></p>
    ${amount.off ? `<p class="row">Discount <b>−${money(amount.off)}</b></p>` : ''}
    <p class="row">Shipping <b>${amount.ship ? money(amount.ship) : 'Free'}</b></p>
    <p class="row total">Total <b>${money(amount.total)}</b></p>
  ` : '';

  if ($('#cartBody')) {
    $('#cartBody').innerHTML = lines
      ? lines + summary + '<button class="btn" data-act="checkout">Go to checkout</button>'
      : '<p>Your cart is empty. Add something colourful.</p>';
  }
  if ($('#summary')) {
    $('#summary').innerHTML = lines ? lines + summary : '<p>Your cart is empty.</p>';
  }
  if ($('#cartCount')) {
    $('#cartCount').textContent = Object.values(cart).reduce((sum, quantity) => sum + quantity, 0);
  }
}

/* ---------- Replace demo catalogue sections with products from MySQL ---------- */
function refreshDatabaseProducts() {
  const categories = [...new Set(PRODUCTS.map(product => product.cat))];

  // Refresh the floating product images in the hero section.
  if ($('#heroCards')) {
    $('#heroCards').innerHTML = PRODUCTS.slice(0, 8).map((product, index) => `
      <button class="float" style="--i:${index}" data-view="${product.id}">
        ${img(product, 500)}
      </button>
    `).join('');
  }

  // Refresh category cards.
  if ($('#cats')) {
    $('#cats').innerHTML = categories.map(cat => {
      const product = PRODUCTS.find(item => item.cat === cat);
      return `
        <button data-cat="${esc(cat)}" style="--c:${TINT[cat] || '#e2fa9f'}">
          ${img(product, 400)}${esc(cat)}
        </button>
      `;
    }).join('');
  }

  // Refresh collection cards.
  fill('#colls', categories.slice(0, 3).map(cat => {
    const product = PRODUCTS.find(item => item.cat === cat);
    return `
      <button data-cat="${esc(cat)}" style="--c:${TINT[cat] || '#e2fa9f'}">
        ${img(product, 700)}
        <span>${esc(cat)} collection</span>
      </button>
    `;
  }).join(''));

  // Refresh the best-sellers rail (ratings are temporary display defaults until stored in MySQL).
  fill('#bestRail', [...PRODUCTS]
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 6)
    .map(card)
    .join(''));

  shown = 12;
  category = 'All';
  renderProducts();
  renderWish();
  renderCart();

  // Update the homepage statistics to match the database catalogue.
  const countElements = document.querySelectorAll('[data-count]');
  if (countElements[0]) {
    countElements[0].dataset.count = PRODUCTS.length;
    countElements[0].textContent = PRODUCTS.length;
  }
  if (countElements[1]) {
    countElements[1].dataset.count = categories.length;
    countElements[1].textContent = categories.length;
  }
}

/* ---------- Load products from Django REST API / MySQL ---------- */
async function loadProductsFromAPI() {
  try {
    const response = await fetch(API_URL);
    if (!response.ok) {
      throw new Error(`Product API returned HTTP ${response.status}`);
    }

    const data = await response.json();
    if (!Array.isArray(data)) {
      throw new Error('The API response was not a product list');
    }

    // Keep the demo products if the database table is empty.
    if (data.length === 0) {
      console.warn('The products API returned an empty list. Keeping demo products.');
      toast('No database products found. Showing demo products.');
      return;
    }

    PRODUCTS = data.map(item => ({
    id: Number(item.product_id),
    name: item.product_name,
    cat: item.category_name || 'Other',
    price: Number(item.price),
    rating: 4.5,

    // Use the individual photograph saved in products.json
    imageUrl: item.image_url || '',

    imageCreator: item.image_creator || '',
    imageSource: item.image_source || '',
    imageLicense: item.image_license || '',

    brand: item.brand_name || '',
    description: item.description || '',
    stock: Number(item.stock_quantity || 0)
}));

    refreshDatabaseProducts();
    toast(`Loaded ${PRODUCTS.length} products!`);
  } catch (error) {
    console.error('Product API error:', error);
    toast('Could not reach the API. Showing demo products.');
  }
}

/* ---------- Small interface helpers ---------- */
function bump(selector) {
  const element = $(selector);
  if (!element) return;
  element.classList.remove('bump');
  void element.offsetWidth;
  element.classList.add('bump');
}

let toastTimer;
function toast(message) {
  const element = $('#toast');
  if (!element) return;
  element.textContent = message;
  if (element.showPopover) {
    if (element.matches(':popover-open')) element.hidePopover();
    element.showPopover();
  }
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => element.hidePopover?.(), 2200);
}

/* ---------- Burst of colour from a point on screen ---------- */
function confetti(x, y, count = 18) {
  if (!document.body.animate || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const colours = ['#ff5d5d', '#2f5bff', '#c9b6ff', '#c6f24e', '#ffd23f'];
  for (let i = 0; i < count; i++) {
    const bit = document.createElement('i');
    bit.className = 'bit';
    bit.style.cssText = `left:${x}px;top:${y}px;background:${colours[i % colours.length]}`;
    document.body.append(bit);
    bit.animate([
      { transform: 'none', opacity: 1 },
      {
        transform: `translate(${(Math.random() - 0.5) * 320}px,${(Math.random() - 0.3) * 260}px) rotate(${Math.random() * 720}deg)`,
        opacity: 0
      }
    ], { duration: 900, easing: 'cubic-bezier(.15,.7,.4,1)' }).onfinish = () => bit.remove();
  }
}

/* ---------- Actions ---------- */
function setQty(id, delta) {
  cart[id] = (cart[id] || 0) + delta;
  if (cart[id] <= 0) delete cart[id];
  save('cart', cart);
  renderCart();
  bump('#cartCount');
}

function toggleWish(id) {
  const had = wish.includes(id);
  wish = had ? wish.filter(item => item !== id) : [...wish, id];
  save('wish', wish);

  document.querySelectorAll(`[data-wish="${id}"]`).forEach(button => {
    button.setAttribute('aria-pressed', String(!had));
    button.textContent = had ? '♡' : '♥';
  });

  if (location.hash === '#wishlist') renderWish();
  else if ($('#wishCount')) $('#wishCount').textContent = wish.length;
  bump('#wishCount');
  toast(had ? 'Removed from wishlist' : 'Saved to wishlist');
}

function openModal(html) {
  $('#modalBody').innerHTML = html;
  if (!$('#modal').open) $('#modal').showModal();
}

function viewProduct(id) {
  const product = find(id);
  if (!product) return;

  const crops = ['center', 'top', 'bottom'];
  const description = product.description || `A bright everyday favourite from our ${product.cat.toLowerCase()} edit.`;
  openModal(`
    <div class="detail">
      <div>
        <div class="zoom">${img(product, 900, 'id="big"')}</div>
        <div class="thumbs">
          ${crops.map(crop => `
            <button data-crop="${crop}" aria-label="${crop} view">
              ${img(product, 150, `style="object-position:${crop};scale:1"`)}
            </button>
          `).join('')}
        </div>
      </div>
      <div style="position:relative">
        <h2>${esc(product.name)}</h2>
        <p>${product.brand ? `${esc(product.brand)} · ` : ''}★ ${Number(product.rating || 4.5).toFixed(1)} in ${esc(product.cat)}</p>
        <h3>${money(product.price)}</h3>
        <p>${esc(description)}</p>
        ${product.imageLicense ? `<p><small>Photo: ${esc(product.imageCreator)} · ${esc(product.imageLicense)}
          ${/^https?:/.test(product.imageSource) ? `· <a href="${esc(product.imageSource)}" target="_blank" rel="noopener">source</a>` : ''}</small></p>` : ''}
        ${Number.isFinite(product.stock) ? `<p>${product.stock} available in stock</p>` : ''}
        <br>
        <button class="btn" data-add="${product.id}">Add to cart</button><br><br>
        <button class="btn alt" data-wish="${product.id}" aria-pressed="${wish.includes(product.id)}">
          ${wish.includes(product.id) ? '♥' : '♡'}
        </button>
      </div>
    </div>
  `);
}

function chooseCategory(selectedCategory) {
  category = selectedCategory;
  if ($('#search')) $('#search').value = '';
  renderProducts();
  location.hash = 'shop';
  $('#shop').scrollIntoView();
}

function applyPromo() {
  promo = true;
  save('promo', true);
  renderCart();
  toast('TREND10 applied: 10% off');
}

/* ---------- Sign-in: Google Identity Services, or a labelled demo ---------- */
function setUser(newUser) {
  user = newUser;
  save('user', newUser);
  showUser();
  $('#modal').close();
  toast(newUser ? `Signed in as ${newUser.name}` : 'Signed out');
}

function showUser() {
  if (!$('#userBtn')) return;
  $('#userBtn').textContent = user ? user.name.split(' ')[0] : 'Sign in';
  const form = $('#order');
  if (user && form) {
    form.elements.name.value ||= user.name;
    form.elements.email.value ||= user.email;
  }
}

function openLogin() {
  if (user) {
    return openModal(`
      <h2>Hello, ${esc(user.name)}</h2>
      <p>${esc(user.email)}${user.demo ? ' (demo account)' : ''}</p><br>
      <button class="btn" data-act="logout">Sign out</button>
    `);
  }

  openModal(`
    <h2>Sign in</h2>
    <div id="gbtn">
      ${GOOGLE_CLIENT_ID ? '' : '<button class="google" data-act="google"><b>G</b> Continue with Google</button>'}
    </div>
    <p>${GOOGLE_CLIENT_ID ? '' : 'Google Sign-In is not configured yet.'}</p><br>
    <button class="btn" data-act="demo">Continue with DEMO login</button>
  `);

  if (!GOOGLE_CLIENT_ID) return;

  const startGoogleSignIn = () => {
    google.accounts.id.initialize({
      client_id: GOOGLE_CLIENT_ID,
      callback: ({ credential }) => {
        // This decode is for display only. A real store must verify the token on the backend.
        try {
          const base64 = credential.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
          const data = JSON.parse(atob(base64));
          setUser({ name: data.name, email: data.email });
        } catch (error) {
          console.error('Could not read Google sign-in response:', error);
          toast('Google sign-in response could not be read.');
        }
      }
    });
    google.accounts.id.renderButton($('#gbtn'), { theme: 'outline', size: 'large' });
  };

  if (window.google) return startGoogleSignIn();

  const script = document.createElement('script');
  script.src = 'https://accounts.google.com/gsi/client';
  script.onload = startGoogleSignIn;
  script.onerror = () => toast('Google could not load. Use the demo login.');
  document.head.append(script);
}

/* ---------- Page views (hash routing) ---------- */
function route() {
  const hash = location.hash.slice(1);
  const view = ['wishlist', 'checkout', 'success'].includes(hash) ? hash : 'home';

  document.querySelectorAll('.view').forEach(section => {
    section.hidden = section.id !== view;
  });
  document.querySelectorAll('dialog[open]').forEach(dialog => dialog.close());

  if (view === 'wishlist') renderWish();
  if (view === 'checkout') renderCart();

  if (view === 'success') {
    const order = load('order', null);
    $('#receipt').innerHTML = order ? `
      <h2>Order confirmed 🎉</h2>
      <p>Thanks, ${esc(order.name)}. Demo order <b>${esc(order.no)}</b> for <b>${money(order.total)}</b> (${esc(order.pay)}).</p>
      <p>Delivering to ${esc(order.address)}, ${esc(order.city)}, ${esc(order.state)} ${esc(order.pin)}.</p>
      <p>${order.items.map(esc).join(', ')}</p>
    ` : '<h2>No orders yet</h2>';
  }

  if (view !== 'home') scrollTo(0, 0);
  else if (hash) $('#' + CSS.escape(hash))?.scrollIntoView();
}

/* ---------- Events ---------- */
const actions = {
  more: () => { shown += 12; renderProducts(); },
  google: () => GOOGLE_CLIENT_ID ? openLogin() : openModal(`
    <h2>Google Sign-In needs setup</h2>
    <p>Add a Client ID in script.js to sign in with a real Google account. Until then, you can use a demo account.</p><br>
    <button class="btn" data-act="demo">Use DEMO account</button>
  `),
  close: element => element.closest('dialog').close(),
  cart: () => $('#drawer').showModal(),
  menu: element => element.setAttribute('aria-expanded', $('#menu').classList.toggle('open')),
  login: openLogin,
  logout: () => setUser(null),
  demo: () => setUser({ name: 'Demo Shopper', email: 'demo@example.com', demo: true }),
  deal: applyPromo,
  promo: () => $('#code').value.trim().toUpperCase() === 'TREND10'
    ? applyPromo()
    : toast('Code not recognised. Try TREND10.'),
  checkout: () => { $('#drawer').close(); location.hash = 'checkout'; }
};

document.addEventListener('click', event => {
  const element = event.target.closest('button, nav a');
  if (!element) return;
  const data = element.dataset;

  if (element.closest('nav')) $('#menu').classList.remove('open');
  if (data.act && actions[data.act]) actions[data.act](element);

  if (data.add) {
    const product = find(data.add);
    if (product) {
      confetti(event.clientX, event.clientY);
      setQty(data.add, 1);
      toast(`${product.name} added to cart`);
    }
  }
  if (data.qty) setQty(data.qty, Number(data.d));
  if (data.remove) {
    setQty(data.remove, -cart[data.remove]);
    toast('Removed from cart');
  }
  if (data.wish) toggleWish(Number(data.wish));
  if (data.view) viewProduct(data.view);
  if (data.cat) chooseCategory(data.cat);
  if (data.crop && $('#big')) {
    $('#big').style.objectPosition = data.crop;
    $('#big').style.scale = data.crop === 'center' ? 1 : 1.25;
  }
  if (data.info) openModal(`<h2>${esc(element.textContent)}</h2><p>${esc(data.info)}</p>`);
});

$('#search').addEventListener('input', () => {
  category = 'All';
  renderProducts();
  if (location.hash !== '#shop') location.hash = 'shop';
});

$('#sort').addEventListener('change', renderProducts);

$('#news').addEventListener('submit', event => {
  event.preventDefault();
  event.target.reset();
  toast('Subscribed (demo: no email is sent)');
});

/* NOTE: This is still a demo checkout. Orders/payments are not saved to MySQL yet. */
$('#order').addEventListener('submit', event => {
  event.preventDefault();
  if (!totals().sub) return toast('Add a product before ordering');

  const form = event.target;
  const button = form.querySelector('.btn');
  button.disabled = true;
  button.textContent = 'Placing order…';

  setTimeout(() => {
    save('order', {
      ...Object.fromEntries(new FormData(form)),
      ...totals(),
      no: 'KL' + Date.now().toString().slice(-7),
      items: Object.entries(cart).map(([id, quantity]) => `${find(id)?.name || 'Product'} × ${quantity}`)
    });

    cart = {};
    promo = false;
    save('cart', cart);
    save('promo', false);
    renderCart();
    form.reset();
    button.disabled = false;
    button.textContent = 'Place demo order';
    location.hash = 'success';
    confetti(innerWidth / 2, innerHeight / 3, 80);
  }, 900);
});

/* ---------- 3D tilt and magnetic buttons ---------- */
if (matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches) {
  let lastTilt, lastMagnet;

  document.addEventListener('pointermove', event => {
    const tiltElement = event.target.closest('.tilt, .stage');
    const magnetElement = event.target.closest('.magnet');

    if (lastTilt && lastTilt !== tiltElement) lastTilt.style.transform = '';
    if (lastMagnet && lastMagnet !== magnetElement) lastMagnet.style.translate = '';
    lastTilt = tiltElement;
    lastMagnet = magnetElement;

    const offset = element => {
      const rect = element.getBoundingClientRect();
      return [(event.clientX - rect.left) / rect.width - 0.5,
              (event.clientY - rect.top) / rect.height - 0.5];
    };

    if (tiltElement) {
      const [x, y] = offset(tiltElement);
      const strength = tiltElement.classList.contains('deal') ? 4 : 12;
      tiltElement.style.transform = `perspective(900px) rotateX(${-y * strength}deg) rotateY(${x * strength}deg)`;
    }

    if (magnetElement) {
      const [x, y] = offset(magnetElement);
      magnetElement.style.translate = `${x * 12}px ${y * 10}px`;
    }
  });

  addEventListener('scroll', () => {
    document.querySelectorAll('[data-speed]').forEach(element => {
      element.style.transform = `translateY(${scrollY * Number(element.dataset.speed)}px)`;
    });
  }, { passive: true });
}

/* ---------- Start ---------- */
function renderInitialDemoSections() {
  $('#heroCards').innerHTML = [2, 1, 8, 10, 5, 17, 3, 21]
    .map((id, index) => {
      const product = find(id);
      return product ? `<button class="float" style="--i:${index}" data-view="${id}">${img(product, 500)}</button>` : '';
    }).join('');

  $('#cats').innerHTML = Object.entries({ Fashion: 5, Tech: 2, Beauty: 8, Home: 10 })
    .map(([cat, id]) => {
      const product = find(id);
      return product ? `<button data-cat="${cat}" style="--c:${TINT[cat]}">${img(product, 400)}${cat}</button>` : '';
    }).join('');

  fill('#colls', [
    ['Street colour', 'Fashion', 7],
    ['Desk and sound', 'Tech', 6],
    ['Soft rituals', 'Beauty', 11]
  ].map(([name, cat, id]) => {
    const product = find(id);
    return product ? `<button data-cat="${cat}" style="--c:${TINT[cat]}">${img(product, 700)}<span>${name}</span></button>` : '';
  }).join(''));

  fill('#bestRail', [...PRODUCTS]
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 6)
    .map(card)
    .join(''));
}

renderInitialDemoSections();
renderProducts();
renderWish();
renderCart();
showUser();
route();
addEventListener('hashchange', route);

// Keep the countdown and homepage counters working.
document.querySelectorAll('[data-count]').forEach(element => {
  let count = 0;
  const timer = setInterval(() => {
    count++;
    element.textContent = count;
    if (count >= Number(element.dataset.count)) clearInterval(timer);
  }, 80);
});

setInterval(() => {
  const end = new Date();
  end.setHours(24, 0, 0, 0);
  $('#timer').textContent = new Date(end - Date.now()).toISOString().slice(11, 19);
}, 1000);

// Fetch the real MySQL products after the page has rendered its initial content.
loadProductsFromAPI();
