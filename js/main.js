/**
 * ShopTest — Cart + Checkout + dataLayer
 * E-commerce Demo Site for GTM Course
 */
window.dataLayer = window.dataLayer || [];

// ===== Product Catalog =====
var products = {
  'p1': { id: 'p1', name: 'Wireless Earbuds Pro', price: 49.99, category: 'Electronics' },
  'p2': { id: 'p2', name: 'Smart Watch Band', price: 29.99, category: 'Accessories' },
  'p3': { id: 'p3', name: 'USB-C Fast Charger 65W', price: 19.99, category: 'Electronics' },
  'p4': { id: 'p4', name: 'Phone Stand Holder', price: 12.99, category: 'Accessories' }
};

// ===== Cart State =====
var cart = JSON.parse(sessionStorage.getItem('shop_cart') || '[]');

function saveCart() {
  sessionStorage.setItem('shop_cart', JSON.stringify(cart));
  updateCartUI();
}

function cartItemCount() {
  return cart.reduce(function(sum, item) { return sum + item.qty; }, 0);
}

function cartTotal() {
  return cart.reduce(function(sum, item) { return sum + (item.qty * item.price); }, 0);
}

// ===== Add to Cart =====
function addToCart(productId) {
  var p = products[productId];
  var existing = cart.filter(function(item) { return item.id === productId; })[0];
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ id: p.id, name: p.name, price: p.price, category: p.category, qty: 1, image: p.image });
  }
  saveCart();

  // dataLayer: add_to_cart
  window.dataLayer.push({
    event: 'add_to_cart',
    ecommerce: {
      currency: 'USD',
      value: p.price,
      items: [{ item_id: p.id, item_name: p.name, price: p.price, item_category: p.category, quantity: 1 }]
    }
  });

  // Visual feedback
  var btn = document.querySelector('[data-add="' + productId + '"]');
  if (btn) {
    btn.textContent = '✓ Added';
    btn.classList.add('btn-outline');
    btn.classList.remove('btn-primary');
    setTimeout(function() {
      btn.textContent = 'Add to Cart';
      btn.classList.add('btn-primary');
      btn.classList.remove('btn-outline');
    }, 1200);
  }
}

// ===== Remove from Cart =====
function removeFromCart(productId) {
  var p = products[productId];
  cart = cart.filter(function(item) { return item.id !== productId; });
  saveCart();

  window.dataLayer.push({
    event: 'remove_from_cart',
    ecommerce: {
      currency: 'USD',
      items: [{ item_id: p.id, item_name: p.name, price: p.price, item_category: p.category }]
    }
  });
}

// ===== Cart UI =====
function updateCartUI() {
  var count = cartItemCount();
  document.getElementById('cart-count').textContent = count;
  document.getElementById('cart-count').style.display = count > 0 ? 'flex' : 'none';

  var itemsEl = document.getElementById('cart-items');
  var totalEl = document.getElementById('cart-total');
  var emptyEl = document.getElementById('cart-empty-msg');

  if (cart.length === 0) {
    itemsEl.innerHTML = '';
    emptyEl.style.display = 'block';
    totalEl.textContent = '$0.00';
    return;
  }

  emptyEl.style.display = 'none';
  var html = '';
  cart.forEach(function(item) {
    html += '<div class="cart-item">' +
      '<div class="cart-item-info">' +
      '<h4>' + item.name + '</h4>' +
      '<span class="price">$' + item.price.toFixed(2) + ' × ' + item.qty + '</span>' +
      '</div>' +
      '<button class="cart-item-remove t-cart-remove" onclick="removeFromCart(\'' + item.id + '\')">Remove</button>' +
      '</div>';
  });
  itemsEl.innerHTML = html;
  totalEl.textContent = '$' + cartTotal().toFixed(2);
}

// ===== Cart Panel =====
function openCart() {
  document.getElementById('cart-overlay').classList.add('open');
  document.getElementById('cart-panel').classList.add('open');
  window.dataLayer.push({ event: 'view_cart' });
}
function closeCart() {
  document.getElementById('cart-overlay').classList.remove('open');
  document.getElementById('cart-panel').classList.remove('open');
}

// ===== Checkout =====
function openCheckout() {
  if (cart.length === 0) return alert('Your cart is empty.');
  closeCart();
  document.getElementById('checkout-modal').classList.add('open');

  window.dataLayer.push({
    event: 'begin_checkout',
    ecommerce: {
      currency: 'USD',
      value: cartTotal(),
      items: cart.map(function(item) {
        return { item_id: item.id, item_name: item.name, price: item.price, item_category: item.category, quantity: item.qty };
      })
    }
  });
}

function closeCheckout() {
  document.getElementById('checkout-modal').classList.remove('open');
}

// ===== Place Order =====
document.addEventListener('DOMContentLoaded', function() {
  updateCartUI();

  var checkoutForm = document.getElementById('checkout-form');
  if (checkoutForm) {
    checkoutForm.addEventListener('submit', function(e) {
      e.preventDefault();
      var name = checkoutForm.querySelector('[name="name"]').value;
      var email = checkoutForm.querySelector('[name="email"]').value;
      var phone = checkoutForm.querySelector('[name="phone"]').value;
      var orderValue = cartTotal();
      var orderItems = cart.map(function(item) {
        return { item_id: item.id, item_name: item.name, price: item.price, item_category: item.category, quantity: item.qty };
      });

      // dataLayer: purchase
      window.dataLayer.push({
        event: 'purchase',
        ecommerce: {
          transaction_id: 'TXN' + Date.now(),
          value: orderValue,
          currency: 'USD',
          items: orderItems,
          user_data: { name: name, email: email, phone: phone }
        }
      });

      // Clear cart
      cart = [];
      saveCart();

      // Show confirmation
      closeCheckout();
      document.getElementById('confirmation').classList.add('open');
      document.getElementById('order-id').textContent = 'TXN' + Date.now().toString(36).toUpperCase();
      document.getElementById('conf-value').textContent = '$' + orderValue.toFixed(2);

      // Scroll to confirmation
      document.getElementById('confirmation').scrollIntoView({ behavior: 'smooth' });
    });
  }

  // Overlay click to close cart
  document.getElementById('cart-overlay').addEventListener('click', closeCart);
});
