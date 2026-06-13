// GigaFood Live Ordering Portal - Vanilla JS Controller
const API_URL = 'http://localhost:8081/api';

const MENU = [
  { id: 1,  name: "Bacon Smash Burger",       cat: "Burger", price: 249, rating: "4.8", time: "15m", veg: false, img: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=200&q=80" },
  { id: 2,  name: "Avocado Garden Burger",     cat: "Burger", price: 199, rating: "4.6", time: "12m", veg: true,  img: "https://images.unsplash.com/photo-1586190848861-99aa4a171e90?auto=format&fit=crop&w=200&q=80" },
  { id: 3,  name: "Truffle Mushroom Pizza",    cat: "Pizza",  price: 399, rating: "4.9", time: "18m", veg: true,  img: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=200&q=80" },
  { id: 4,  name: "Spicy Calabrese Pizza",     cat: "Pizza",  price: 449, rating: "4.7", time: "20m", veg: false, img: "https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=200&q=80" },
  { id: 5,  name: "Tokyo Shoyu Ramen",         cat: "Ramen",  price: 349, rating: "4.9", time: "22m", veg: false, img: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=200&q=80" },
  { id: 6,  name: "Miso Veggie Ramen",         cat: "Ramen",  price: 299, rating: "4.7", time: "20m", veg: true,  img: "https://images.unsplash.com/photo-1557872943-16a5ac26437e?auto=format&fit=crop&w=200&q=80" },
  { id: 7,  name: "Dragon Tempura Sushi",      cat: "Sushi",  price: 399, rating: "4.8", time: "15m", veg: false, img: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=200&q=80" },
  { id: 8,  name: "Avocado Cucumber Roll",     cat: "Sushi",  price: 299, rating: "4.5", time: "10m", veg: true,  img: "https://images.unsplash.com/photo-1611143669185-af224c5e3252?auto=format&fit=crop&w=200&q=80" },
  { id: 9,  name: "Butter Chicken & Naan",     cat: "Naan",   price: 349, rating: "4.9", time: "25m", veg: false, img: "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=200&q=80" },
  { id: 10, name: "Paneer Masala & Naan",      cat: "Naan",   price: 299, rating: "4.8", time: "22m", veg: true,  img: "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=200&q=80" },
];

const CATS = ['All', 'Burger', 'Pizza', 'Ramen', 'Sushi', 'Naan'];
const STEPS = ['PLACED', 'PAYMENT_SUCCESS', 'KITCHEN_PREPARING', 'DELIVERED'];

const STEP_META = {
  PLACED:            { label: 'Placed', icon: '<svg class="icon-small" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>' },
  PAYMENT_SUCCESS:   { label: 'Paid', icon: '<svg class="icon-small" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>' },
  KITCHEN_PREPARING: { label: 'Kitchen', icon: '<svg class="icon-small" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 18c0-2 .5-4 2-5.5.5-.5 1.5-.5 2 0 .5.5.5 1.5 0 2-1 1-1.5 3-1.5 5.5v2H6v-4zm12 0c0-2-.5-4-2-5.5-.5-.5-1.5-.5-2 0-.5.5-.5 1.5 0 2 1 1 1.5 3 1.5 5.5v2h2v-4z"/><path d="M12 2v10M9 5h6"/></svg>' },
  DELIVERED:         { label: 'Delivered', icon: '<svg class="icon-small" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>' }
};

// Global App State
let state = {
  selectedItem: null,
  activeCategory: 'All',
  searchQuery: '',
  historyFilter: 'ALL',
  activeTab: 'home', // 'home' (Menu), 'cart' (Checkout), 'track' (Tracking)
  orders: [],
  loading: true,
  error: null,
  orderPlacing: false
};

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
  setupEventListeners();
  renderCategoryTabs();
  renderMenu();
  renderCart();
  
  // Initial active view setting for responsive mobile layout
  updateActiveTabViews();

  // Load backend orders
  fetchOrders();
  setInterval(fetchOrders, 2000);
});

// Setup DOM Event bindings
function setupEventListeners() {
  // Search input
  const searchInput = document.getElementById('search-input');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      state.searchQuery = e.target.value;
      renderMenu();
    });
  }

  // Checkout Form submit
  const form = document.getElementById('checkout-form');
  if (form) {
    form.addEventListener('submit', handleOrderSubmit);
  }

  // History table filters
  const filterTabs = document.getElementById('history-filter-tabs');
  if (filterTabs) {
    filterTabs.addEventListener('click', (e) => {
      const btn = e.target.closest('.filter-btn');
      if (btn) {
        // Toggle active styling
        filterTabs.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        state.historyFilter = btn.getAttribute('data-filter');
        renderHistory();
      }
    });
  }

  // Mobile navigation tabs click handler
  const mobileNav = document.querySelector('.mobile-nav');
  if (mobileNav) {
    mobileNav.addEventListener('click', (e) => {
      const tabBtn = e.target.closest('.nav-tab');
      if (tabBtn) {
        mobileNav.querySelectorAll('.nav-tab').forEach(b => b.classList.remove('active'));
        tabBtn.classList.add('active');
        
        state.activeTab = tabBtn.getAttribute('data-tab');
        updateActiveTabViews();
      }
    });
  }
}

