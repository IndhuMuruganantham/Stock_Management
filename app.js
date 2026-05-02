let token = '';
let products = [];
let cart = [];
let chart = null;
let editingId = null;
let currentSection = 'dashboard';
const API_BASE_URL = 'http://localhost:5001';

// Grocery inventory data - Indian products
const initialProducts = [
  { id: '1', name: 'Basmati Rice 5kg', quantity: 25, price: 350, category: 'Grains' },
  { id: '2', name: 'Fresh Milk 1L', quantity: 8, price: 60, category: 'Dairy' },
  { id: '3', name: 'Whole Wheat Flour 1kg', quantity: 150, price: 45, category: 'Grains' },
  { id: '4', name: 'Country Eggs (12)', quantity: 5, price: 120, category: 'Dairy' },
  { id: '5', name: 'Bananas (kg)', quantity: 42, price: 50, category: 'Fruits' },
  { id: '6', name: 'Chicken (kg)', quantity: 12, price: 220, category: 'Meat' },
  { id: '7', name: 'Toor Dal 1kg', quantity: 30, price: 140, category: 'Pulses' },
  { id: '8', name: 'Curd 500g', quantity: 18, price: 35, category: 'Dairy' },
  { id: '9', name: 'Onions 1kg', quantity: 50, price: 25, category: 'Vegetables' },
  { id: '10', name: 'Potatoes 1kg', quantity: 40, price: 30, category: 'Vegetables' }
];

// Init app
document.addEventListener('DOMContentLoaded', () => {
  const savedToken = localStorage.getItem('token');
  if (savedToken) {
    token = savedToken;
    loadProducts();
    document.getElementById('app-container').style.display = 'block';
    document.getElementById('auth-container').style.display = 'none';
    showSection('dashboard');
    initQuickButtons();
    initChart();
  } else {
    document.getElementById('auth-container').style.display = 'block';
    document.getElementById('app-container').style.display = 'none';
  }

  const scannerInput = document.getElementById('itemScanner');
  if (scannerInput) {
    scannerInput.addEventListener('keydown', scanItem);
  }
});

// Navigation
function showSection(section) {
  document.querySelectorAll('.section').forEach(s => s.style.display = 'none');
  document.getElementById(`${section}-section`).style.display = 'block';
  currentSection = section;
  
  if (section === 'dashboard' || section === 'inventory') {
    loadProducts().then(() => {
      updateStats();
      renderProducts();
    });
  } else if (section === 'alerts') {
    renderAlerts();
  }
}

function toggleMenu() {
  const menu = document.querySelector('.nav-menu');
  menu.style.display = menu.style.display === 'flex' ? 'none' : 'flex';
}

