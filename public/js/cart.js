import { apiRequest } from "./api.js";
import { showToast } from "./toast.js";
import { escapeHtml } from "./escape.js";

async function loadCart() {
  const res = await apiRequest("/cart");
  const tbody = document.getElementById("cart-items");
  const emptyMsg = document.getElementById("cart-empty-message");
  const totalSpan = document.getElementById("cart-total");

  if (res.status === 401) {
    window.location.href = "/login";
    return;
  }

  if (!res.ok) { showToast(res.message || "Could not load your cart.", "error"); return; }
  const checkoutBtn = document.getElementById("checkout-btn");
  if (!res.cart || res.cart.length === 0) {
    checkoutBtn.disabled = true;
    tbody.innerHTML = "";
    emptyMsg.style.display = "flex";
    totalSpan.textContent = "0";
    return;
  }

  emptyMsg.style.display = "none";

  let total = 0;
  let hasIssues = false;
  tbody.innerHTML = res.cart
    .map((item) => {
      const isUnavailable = item.available === false;
      const isOutOfStock = !isUnavailable && item.stock === 0;
      const exceedsStock = !isUnavailable && item.stock > 0 && item.quantity > item.stock;
      if (isUnavailable || isOutOfStock || exceedsStock) hasIssues = true;

      const subtotal = isUnavailable ? 0 : item.price * item.quantity;
      if (!isUnavailable) total += subtotal;

      let statusNote = "";
      if (isUnavailable) statusNote = `<span class="cart-item-note">Unavailable — removed from store</span>`;
      else if (isOutOfStock) statusNote = `<span class="cart-item-note">Out of stock</span>`;
      else if (exceedsStock) statusNote = `<span class="cart-item-note">Only ${Number(item.stock)} left in stock</span>`;

      return `
      <tr class="${isUnavailable ? "cart-row-unavailable" : ""}">
        <td data-label="Product">${escapeHtml(item.name)}${statusNote}</td>
        <td data-label="Price">${isUnavailable ? "—" : `₹${escapeHtml(item.price)}`}</td>
        <td data-label="Quantity">
          <input type="number" class="qty-input" data-id="${Number(item.id)}"
                 value="${Number(item.quantity)}" min="1" max="${Math.max(1, Number(item.stock) || 1)}" ${isUnavailable || isOutOfStock ? "disabled" : ""}>
        </td>
        <td data-label="Subtotal">${isUnavailable ? "Unavailable" : `₹${subtotal}`}</td>
        <td data-label=""><button class="remove-btn" data-id="${Number(item.id)}">Remove</button></td>
      </tr>
    `;
    })
    .join("");

  totalSpan.textContent = total;
  checkoutBtn.disabled = hasIssues;

  document.querySelectorAll(".qty-input").forEach((input) => {
    input.addEventListener("change", () =>
      updateQuantity(input.dataset.id, input.value),
    );
  });

  document.querySelectorAll(".remove-btn").forEach((btn) => {
    btn.addEventListener("click", () => removeItem(btn.dataset.id));
  });
}

async function updateQuantity(itemId, quantity) {
  const res = await apiRequest("/cart/update", "PUT", {
    itemId: Number(itemId),
    quantity: Number(quantity),
  });

  if (!res.ok) {
    showToast(res.message || "Could not update quantity.", "error");
  }
  loadCart();
}

async function removeItem(itemId) {
  const res = await apiRequest(`/cart/remove/${itemId}`, "DELETE");

  if (!res.ok) {
    showToast(res.message || "Could not remove item.", "error");
  }
  loadCart();
}

async function checkout() {
  const button = document.getElementById("checkout-btn");
  button.disabled = true;
  const res = await apiRequest("/orders", "POST");

  if (res.ok) {
    showToast("Order placed successfully.", "success");
    setTimeout(() => {
      window.location.href = "/orders";
    }, 700);
  } else {
    showToast(res.message || "Could not place order.", "error");
    button.disabled = false;
    loadCart();
  }
}

document.addEventListener("DOMContentLoaded", () => {
  loadCart();
  document.getElementById("checkout-btn").addEventListener("click", checkout);
});