// Update responsive viewports visibility based on active tab state
function updateActiveTabViews() {
  const panelLeft = document.getElementById('panel-left');
  const panelRight = document.getElementById('panel-right');
  const cartCard = document.getElementById('cart-card');
  const trackerCard = document.getElementById('tracker-card');
  const menuCard = document.getElementById('menu-card');
  const historyCard = document.getElementById('history-card');

  if (window.innerWidth < 1024) {
    // Mobile visible toggle logic
    panelLeft.classList.remove('active');
    panelRight.classList.remove('active');

    // Hide everything inside panels by default
    cartCard.style.display = 'none';
    trackerCard.style.display = 'none';
    menuCard.style.display = 'none';
    historyCard.style.display = 'none';

    if (state.activeTab === 'home') {
      panelRight.classList.add('active');
      menuCard.style.display = 'block';
    } else if (state.activeTab === 'cart') {
      panelLeft.classList.add('active');
      cartCard.style.display = 'block';
      trackerCard.style.display = 'block';
    } else if (state.activeTab === 'track') {
      panelRight.classList.add('active');
      historyCard.style.display = 'block';
    }
  } else {
    // Desktop layout default styles
    panelLeft.classList.remove('active');
    panelRight.classList.remove('active');
    cartCard.style.display = 'block';
    trackerCard.style.display = 'block';
    menuCard.style.display = 'block';
    historyCard.style.display = 'block';
  }
}

// Window resize handler to maintain layout integrity
window.addEventListener('resize', updateActiveTabViews);

// Fetch orders list from backend Order-Service API
async function fetchOrders() {
  try {
    const response = await fetch(`${API_URL}/orders`);
    if (!response.ok) throw new Error('API server rejected request.');
    state.orders = await response.json();
    state.error = null;
  } catch (err) {
    console.error('Error fetching orders:', err);
    state.error = 'Connection to order service lost.';
  } finally {
    state.loading = false;
    renderActiveTracker();
    renderHistory();
  }
}