// Load products from API
async function loadProducts() {
  try {
    const response = await fetch(`${API_BASE_URL}/products`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (response.ok) {
      const data = await response.json();
      products = data.map(p => ({ ...p, id: String(p.id) }));
    } else {
      products = [...initialProducts]; // Fallback
    }
  } catch (error) {
    products = [...initialProducts]; // Fallback
  }
}

async function login(e) {
  e.preventDefault();
  const email = document.getElementById('lemail').value;
  const password = document.getElementById('lpassword').value;
  
  try {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    
    const data = await response.json();
    if (response.ok) {
      token = data.token;
      localStorage.setItem('token', token);
      loadProducts();
      document.getElementById('auth-container').style.display = 'none';
      document.getElementById('app-container').style.display = 'block';
      showSection('dashboard');
      initQuickButtons();
      initChart();
    } else {
      alert(data.error);
    }
  } catch (error) {
    alert('Login failed');
  }
}

async function signup(e) {
  e.preventDefault();
  const username = document.getElementById('susername').value;
  const email = document.getElementById('semail').value;
  const password = document.getElementById('spassword').value;
  const store = document.getElementById('sstore').value;
  
  try {
    const response = await fetch(`${API_BASE_URL}/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, email, password, store })
    });
    
    const data = await response.json();
    if (response.ok) {
      token = data.token;
      localStorage.setItem('token', token);
      loadProducts();
      document.getElementById('auth-container').style.display = 'none';
      document.getElementById('app-container').style.display = 'block';
      showSection('dashboard');
      initQuickButtons();
      initChart();
    } else {
      alert(data.error);
    }
  } catch (error) {
    alert('Signup failed');
  }
}

function logout() {
  token = '';
  localStorage.removeItem('token');
  products = [];
  cart = [];
  document.getElementById('auth-container').style.display = 'block';
  document.getElementById('app-container').style.display = 'none';
}

// Auth form switching
function showSignup() {
  document.getElementById('login-form').style.display = 'none';
  document.getElementById('signup-form').style.display = 'block';
  document.getElementById('login-form').classList.remove('active');
  document.getElementById('signup-form').classList.add('active');
}

function showLoginAuth() {
  document.getElementById('signup-form').style.display = 'none';
  document.getElementById('login-form').style.display = 'block';
  document.getElementById('signup-form').classList.remove('active');
  document.getElementById('login-form').classList.add('active');
}

// Inventory management
function updateStats() {
  document.getElementById('totalProducts').textContent = products.length;
  const lowStock = products.filter(p => p.quantity < 10).length;
  document.getElementById('lowStock').textContent = lowStock;
  const totalValue = products.reduce((sum, p) => sum + (p.quantity * p.price), 0).toLocaleString('en-IN', {minimumFractionDigits: 0});
  document.getElementById('totalValue').textContent = `₹${totalValue}`;
  document.getElementById('todaySales').textContent = '₹12,500'; // Demo
}

function renderProducts() {
  const grid = document.getElementById('productsGrid');
  grid.innerHTML = '';
  const filtered = filterProducts();
  
  filtered.forEach(p => {
    const card = document.createElement('div');
    card.className = `product-card ${p.quantity < 10 ? 'low-stock' : ''}`;
    card.onclick = () => showProductDetails(p);
    card.innerHTML = `
      <div class="product-name">${p.name}</div>
      <div class="product-meta">
        <span class="product-qty"><i class="fas fa-${p.quantity < 10 ? 'exclamation-triangle' : 'check-circle'}"></i> ${p.quantity}</span>
        <span class="product-price">₹${p.price.toFixed(2)}</span>
      </div>
      <div class="product-category"><i class="fas fa-tag"></i> ${p.category}</div>
      <div class="product-actions">
        <button onclick="event.stopPropagation(); reduceStock('${p.id}')"><i class="fas fa-minus"></i></button>
        <button onclick="event.stopPropagation(); editProduct('${p.id}')" class="btn-edit"><i class="fas fa-edit"></i></button>
        <button onclick="event.stopPropagation(); deleteProduct('${p.id}')" class="btn-delete"><i class="fas fa-trash"></i></button>
      </div>
    `;
    grid.appendChild(card);
  });
}

async function reduceStock(id) {
  const product = products.find(p => p.id == id);
  if (product && product.quantity > 0) {
    try {
      const newQty = product.quantity - 1;
      const response = await fetch(`${API_BASE_URL}/products/${id}`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ 
          name: product.name, 
          quantity: newQty, 
          price: product.price, 
          category: product.category 
        })
      });
      
      if (response.ok) {
        showNotification(`Stock reduced: ${product.name}`);
        loadProducts();
        if (currentSection === 'inventory' || currentSection === 'dashboard') {
          updateStats();
          renderProducts();
        }
        renderAlerts();
      }
    } catch (error) {
      alert('Error updating stock');
    }
  }
}

function filterProducts() {
  const query = document.getElementById('searchInput')?.value.toLowerCase() || '';
  return products.filter(p => 
    p.name.toLowerCase().includes(query) || 
    p.category.toLowerCase().includes(query)
  );
}

function showProductDetails(product) {
  alert(`🍎 ${product.name}\n📦 Stock: ${product.quantity}\n💰 Price: ₹${product.price.toFixed(2)}\n🏷️ Category: ${product.category}\n💵 Value: ₹${(product.quantity * product.price).toFixed(2)}`);
}

// POS Billing System
function scanItem(e) {
  if (e.key === 'Enter') {
    const barcode = document.getElementById('itemScanner').value.toLowerCase();
    const barcodeKey = fakeBarcodeMap[barcode];
    const product = products.find(p => p.name.toLowerCase().includes(barcode) || p.id === barcodeKey);
    if (product && product.quantity > 0) {
      addToCart(product.id, 1);
      document.getElementById('itemScanner').value = '';
      document.getElementById('itemScanner').focus();
    } else {
      showNotification('Item not found or out of stock!', 'error');
    }
  }
}

const fakeBarcodeMap = {
  'milk': '2',
  'apple': '1',
  'egg': '4',
  'bread': '3'
};

function initQuickButtons() {
  const quickContainer = document.getElementById('quickButtons');
  const quickItems = [
    { name: 'Milk 2L', id: '2' },
    { name: 'Apples kg', id: '1' },
    { name: 'Eggs 12pk', id: '4' },
    { name: 'Bread', id: '3' },
    { name: 'Chicken kg', id: '6' }
  ];
  
  quickItems.forEach(item => {
    const btn = document.createElement('button');
    btn.className = 'quick-btn';
    btn.innerHTML = `<i class="fas fa-${getIcon(item.name)}"></i> ${item.name}`;
    btn.onclick = () => addToCart(item.id, 1);
    quickContainer.appendChild(btn);
  });
}

function getIcon(name) {
  if (name.includes('Milk') || name.includes('Eggs') || name.includes('Yogurt')) return 'fa-milk-bottle';
  if (name.includes('Apple') || name.includes('Avocado')) return 'fa-apple-alt';
  if (name.includes('Bread')) return 'fa-bread-slice';
  if (name.includes('Chicken')) return 'fa-drumstick-bite';
  return 'fa-shopping-basket';
}

function addToCart(productId, qty = 1) {
  const product = products.find(p => p.id === productId);
  if (!product) {
    showNotification('Item not found', 'error');
    return;
  }

  const cartItem = cart.find(item => item.id === productId);
  const currentCartQty = cartItem ? cartItem.quantity : 0;
  if (product.quantity < currentCartQty + qty) {
    showNotification('Insufficient stock!', 'error');
    return;
  }
  
  if (cartItem) {
    cartItem.quantity += qty;
  } else {
    cart.push({ ...product, quantity: qty });
  }
  
  updateCartDisplay();
}

function updateCartDisplay() {
  const cartCount = document.getElementById('cartCount');
  const cartItems = document.getElementById('cartItems');
  const subtotalEl = document.getElementById('subtotal');
  const taxEl = document.getElementById('tax');
  const grandTotalEl = document.getElementById('grandTotal');
  
  cartCount.textContent = `(${cart.length})`;
  
  cartItems.innerHTML = cart.map(item => `
    <div class="cart-item">
      <div>
        <div class="cart-item-name">${item.name}</div>
        <div>₹${item.price.toFixed(2)} × ${item.quantity}</div>
      </div>
      <div class="cart-item-controls">
        <button class="qty-btn" onclick="changeQty('${item.id}', -1)">-</button>
        <span>${item.quantity}</span>
        <button class="qty-btn" onclick="changeQty('${item.id}', 1)">+</button>
        <button onclick="removeFromCart('${item.id}')" class="btn-delete" style="padding:0.3rem 0.8rem;font-size:0.8rem;">×</button>
      </div>
    </div>
  `).join('');
  
  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const tax = subtotal * 0.05;
  const grandTotal = subtotal + tax;
  
  subtotalEl.textContent = `₹${subtotal.toFixed(2)}`;
  taxEl.textContent = `₹${tax.toFixed(2)}`;
  grandTotalEl.textContent = `₹${grandTotal.toFixed(2)}`;
}

function changeQty(id, delta) {
  const cartItem = cart.find(item => item.id === id);
  const product = products.find(p => p.id === id);
  
  if (cartItem && product) {
    const newQty = cartItem.quantity + delta;
    if (newQty > 0 && newQty <= product.quantity) {
      cartItem.quantity = newQty;
      updateCartDisplay();
    }
  }
}

function removeFromCart(id) {
  cart = cart.filter(item => item.id !== id);
  updateCartDisplay();
}

function clearCart() {
  cart = [];
  updateCartDisplay();
}

async function checkout() {
  if (cart.length === 0) {
    showNotification('Cart is empty!', 'error');
    return;
  }
  
  // Process billing - reduce stock
  const customerName = document.getElementById('customerName').value || 'Customer';
  const customerPhone = document.getElementById('customerPhone').value || 'N/A';
  
  const updatePromises = cart.map(async cartItem => {
    const product = products.find(p => p.id === cartItem.id);
    if (product) {
      product.quantity -= cartItem.quantity;
      try {
        await fetch(`${API_BASE_URL}/products/${product.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            name: product.name,
            quantity: product.quantity,
            price: product.price,
            category: product.category
          })
        });
      } catch (error) {
        console.warn('Could not update backend inventory for', product.name, error);
      }
    }
  });
  await Promise.all(updatePromises);
  
  // Update global inventory
  updateStats();
  renderProducts();
  renderAlerts();
  
  // Generate receipt
  generateReceipt(customerName, customerPhone);
  
  // Clear cart
  cart = [];
  updateCartDisplay();
  
  // Focus scanner for next customer
  document.getElementById('itemScanner').focus();
  
  showNotification(`Checkout complete! Stock updated. Total: $${document.getElementById('grandTotal').textContent}`);
}

