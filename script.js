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

const RESTAURANTS = {
  "golden-spoon": {
    name: "Golden Spoon",
    location: "📍 Accra, Greater Accra",
    cuisine: "Ghanaian food · Local meals",
    banner: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=1400",
    menu: [
      { id: 101, name: "Jollof Rice", description: "Delicious Ghanaian-style jollof rice.", price: 65, image: "https://images.unsplash.com/photo-1633945274405-b6c8069047b0?w=700" },
      { id: 102, name: "Waakye", description: "Traditional waakye with tasty accompaniments.", price: 45, image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=700" },
      { id: 103, name: "Fried Rice", description: "Freshly prepared fried rice.", price: 55, image: "https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=700" }
    ]
  },
  "pizza-house": {
    name: "Pizza House",
    location: "📍 Accra, Greater Accra",
    cuisine: "Pizza · Fast food",    banner: "images/pz 1.jpg",
    menu: [
      { id: 201, name: "Margherita Pizza", description: "Classic tomato, mozzarella and basil.", price: 70, image: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=700" },
      { id: 202, name: "Pepperoni Pizza", description: "Pepperoni with melted cheese.", price: 85, image: "https://images.unsplash.com/photo-1628840042765-356cda07504e?w=700" },
      { id: 203, name: "Chicken Pizza", description: "Grilled chicken, cheese and herbs.", price: 90, image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=700" }
    ]
  },
  "chicken-republic": {
    name: "Chicken Republic",
    location: "📍 Kumasi, Ashanti",
    cuisine: "Chicken · Fast food",
    banner: "https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?w=1400",
    menu: [
      { id: 301, name: "Fried Chicken", description: "Crispy seasoned fried chicken.", price: 60, image: "https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?w=700" },
      { id: 302, name: "Chicken Burger", description: "Chicken burger with fresh vegetables.", price: 50, image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=700" },
      { id: 303, name: "Chicken Wings", description: "Hot and savoury chicken wings.", price: 55, image: "https://images.unsplash.com/photo-1527477396000-e27163b481c2?w=700" }
    ]
  }
};

function renderRestaurantPage() {
  const menuContainer = document.getElementById("restaurantMenu");
  if (!menuContainer) return;

  const slug = new URLSearchParams(window.location.search).get("restaurant");
  const restaurant = RESTAURANTS[slug] || RESTAURANTS["golden-spoon"];

  document.title = restaurant.name + " | ChopNow";
  document.getElementById("restaurantName").textContent = restaurant.name;
  document.getElementById("restaurantLocation").textContent = restaurant.location;
  document.getElementById("restaurantCuisine").textContent = restaurant.cuisine;

  const banner = document.getElementById("restaurantBanner");
  banner.src = restaurant.banner;
  banner.alt = "Food served at " + restaurant.name;

  menuContainer.innerHTML = "";

  restaurant.menu.forEach(item => {
    const card = document.createElement("article");
    card.className = "menu-card";

    const image = document.createElement("img");
    image.src = item.image;
    image.alt = item.name;

    const info = document.createElement("div");
    info.className = "menu-info";

    const name = document.createElement("h3");
    name.textContent = item.name;

    const description = document.createElement("p");
    description.textContent = item.description;

    const price = document.createElement("strong");
    price.textContent = money(item.price);

    const button = document.createElement("button");
    button.className = "primary-btn add-to-cart";
    button.textContent = "Add to Cart";
    button.dataset.id = item.id;
    button.dataset.name = item.name;
    button.dataset.price = item.price;
    button.dataset.restaurant = restaurant.name;

    info.append(name, description, price, button);
    card.append(image, info);
    menuContainer.appendChild(card);
  });

  bindAddToCartButtons();
}

// Add meals to cart.
function bindAddToCartButtons() {
  document.querySelectorAll(".add-to-cart").forEach(button => {
    button.addEventListener("click", () => {
      const menuItemId = Number(button.dataset.id);
      const name = button.dataset.name;
      const price = Number(button.dataset.price);
      const restaurant = button.dataset.restaurant;

      if (
        !Number.isInteger(menuItemId) ||
        menuItemId <= 0 ||
        !name ||
        !Number.isFinite(price) ||
        price <= 0 ||
        !restaurant
      ) {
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

      const existing = cart.find(
        item => item.menuItemId === menuItemId &&
          item.restaurant === restaurant
      );

      if (existing) {
        existing.quantity += 1;
      } else {
        cart.push({
          menuItemId,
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
}

renderRestaurantPage();

// Display checkout summary.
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
const orderTypeInputs = document.querySelectorAll(
  'input[name="orderType"]'
);

function updateOrderType() {
  const selected = document.querySelector(
    'input[name="orderType"]:checked'
  );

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

// Submit the order to the ChopNow backend.
const checkoutForm = document.getElementById("checkoutForm");

if (checkoutForm) {
  checkoutForm.addEventListener("submit", async event => {
    event.preventDefault();

    const cart = getCart();

    if (!cart.length) {
      alert("Your cart is empty.");
      return;
    }

    const formData = new FormData(checkoutForm);
    const orderType = formData.get("orderType");

    const order = {
      customerName: formData.get("customerName"),
      customerPhone: formData.get("customerPhone"),
      orderType,
      region: orderType === "Delivery" ? formData.get("region") : "",
      town: orderType === "Delivery" ? formData.get("town") : "",
      address: orderType === "Delivery"
        ? formData.get("deliveryAddress")
        : "",
      paymentMethod: formData.get("paymentMethod"),
      items: cart.map(item => ({
        menuItemId: item.menuItemId,
        quantity: item.quantity
      }))
    };

    const submitButton = checkoutForm.querySelector(
      'button[type="submit"]'
    );

    submitButton.disabled = true;
    submitButton.textContent = "Submitting order...";

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(order)
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Could not submit your order."
        );
      }

      // Clear cart only after the database confirms success.
      saveCart([]);

      document.getElementById("checkoutContent").hidden = true;

      const success = document.getElementById("orderSuccess");
      success.hidden = false;

      document.getElementById("orderReference").textContent =
        "Reference: " + result.orderReference;

      const messages = success.querySelectorAll("p");

      messages[0].textContent =
        "Your order has been saved in the ChopNow database.";

      messages[2].textContent =
        "Payment is still pending. This test does not collect money or notify the restaurant.";

      window.scrollTo({ top: 0, behavior: "smooth" });

    } catch (error) {
      alert(error.message);

    } finally {
      submitButton.disabled = false;
      submitButton.textContent = "Place Demo Order";
    }
  });
}