// Handle Order placement form submission
async function handleOrderSubmit(e) {
  e.preventDefault();
  if (state.orderPlacing || !state.selectedItem) return;

  const customerNameInput = document.getElementById('customer-name');
  const customerName = customerNameInput.value.trim();
  const placeOrderBtn = document.getElementById('place-order-btn');
  const alertSuccess = document.getElementById('cart-alert-success');
  const alertError = document.getElementById('cart-alert-error');

  alertSuccess.classList.add('hidden');
  alertError.classList.add('hidden');

  if (!customerName) {
    alertError.textContent = 'Please enter your name.';
    alertError.classList.remove('hidden');
    return;
  }

  state.orderPlacing = true;
  placeOrderBtn.disabled = true;
  placeOrderBtn.innerHTML = '<svg class="spinner" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" style="opacity:0.25"/><path fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" style="opacity:0.75"/></svg> Placing...';

  try {
    const response = await fetch(`${API_URL}/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        customerName: customerName,
        item: state.selectedItem.name,
        amount: state.selectedItem.price
      })
    });

    const data = await response.json();

    if (!response.ok) {
      const errorMsg = data.errors ? Object.values(data.errors)[0] : (data.message || 'Failed to place order.');
      throw new Error(errorMsg);
    }

    // Success feedback
    alertSuccess.innerHTML = `<svg class="icon-small" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg> Order #${data.orderId} placed successfully!`;
    alertSuccess.classList.remove('hidden');

    // Reset checkout fields & Cart
    state.selectedItem = null;
    customerNameInput.value = '';
    renderCart();

    // Trigger immediate refresh and switch to cart/tracking view
    await fetchOrders();
    
    // Switch view on mobile
    if (window.innerWidth < 1024) {
      state.activeTab = 'cart';
      const navTabs = document.querySelectorAll('.mobile-nav .nav-tab');
      navTabs.forEach(tab => {
        tab.classList.toggle('active', tab.getAttribute('data-tab') === 'cart');
      });
      updateActiveTabViews();
    }

  } catch (err) {
    console.error(err);
    alertError.innerHTML = `<svg class="icon-small" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg> ${err.message}`;
    alertError.classList.remove('hidden');
  } finally {
    state.orderPlacing = false;
    placeOrderBtn.disabled = !state.selectedItem;
    placeOrderBtn.innerHTML = '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg> Place Order';
  }
}

// Render Category Filter pill tags
function renderCategoryTabs() {
  const container = document.getElementById('category-tabs');
  if (!container) return;

  container.innerHTML = CATS.map(c => `
    <button class="cat-tab ${state.activeCategory === c ? 'active' : ''}" data-cat="${c}">${c}</button>
  `).join('');

  // Bind clicks
  container.querySelectorAll('.cat-tab').forEach(btn => {
    btn.addEventListener('click', (e) => {
      state.activeCategory = e.target.getAttribute('data-cat');
      renderCategoryTabs();
      renderMenu();
    });
  });
}

// Render dynamic Menu list cards
function renderMenu() {
  const container = document.getElementById('menu-grid');
  if (!container) return;

  const filtered = MENU.filter(m => 
    (state.activeCategory === 'All' || m.cat === state.activeCategory) &&
    m.name.toLowerCase().includes(state.searchQuery.toLowerCase())
  );

  if (filtered.length === 0) {
    container.innerHTML = `
      <div class="loading-container" style="grid-column: 1 / -1;">
        <p>No dishes match your filters.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = filtered.map(m => `
    <div class="menu-item-card" data-item-id="${m.id}">
      <div class="menu-item-img">
        <img src="${m.img}" alt="${m.name}" loading="lazy" />
      </div>
      <div class="menu-item-details">
        <div class="menu-item-name-row">
          <span class="menu-item-name">${m.name}</span>
          <span class="veg-dot ${m.veg ? 'veg' : 'non-veg'}"></span>
        </div>
        <div class="menu-item-meta">
          <span class="menu-item-rating">
            <svg class="icon-star" viewBox="0 0 24 24" fill="currentColor"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
            ${m.rating}
          </span>
          <span class="menu-item-time">
            <svg class="icon-small" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
            ${m.time}
          </span>
        </div>
      </div>
      <div class="menu-item-action">
        <span class="menu-item-price">₹${m.price}</span>
        <div class="menu-add-btn">
          <svg class="icon-small" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
        </div>
      </div>
    </div>
  `).join('');

  // Add click handlers for menu selection cards
  container.querySelectorAll('.menu-item-card').forEach(card => {
    card.addEventListener('click', () => {
      const id = parseInt(card.getAttribute('data-item-id'));
      const foundItem = MENU.find(m => m.id === id);
      if (foundItem) {
        state.selectedItem = foundItem;
        renderCart();
        
        // Auto scroll to checkout card / cart tab on mobile
        if (window.innerWidth < 1024) {
          state.activeTab = 'cart';
          const navTabs = document.querySelectorAll('.mobile-nav .nav-tab');
          navTabs.forEach(tab => {
            tab.classList.toggle('active', tab.getAttribute('data-tab') === 'cart');
          });
          updateActiveTabViews();
        }
      }
    });
  });
}

// Render selected item preview or empty state inside Cart panel
function renderCart() {
  const preview = document.getElementById('cart-preview');
  const btn = document.getElementById('place-order-btn');
  const badge = document.getElementById('cart-badge');
  if (!preview || !btn) return;

  if (state.selectedItem) {
    badge.classList.remove('hidden');
    btn.disabled = false;
    preview.className = 'cart-preview-item';
    preview.innerHTML = `
      <div class="cart-preview-img">
        <img src="${state.selectedItem.img}" alt="${state.selectedItem.name}" />
      </div>
      <div class="cart-preview-details">
        <p class="name">${state.selectedItem.name}</p>
        <p class="price">₹${state.selectedItem.price}</p>
      </div>
      <button type="button" class="cart-dismiss-btn" id="cart-dismiss">
        <svg class="icon-small" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
    `;

    // Bind item clear click event
    document.getElementById('cart-dismiss').addEventListener('click', (e) => {
      e.stopPropagation();
      state.selectedItem = null;
      renderCart();
    });
  } else {
    badge.classList.add('hidden');
    btn.disabled = true;
    preview.className = 'empty-cart';
    preview.innerHTML = `
      <svg class="icon-big" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
      <p class="title">Your cart is empty</p>
      <p class="sub">Click any dish from the menu to add it</p>
    `;
  }
}

// Render active tracking orders progress card list
function renderActiveTracker() {
  const container = document.getElementById('active-deliveries-list');
  const countBadge = document.getElementById('active-count');
  if (!container || !countBadge) return;

  const activeOrders = state.orders.filter(o => 
    !['DELIVERED', 'CANCELLED', 'PAYMENT_FAILED'].includes(o.status?.toUpperCase())
  );

  if (activeOrders.length > 0) {
    countBadge.textContent = activeOrders.length;
    countBadge.classList.remove('hidden');
  } else {
    countBadge.classList.add('hidden');
  }

  if (state.loading && state.orders.length === 0) {
    container.innerHTML = `
      <div class="loading-container">
        <svg class="spinner" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" style="opacity:0.25"/><path fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" style="opacity:0.75"/></svg>
        <span>Loading live orders...</span>
      </div>
    `;
    return;
  }

  if (state.error && activeOrders.length === 0) {
    container.innerHTML = `
      <div class="alert alert-error" style="margin: 0;">
        <svg class="icon-small" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
        <span>${state.error}</span>
      </div>
    `;
    return;
  }

  if (activeOrders.length === 0) {
    container.innerHTML = `
      <div class="empty-cart" style="margin: 0; padding: 24px 16px;">
        <svg class="icon-big" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>
        <p class="title">No active orders</p>
        <p class="sub">Place an order to see live progress</p>
      </div>
    `;
    return;
  }

  container.innerHTML = activeOrders.map(order => {
    const idx = STEPS.indexOf(order.status?.toUpperCase());
    const pct = idx >= 0 ? `${(idx / (STEPS.length - 1)) * 100}%` : '0%';
    const createdTime = new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    return `
      <div class="active-order-card">
        <!-- Header -->
        <div class="active-order-header">
          <div class="active-order-meta">
            <span class="active-order-id-badge">#${order.id}</span>
            <span class="active-order-name">${order.customerName}</span>
          </div>
          <span class="active-order-amt">₹${order.amount?.toFixed(0)}</span>
        </div>

        <!-- Food Name -->
        <div class="active-order-item-box">
          <svg class="icon-small text-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
          <span class="font-semibold text-white">${order.item}</span>
        </div>

        <!-- Stepper -->
        <div class="stepper-container">
          <div class="stepper-track"></div>
          <div class="stepper-progress" style="width: calc(${pct} - 32px); min-width: 0px; max-width: calc(100% - 32px)"></div>
          
          ${STEPS.map((step, i) => {
            const meta = STEP_META[step];
            const done = i < idx;
            const active = i === idx;
            const stateClass = done ? 'done' : active ? 'active' : '';

            return `
              <div class="step-node">
                <div class="step-circle ${stateClass}">
                  ${done ? '<svg class="icon-small" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>' : meta.icon}
                </div>
                <span class="step-label ${stateClass}">${meta.label}</span>
              </div>
            `;
          }).join('')}
        </div>

        <!-- Time metadata -->
        <div class="active-order-footer">
          <div class="active-order-time">
            <svg class="icon-small" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
            <span>Placed at ${createdTime}</span>
          </div>
          <span class="status-badge ${order.status?.toLowerCase().replace('_', '')}">${order.status?.replace('_', ' ')}</span>
        </div>
      </div>
    `;
  }).join('');
}

// Render dynamic Past Orders history list
function renderHistory() {
  const container = document.getElementById('history-table-container');
  if (!container) return;

  const pastOrders = state.orders.filter(o => 
    ['DELIVERED', 'CANCELLED', 'PAYMENT_FAILED'].includes(o.status?.toUpperCase())
  );

  const filteredPast = pastOrders.filter(order => {
    if (state.historyFilter === 'ALL') return true;
    if (state.historyFilter === 'DELIVERED') return order.status?.toUpperCase() === 'DELIVERED';
    if (state.historyFilter === 'FAILED') return order.status?.toUpperCase() === 'PAYMENT_FAILED';
    if (state.historyFilter === 'CANCELLED') return order.status?.toUpperCase() === 'CANCELLED';
    return true;
  });

  if (state.loading && state.orders.length === 0) {
    container.innerHTML = `
      <div class="loading-container">
        <svg class="spinner" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" style="opacity:0.25"/><path fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" style="opacity:0.75"/></svg>
        <span>Loading order database...</span>
      </div>
    `;
    return;
  }

  if (filteredPast.length === 0) {
    container.innerHTML = `
      <div class="empty-cart" style="margin: 0; padding: 24px 16px;">
        <svg class="icon-big" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
        <p class="title">No records found</p>
        <p class="sub">Order records appear here once they complete</p>
      </div>
    `;
    return;
  }

  container.innerHTML = `
    <table class="history-table">
      <thead>
        <tr>
          <th>ID</th>
          <th>Customer</th>
          <th>Dish</th>
          <th class="text-right">Price</th>
          <th class="text-center">Status</th>
        </tr>
      </thead>
      <tbody>
        ${filteredPast.map(order => {
          let badgeClass = order.status?.toLowerCase().replace('_', '');
          let statusText = order.status?.replace('_', ' ');

          return `
            <tr>
              <td class="font-mono">#${order.id}</td>
              <td class="font-semibold text-white">${order.customerName}</td>
              <td class="text-secondary">${order.item}</td>
              <td class="text-right font-semibold text-slate">₹${order.amount?.toFixed(0)}</td>
              <td class="text-center">
                <span class="status-badge ${badgeClass}">${statusText}</span>
              </td>
            </tr>
          `;
        }).join('')}
      </tbody>
    </table>
  `;
}