function generateReceipt(customerName, customerPhone) {
  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const tax = subtotal * 0.05;
  const total = subtotal + tax;
  const billId = 'BILL-' + Date.now();
  const date = new Date().toLocaleString();
  
  const receipt = `
    <div class="receipt">
      <div class="receipt-header">
        <h2><i class="fas fa-shopping-basket"></i> GroceryStock POS</h2>
        <p>Bill ID: ${billId}</p>
        <p>Date: ${date}</p>
      </div>
      <div class="receipt-customer">
        <p><strong>Customer:</strong> ${customerName}</p>
        <p><strong>Phone:</strong> ${customerPhone}</p>
      </div>
      <table class="receipt-items">
        <thead>
          <tr><th>Item</th><th>Qty</th><th>Price</th><th>Total</th></tr>
        </thead>
        <tbody>
          ${cart.map(item => `
            <tr>
              <td>${item.name}</td>
              <td>${item.quantity}</td>
              <td>$${item.price.toFixed(2)}</td>
              <td>$${(item.price * item.quantity).toFixed(2)}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
      <div class="receipt-totals">
        <div>Subtotal: $${subtotal.toFixed(2)}</div>
        <div>Tax (5%): $${tax.toFixed(2)}</div>
        <hr>
        <div class="receipt-total">Total: $${total.toFixed(2)}</div>
      </div>
      <div class="receipt-footer">
        <p>Thank you for shopping!</p>
        <p><small>GroceryStock POS System v1.0</small></p>
      </div>
    </div>
  `;
  
  document.getElementById('receiptContent').innerHTML = receipt;
  document.getElementById('receiptModal').style.display = 'block';
}

function printReceipt() {
  window.print();
  closeReceiptModal();
}

function closeReceiptModal() {
  document.getElementById('receiptModal').style.display = 'none';
}

// Alerts
async function renderAlerts() {
  const alertsList = document.getElementById('alertsList');
  
  try {
    const response = await fetch(`${API_BASE_URL}/products/alerts`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    
    const lowStockItems = response.ok ? await response.json() : products.filter(p => p.quantity < 10);
    
    if (lowStockItems.length === 0) {
      alertsList.innerHTML = '<div class="no-alerts">✅ All items in good stock!</div>';
      return;
    }
    
    alertsList.innerHTML = lowStockItems.map(item => `
    <div class="alert-card" onclick="showProductDetails(${JSON.stringify(item)})">
      <div class="alert-icon">
        <i class="fas fa-exclamation-triangle"></i>
      </div>
      <div class="alert-content">
        <h4>${item.name}</h4>
        <p>Stock: <strong>${item.quantity}</strong> | Reorder needed!</p>
      </div>
    </div>
  `).join('');
  } catch (error) {
    // Fallback to local products
    const lowStockItems = products.filter(p => p.quantity < 10);
    if (lowStockItems.length === 0) {
      alertsList.innerHTML = '<div class="no-alerts">✅ All items in good stock!</div>';
      return;
    }
    alertsList.innerHTML = lowStockItems.map(item => `
    <div class="alert-card" onclick="showProductDetails(${JSON.stringify(item)})"}>
      <div class="alert-icon">
        <i class="fas fa-exclamation-triangle"></i>
      </div>
      <div class="alert-content">
        <h4>${item.name}</h4>
        <p>Stock: <strong>${item.quantity}</strong> | Reorder needed!</p>
      </div>
    </div>
  `).join('');
  }
}
function markAllRead() {
  showNotification('All alerts marked as read!');
}

function clearLowStockProducts() {
  const lowStockProducts = products.filter(p => p.quantity <= 10);
  if (lowStockProducts.length === 0) {
    showNotification('No low stock products (≤10) to clear!', 'info');
    return;
  }
  
  if (confirm(`Clear ${lowStockProducts.length} products with stock ≤10?`)) {
    // Remove from local array
    products = products.filter(p => p.quantity > 10);
    
    // Also remove from backend if they exist
    lowStockProducts.forEach(async (product) => {
      try {
        await fetch(`${API_BASE_URL}/products/${product.id}`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` }
        });
      } catch (error) {
        console.log('Error deleting product from backend:', error);
      }
    });
    
    updateStats();
    renderProducts();
    renderAlerts();
    showNotification(`Cleared ${lowStockProducts.length} low stock products!`);
  }
}

