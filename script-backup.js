const CART_KEY = "chopnow_cart";

function getCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY)) || [];
  } catch {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

function money(amount) {
  return "GH₵" + Number(amount).toFixed(2);
}

// Add food to the cart on the restaurant page.
document.querySelectorAll(".add-to-cart").forEach(button => {
  button.addEventListener("click", () => {
    const name = button.dataset.name;
    const price = Number(button.dataset.price);
    const restaurant = button.dataset.restaurant;

    if (!name || !Number.isFinite(price) || price <= 0 || !restaurant) {
      alert("This menu item is not set up correctly.");
      return;
    }

    let cart = getCart();

    if (cart.length && cart[0].restaurant !== restaurant) {
      const replace = confirm(
        "Your cart contains food from another restaurant. Clear it and add this meal?"
      );

      if (!replace) return;
      cart = [];
    }

    const existing = cart.find(item => item.name === name);

    if (existing) {
      existing.quantity += 1;
    } else {
      cart.push({
        name,
        price,
        restaurant,
        quantity: 1
      });
    }

    saveCart(cart);
    alert(name + " added to your cart.");
  });
});

// Show the order summary on the checkout page.
function renderCheckout() {
  const form = document.getElementById("checkoutForm");
  if (!form) return;

  const cart = getCart();
  const empty = document.getElementById("emptyCheckout");
  const content = document.getElementById("checkoutContent");

  if (!cart.length) {
    empty.hidden = false;
    content.hidden = true;
    return;
  }

  empty.hidden = true;
  content.hidden = false;

  document.getElementById("checkoutRestaurant").textContent =
    "Restaurant: " + cart[0].restaurant;

  const itemsContainer = document.getElementById("checkoutItems");
  itemsContainer.innerHTML = "";

  let total = 0;

  cart.forEach(item => {
    const lineTotal = item.price * item.quantity;
    total += lineTotal;

    const row = document.createElement("div");
    row.className = "checkout-item";

    const description = document.createElement("div");
    const itemName = document.createElement("strong");
    itemName.textContent = item.name;

    const quantity = document.createElement("small");
    quantity.textContent = "Quantity: " + item.quantity;

    description.append(itemName, quantity);

    const price = document.createElement("strong");
    price.textContent = money(lineTotal);

    row.append(description, price);
    itemsContainer.appendChild(row);
  });

  document.getElementById("checkoutTotal").textContent = money(total);
}

// Switch between delivery and pickup.
const orderTypeInputs = document.querySelectorAll('input[name="orderType"]');

function updateOrderType() {
  const selected = document.querySelector('input[name="orderType"]:checked');
  if (!selected) return;

  const delivery = selected.value === "Delivery";
  const deliveryFields = document.getElementById("deliveryFields");
  const pickupMessage = document.getElementById("pickupMessage");

  if (!deliveryFields || !pickupMessage) return;

  deliveryFields.hidden = !delivery;
  pickupMessage.hidden = delivery;

  document.getElementById("region").required = delivery;
  document.getElementById("town").required = delivery;
  document.getElementById("deliveryAddress").required = delivery;
}

orderTypeInputs.forEach(input => {
  input.addEventListener("change", updateOrderType);
});

updateOrderType();
renderCheckout();

// Save a demonstration order when the customer submits checkout.
const checkoutForm = document.getElementById("checkoutForm");

if (checkoutForm) {
  checkoutForm.addEventListener("submit", event => {
    event.preventDefault();

    const cart = getCart();

    if (!cart.length) {
      alert("Your cart is empty.");
      return;
    }

    const formData = new FormData(checkoutForm);
    const orderType = formData.get("orderType");
    const paymentMethod = formData.get("paymentMethod");

    const order = {
      reference: "CN-" + Date.now().toString().slice(-8),
      customerName: formData.get("customerName"),
      customerPhone: formData.get("customerPhone"),
      orderType,
      region: orderType === "Delivery" ? formData.get("region") : "",
      town: orderType === "Delivery" ? formData.get("town") : "",
      address: orderType === "Delivery" ? formData.get("deliveryAddress") : "",
      paymentMethod,
      restaurant: cart[0].restaurant,
      items: cart,
      total: cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
      createdAt: new Date().toISOString(),
      status: "Demo order received"
    };

    const orders = JSON.parse(localStorage.getItem("chopnow_orders") || "[]");
    orders.push(order);
    localStorage.setItem("chopnow_orders", JSON.stringify(orders));

    // Clear the cart after saving the demonstration order.
    saveCart([]);

    document.getElementById("checkoutContent").hidden = true;
    document.getElementById("orderSuccess").hidden = false;
    document.getElementById("orderReference").textContent =
      "Reference: " + order.reference;

    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}