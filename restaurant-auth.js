const loginForm = document.getElementById("restaurantLoginForm");
const registerForm = document.getElementById("restaurantRegisterForm");

async function sendAuthRequest(url, data) {
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    credentials: "same-origin",
    body: JSON.stringify(data)
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Something went wrong.");
  }

  return result;
}

function showMessage(element, message, success = false) {
  if (!element) return;

  element.textContent = message;
  element.style.color = success ? "#16803c" : "#d32636";
}

// RESTAURANT REGISTRATION
if (registerForm) {
  registerForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const button = registerForm.querySelector('button[type="submit"]');
    const message = document.getElementById("registerMessage");

    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    if (password.length < 12 || password.length > 128) {
      showMessage(message, "Password must be between 12 and 128 characters.");
      return;
    }

    if (password !== confirmPassword) {
      showMessage(message, "Your passwords do not match.");
      return;
    }

    const data = {
      name: document.getElementById("restaurantName").value.trim(),
      email: document.getElementById("email").value.trim(),
      phone: document.getElementById("phone").value.trim(),
      region: document.getElementById("region").value,
      city: document.getElementById("city").value.trim(),
      address: document.getElementById("address").value.trim(),
      deliveryFee: document.getElementById("deliveryFee").value,
      password,
      confirmPassword
    };

    button.disabled = true;
    button.textContent = "Submitting...";
    showMessage(message, "");

    try {
      const result = await sendAuthRequest(
        "/api/restaurant/register",
        data
      );

      showMessage(
        message,
        result.message || "Registration submitted. Await approval.",
        true
      );

      registerForm.reset();

    } catch (error) {
      showMessage(message, error.message);
    } finally {
      button.disabled = false;
      button.textContent = "Register Restaurant";
    }
  });
}

// RESTAURANT LOGIN
if (loginForm) {
  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const button = document.getElementById("loginButton");
    const message = document.getElementById("loginMessage");

    const data = {
      email: document.getElementById("email").value.trim(),
      password: document.getElementById("password").value
    };

    button.disabled = true;
    button.textContent = "Signing in...";
    showMessage(message, "");

    try {
      await sendAuthRequest("/api/restaurant/login", data);

      showMessage(message, "Login successful. Opening dashboard...", true);

      window.location.href = "/dashboard/";

    } catch (error) {
      showMessage(message, error.message);
    } finally {
      button.disabled = false;
      button.textContent = "Sign In";
    }
  });
}