function searchProducts() {
  renderProducts();
}

function showAddModal() {
  editingId = null;
  document.getElementById('modalTitle').textContent = 'Add Grocery Item';
  document.getElementById('productForm').reset();
  document.getElementById('pcategory').value = 'Fruits';
  document.getElementById('productModal').style.display = 'block';
}

function editProduct(id) {
  editingId = id;
  const product = products.find(p => p.id == id);
  document.getElementById('pname').value = product.name;
  document.getElementById('pqty').value = product.quantity;
  document.getElementById('pprice').value = product.price;
  document.getElementById('pcategory').value = product.category;
  document.getElementById('modalTitle').textContent = 'Edit Item';
  document.getElementById('productModal').style.display = 'block';
}

function closeModal() {
  document.getElementById('productModal').style.display = 'none';
}

document.getElementById('productForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const name = document.getElementById('pname').value;
  const quantity = parseInt(document.getElementById('pqty').value);
  const price = parseFloat(document.getElementById('pprice').value);
  const category = document.getElementById('pcategory').value;
  
  try {
    let response;
    if (editingId) {
      response = await fetch(`${API_BASE_URL}/products/${editingId}`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ name, quantity, price, category })
      });
    } else {
      response = await fetch(`${API_BASE_URL}/products`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ name, quantity, price, category })
      });
    }
    
    if (response.ok) {
      closeModal();
      showNotification(editingId ? 'Item updated!' : 'New item added!');
      loadProducts();
      updateStats();
      renderProducts();
      renderAlerts();
    } else {
      alert('Failed to save product');
    }
  } catch (error) {
    alert('Error saving product');
  }
});

