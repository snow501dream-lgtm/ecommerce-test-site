/**
 * ShopTest — Direct Buy Flow + dataLayer
 * E-commerce Demo for GTM Course
 */
window.dataLayer = window.dataLayer || [];

// Product catalog
var products = {
  'p1': { id: 'p1', name: 'Wireless Earbuds Pro', price: 49.99, category: 'Electronics' },
  'p2': { id: 'p2', name: 'Smart Watch Band',       price: 29.99, category: 'Accessories' },
  'p3': { id: 'p3', name: 'USB-C Fast Charger 65W', price: 19.99, category: 'Electronics' },
  'p4': { id: 'p4', name: 'Phone Stand Holder',      price: 12.99, category: 'Accessories' }
};

// Current order being placed
var currentOrder = null;

// ===== Buy Now — open checkout directly =====
function buyNow(productId) {
  var p = products[productId];
  if (!p) return;

  currentOrder = {
    items: [{ item_id: p.id, item_name: p.name, price: p.price, item_category: p.category, quantity: 1 }],
    value: p.price
  };

  // dataLayer: add_to_cart (for tracking completeness)
  window.dataLayer.push({
    event: 'add_to_cart',
    ecommerce: {
      currency: 'USD',
      value: p.price,
      items: currentOrder.items
    }
  });

  // Open checkout
  document.getElementById('checkout-modal').classList.add('open');

  // dataLayer: begin_checkout
  window.dataLayer.push({
    event: 'begin_checkout',
    ecommerce: {
      currency: 'USD',
      value: currentOrder.value,
      items: currentOrder.items
    }
  });
}

// ===== Close Checkout =====
function closeCheckout() {
  document.getElementById('checkout-modal').classList.remove('open');
}

// ===== Place Order =====
document.addEventListener('DOMContentLoaded', function () {

  var checkoutForm = document.getElementById('checkout-form');
  if (checkoutForm) {
    checkoutForm.addEventListener('submit', function (e) {
      e.preventDefault();

      if (!currentOrder) {
        alert('Please select a product first.');
        return;
      }

      var name  = checkoutForm.querySelector('[name="name"]').value;
      var email = checkoutForm.querySelector('[name="email"]').value;
      var phone = checkoutForm.querySelector('[name="phone"]').value;
      var txnId = 'TXN' + Date.now().toString(36).toUpperCase();

      // dataLayer: purchase
      window.dataLayer.push({
        event: 'purchase',
        ecommerce: {
          transaction_id: txnId,
          value: currentOrder.value,
          currency: 'USD',
          items: currentOrder.items,
          user_data: { name: name, email: email, phone: phone }
        }
      });

      // Save value before clearing
      var orderValue = currentOrder.value;

      // Show confirmation
      closeCheckout();
      currentOrder = null;
      checkoutForm.reset();

      document.getElementById('confirmation').classList.add('open');
      document.getElementById('order-id').textContent = txnId;
      document.getElementById('conf-value').textContent = '$' + orderValue.toFixed(2);

      document.getElementById('confirmation').scrollIntoView({ behavior: 'smooth' });
    });
  }
});