async function deleteProduct(id) {
  if (confirm('Delete this item?')) {
    try {
      const response = await fetch(`${API_BASE_URL}/products/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        showNotification('Item deleted!');
        loadProducts();
        updateStats();
        renderProducts();
        renderAlerts();
      } else {
        alert('Failed to delete product');
      }
    } catch (error) {
      alert('Error deleting product');
    }
  }
}

// Notifications
function showNotification(message, type = 'success') {
  const toast = document.createElement('div');
  toast.className = `toast-notification ${type}`;
  toast.textContent = message;
  toast.style.cssText = `
    position: fixed;
    top: 100px;
    right: 20px;
    background: ${type === 'error' ? '#ff7675' : '#00b894'};
    color: white;
    padding: 1rem 2rem;
    border-radius: 10px;
    box-shadow: 0 10px 30px rgba(0,0,0,0.3);
    z-index: 5000;
    font-weight: 500;
    animation: slideIn 0.4s ease-out;
  `;
  document.body.appendChild(toast);
  
  setTimeout(() => toast.remove(), 4000);
}

// Chart initialization
function initChart() {
  const ctx = document.getElementById('stockChart');
  if (!ctx) return;
  
  if (chart) {
    chart.destroy();
  }
  
  const categories = [...new Set(products.map(p => p.category))];
  const data = categories.map(cat => 
    products.filter(p => p.category === cat).reduce((sum, p) => sum + p.quantity, 0)
  );
  
  chart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: categories,
      datasets: [{
        label: 'Stock Quantity',
        data: data,
        backgroundColor: 'rgba(54, 162, 235, 0.6)',
        borderColor: 'rgba(54, 162, 235, 1)',
        borderWidth: 1
      }]
    },
    options: {
      responsive: true,
      scales: {
        y: {
          beginAtZero: true
        }
      }
    }
  });
}

// Responsive & Utils
window.onclick = (e) => {
  const modals = document.querySelectorAll('.modal');
  modals.forEach(modal => {
    if (e.target === modal) modal.style.display = 'none';
  });
};

// Auto demo load
setTimeout(() => showSection('billing'), 500);
