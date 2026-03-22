// ============================================================
//  Thrift Vault— script.js
//  Covers: DOM manipulation, arrays, objects, localStorage,
//  event handling, search, filtering, cart, and error handling
// ============================================================

const site_name = "Thrift Vault";


// ============================================================
// 1. PRODUCT DATA  — stored as an array of objects
// ============================================================
const products = [
  { id: 1,  name: "MacBook Pro 14\"", price: 1299, category: "Electronics",  image: "images/laptop.jpg"},
  { id: 2,  name: "Samsung Galaxy S24", price: 799, category: "Electronics",  image: "images/𝚂𝚊𝚖𝚜𝚞𝚗𝚐 𝚐𝚊𝚕𝚊𝚡𝚢.jpg"},
  { id: 3,  name: "Sony Noise-Cancelling Headphones", price: 249, category: "Electronics", image: "images/airforce.jpg"},
  { id: 4,  name: "4K Smart TV 55\"", price: 599, category: "Electronics", image: "images/hp.avif"  },
  { id: 5,  name: "Leather Sneakers", price: 89,  category: "Fashion", image: "images/shoes.jpg"},
  { id: 6,  name: "Classic Denim Jacket", price: 65,  category: "Fashion", image: "images/scaff.jpg"},
  { id: 7,  name: "Silk Evening Dress", price: 120, category: "Fashion", image: "images/jumper.jpg"},
  { id: 8,  name: "Baseball Cap", price: 25,  category: "Fashion", image: "images/shirt.jpg"},
  { id: 9,  name: "JavaScript: The Good Parts", price: 35,  category: "Books", image: "images/books.avif"},
  { id: 10, name: "Clean Code", price: 42,  category: "Books", image: "images/novel.avif"},
  { id: 11, name: "The Pragmatic Programmer", price: 38,  category: "Books", image: "images/read.avif"},
  { id: 12, name: "Coffee Maker Deluxe", price: 75,  category: "Home", image: "images/download (14).jpg"},
  { id: 13, name: "Ergonomic Office Chair", price: 320, category: "Home", image: "images/download (15).jpg"},
  { id: 14, name: "Indoor Plant Set", price: 45,  category: "Home", image: "images/download (17).jpg"},
];


// ============================================================
// 2. CART HELPERS — read/write using localStorage
// ============================================================

/**
 * Retrieves the cart from localStorage.
 * Uses try...catch to handle any JSON parse errors (Feature 10).
 * @returns {Array} array of cart item objects
 */
function getCart() {
  try {
    // Attempt to parse the stored cart data
    const stored = localStorage.getItem("ThriftVault_cart");
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    // If localStorage data is corrupted, reset it and return empty cart
    console.error("Error reading cart from localStorage:", error);
    localStorage.removeItem("ThriftVault_cart");
    return [];
  }
}

/**
 * Saves the cart array back into localStorage.
 * @param {Array} cart - the cart array to persist
 */
function saveCart(cart) {
  try {
    // Convert the cart array to a JSON string and store it
    localStorage.setItem("ThriftVault_cart", JSON.stringify(cart));
  } catch (error) {
    console.error("Error saving cart to localStorage:", error);
  }
}

/**
 * Returns the total number of items in the cart (sum of quantities).
 * @returns {number}
 */
function getCartCount() {
  const cart = getCart();
  // Use reduce to sum up all item quantities
  return cart.reduce((total, item) => total + item.quantity, 0);
}

/**
 * Updates the cart count badge shown in the navbar on ALL pages.
 * Uses getElementById to target the DOM element (Feature: DOM manipulation).
 */
function updateCartCountDisplay() {
  const countEl = document.getElementById("cart-count");
  if (countEl) {
    countEl.textContent = getCartCount();
  }
}


// ============================================================
// 3. HOME PAGE — Dynamic Product Display + Search + Filter
// ============================================================

/**
 * Creates a single product card element using DOM manipulation.
 * Demonstrates: createElement(), appendChild(), addEventListener()
 * @param {Object} product - the product object
 * @returns {HTMLElement} the card element
 */
function createProductCard(product) {
  // Create the outer card div
  const card = document.createElement("div");
  card.classList.add("product-card");

  // Create the image section
  const imgDiv = document.createElement("div");
  imgDiv.classList.add("product-img");

  if (product.image) {
    const img = document.createElement("img");
    img.src = product.image;
    img.alt = product.name;
    img.classList.add("product-img-media");
    imgDiv.appendChild(img);
  } else {
    imgDiv.textContent = "No image available";
    imgDiv.style.color = "var(--muted)";
    imgDiv.style.fontSize = "0.9rem";
    imgDiv.style.textAlign = "center";
    imgDiv.style.padding = "0.8rem";
  }

  // Create the body section
  const body = document.createElement("div");
  body.classList.add("product-body");

  // Category label
  const category = document.createElement("span");
  category.classList.add("product-category");
  category.textContent = product.category;

  // Product name
  const name = document.createElement("h3");
  name.classList.add("product-name");
  name.textContent = product.name;

  // Price
  const price = document.createElement("p");
  price.classList.add("product-price");
  price.textContent = "Ugx" + product.price.toLocaleString();

  // Add to Cart button
  const btn = document.createElement("button");
  btn.classList.add("btn-add-cart");
  btn.textContent = "Add to Cart";

  // Attach click event listener to the Add to Cart button
  btn.addEventListener("click", function () {
    addToCart(product.id);
  });

  // Assemble the body
  body.appendChild(category);
  body.appendChild(name);
  body.appendChild(price);
  body.appendChild(btn);

  // Assemble the full card
  card.appendChild(imgDiv);
  card.appendChild(body);

  return card;
}

/**
 * Renders products into the #product-grid element.
 * Filters by the currently selected category and search query.
 * Demonstrates: innerHTML, querySelector, appendChild
 */
function renderProducts() {
  const grid = document.getElementById("product-grid");
  const noResults = document.getElementById("no-results");

  if (!grid) return; // Only runs on index.html

  // Get the active filter category
  const activeFilter = document.querySelector(".filter-btn.active");
  const selectedCategory = activeFilter ? activeFilter.dataset.category : "All";

  // Get the current search query (trimmed + lowercased for comparison)
  const searchInput = document.getElementById("search-input");
  const query = searchInput ? searchInput.value.trim().toLowerCase() : "";

  // Filter the products array
  const filtered = products.filter(function (product) {
    // Check if the product matches the selected category
    const matchesCategory = selectedCategory === "All" || product.category === selectedCategory;

    // Check if the product name includes the search query
    const matchesSearch = product.name.toLowerCase().includes(query);

    return matchesCategory && matchesSearch;
  });

  // Clear the current grid before re-rendering
  grid.innerHTML = "";

  if (filtered.length === 0) {
    // Show "no results" message if nothing matched
    noResults.classList.remove("hidden");
  } else {
    noResults.classList.add("hidden");
    // Create and append a card for each filtered product
    filtered.forEach(function (product) {
      const card = createProductCard(product);
      grid.appendChild(card);
    });
  }
}

/**
 * Adds a product to the cart (or increases its quantity if already there).
 * Shows a toast notification after adding.
 * @param {number} productId
 */
function addToCart(productId) {
  try {
    const cart = getCart();

    // Find if the product is already in the cart
    const existingItem = cart.find(function (item) {
      return item.id === productId;
    });

    if (existingItem) {
      // If already in cart, increase quantity
      existingItem.quantity += 1;
    } else {
      // Otherwise find the product details and add it as a new cart item
      const product = products.find(function (p) { return p.id === productId; });
      if (!product) throw new Error("Product not found: ID " + productId);

      cart.push({
        id:       product.id,
        name:     product.name,
        price:    product.price,
        image:    product.image,
        quantity: 1
      });
    }

    // Persist the updated cart
    saveCart(cart);

    // Update the cart badge in the navbar
    updateCartCountDisplay();

    // Show toast feedback
    showToast("🛒  " + (products.find(p => p.id === productId)?.name || "Item") + " added to cart!");

  } catch (error) {
    // Handle any unexpected errors gracefully (Feature 10)
    console.error("Error adding item to cart:", error);
    showToast("⚠️ Could not add item. Please try again.");
  }
}

/**
 * Displays a temporary toast notification at the bottom-right.
 * @param {string} message
 */
function showToast(message) {
  const toast = document.getElementById("toast");
  if (!toast) return;

  toast.textContent = message;
  toast.classList.remove("hidden");
  toast.classList.add("show");

  // Auto-hide after 2.5 seconds
  setTimeout(function () {
    toast.classList.remove("show");
    setTimeout(function () { toast.classList.add("hidden"); }, 300);
  }, 2500);
}

/**
 * Sets up search bar event listener.
 * Typing re-renders the product grid in real-time (DOM filtering).
 */
function initSearch() {
  const searchInput = document.getElementById("search-input");
  if (!searchInput) return;

  // Listen for every keystroke
  searchInput.addEventListener("input", function () {
    renderProducts(); // Re-render products based on current input
  });
}

/**
 * Sets up category filter button event listeners.
 * Clicking a button marks it active and re-renders products.
 */
function initFilters() {
  const filterButtons = document.querySelectorAll(".filter-btn");
  if (!filterButtons.length) return;

  filterButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      // Remove active class from all buttons
      filterButtons.forEach(function (b) { b.classList.remove("active"); });
      // Set this button as active
      btn.classList.add("active");
      // Re-render products with the new filter
      renderProducts();
    });
  });
}


// ============================================================
// 4. CART PAGE — Display, Quantity Control, Remove, Totals
// ============================================================

/**
 * Renders the full cart page content.
 * Creates cart item rows dynamically using DOM manipulation.
 */
function renderCartPage() {
  const container = document.getElementById("cart-items-container");
  if (!container) return; // Only runs on cart.html

  const cart = getCart();
  const emptyCart = document.getElementById("empty-cart");
  const cartSummary = document.getElementById("cart-summary");

  // Clear existing content
  container.innerHTML = "";

  if (cart.length === 0) {
    // Show empty state and hide summary
    emptyCart.classList.remove("hidden");
    cartSummary.classList.add("hidden");
    return;
  }

  // Hide empty state, show summary
  emptyCart.classList.add("hidden");
  cartSummary.classList.remove("hidden");

  // Build a row for each cart item
  cart.forEach(function (item) {
    const row = document.createElement("div");
    row.classList.add("cart-item");
    row.setAttribute("data-id", item.id); // Store item ID for reference

    // Product thumbnail
    const thumb = document.createElement("div");
    thumb.classList.add("cart-item-emoji");
    if (item.image) {
      const img = document.createElement("img");
      img.src = item.image;
      img.alt = item.name;
      img.style.width = "48px";
      img.style.height = "48px";
      img.style.objectFit = "cover";
      img.style.borderRadius = "8px";
      thumb.appendChild(img);
    } else {
      thumb.textContent = "🛒";
    }

    // Item info (name + unit price)
    const info = document.createElement("div");
    info.classList.add("cart-item-info");

    const itemName = document.createElement("div");
    itemName.classList.add("cart-item-name");
    itemName.textContent = item.name;

    const itemPrice = document.createElement("div");
    itemPrice.classList.add("cart-item-price");
    itemPrice.textContent = "Ugx" + item.price.toLocaleString() + " each";

    info.appendChild(itemName);
    info.appendChild(itemPrice);

    // Quantity controls  (– qty +)
    const qtyControl = document.createElement("div");
    qtyControl.classList.add("qty-control");

    const decreaseBtn = document.createElement("button");
    decreaseBtn.classList.add("qty-btn");
    decreaseBtn.textContent = "−";
    // Click listener: decrease quantity or remove if it reaches 0
    decreaseBtn.addEventListener("click", function () {
      changeQuantity(item.id, -1);
    });

    const qtyDisplay = document.createElement("span");
    qtyDisplay.classList.add("qty-display");
    qtyDisplay.textContent = item.quantity;

    const increaseBtn = document.createElement("button");
    increaseBtn.classList.add("qty-btn");
    increaseBtn.textContent = "+";
    // Click listener: increase quantity
    increaseBtn.addEventListener("click", function () {
      changeQuantity(item.id, +1);
    });

    qtyControl.appendChild(decreaseBtn);
    qtyControl.appendChild(qtyDisplay);
    qtyControl.appendChild(increaseBtn);

    // Item subtotal (price × quantity)
    const subtotal = document.createElement("div");
    subtotal.classList.add("cart-item-subtotal");
    subtotal.textContent = "Ugx" + (item.price * item.quantity).toLocaleString();

    // Remove button
    const removeBtn = document.createElement("button");
    removeBtn.classList.add("btn-remove");
    removeBtn.textContent = "✕";
    removeBtn.title = "Remove item";
    // Click listener: remove this item entirely from cart
    removeBtn.addEventListener("click", function () {
      removeFromCart(item.id);
    });

    // Assemble the row
    row.appendChild(emoji);
    row.appendChild(info);
    row.appendChild(qtyControl);
    row.appendChild(subtotal);
    row.appendChild(removeBtn);

    container.appendChild(row);
  });

  // Update the totals section
  updateCartTotals();
}

/**
 * Changes the quantity of a cart item by a delta (+1 or -1).
 * Removes the item if quantity drops to 0.
 * Demonstrates: try...catch error handling (Feature 10).
 * @param {number} productId
 * @param {number} delta - +1 to increase, -1 to decrease
 */
function changeQuantity(productId, delta) {
  try {
    const cart = getCart();
    const item = cart.find(function (i) { return i.id === productId; });

    if (!item) throw new Error("Cart item not found: ID " + productId);

    // Validate: delta must be +1 or -1
    if (delta !== 1 && delta !== -1) {
      throw new Error("Invalid quantity change: " + delta);
    }

    item.quantity += delta;

    if (item.quantity <= 0) {
      // If quantity is 0 or below, remove the item from the cart
      removeFromCart(productId);
      return;
    }

    saveCart(cart);
    renderCartPage();           // Re-render the cart
    updateCartCountDisplay();   // Update navbar badge

  } catch (error) {
    console.error("Error changing quantity:", error);
  }
}

/**
 * Removes a product completely from the cart.
 * @param {number} productId
 */
function removeFromCart(productId) {
  try {
    let cart = getCart();

    // Use filter() to create a new cart WITHOUT the removed item
    cart = cart.filter(function (item) { return item.id !== productId; });

    saveCart(cart);
    renderCartPage();         // Re-render the cart to reflect removal
    updateCartCountDisplay(); // Update the navbar badge

  } catch (error) {
    console.error("Error removing item from cart:", error);
  }
}

/**
 * Calculates and updates the subtotal, tax, and grand total in the cart summary.
 * Demonstrates direct DOM updates via getElementById and innerHTML.
 */
function updateCartTotals() {
  const cart = getCart();

  // Calculate subtotal: sum of (price × quantity) for each item
  const subtotal = cart.reduce(function (sum, item) {
    return sum + item.price * item.quantity;
  }, 0);

  const tax       = subtotal * 0.10;  // 10% tax
  const grandTotal = subtotal + tax;

  // Update the DOM elements with the calculated values
  const subtotalEl   = document.getElementById("subtotal");
  const taxEl        = document.getElementById("tax");
  const grandTotalEl = document.getElementById("grand-total");

  if (subtotalEl)   subtotalEl.textContent   = "Ugx" + subtotal.toFixed(2);
  if (taxEl)        taxEl.textContent        = "Ugx" + tax.toFixed(2);
  if (grandTotalEl) grandTotalEl.textContent = "Ugx" + grandTotal.toFixed(2);
}


// ============================================================
// 5. CHECKOUT PAGE — Order Summary + Form Validation
// ============================================================

/**
 * Renders the order summary on the checkout page.
 */
function renderCheckoutSummary() {
  const container = document.getElementById("checkout-items");
  if (!container) return; // Only runs on checkout.html

  const cart = getCart();

  container.innerHTML = "";

  if (cart.length === 0) {
    container.innerHTML = "<p style='color:var(--muted);font-size:0.9rem;'>No items in cart.</p>";
  } else {
    // Create a row for each item
    cart.forEach(function (item) {
      const row = document.createElement("div");
      row.classList.add("co-item");

      const label = document.createElement("span");
      label.textContent = item.name + " × " + item.quantity;

      const amount = document.createElement("span");
      amount.textContent = "Ugx" + (item.price * item.quantity).toFixed(2);

      row.appendChild(label);
      row.appendChild(amount);
      container.appendChild(row);
    });
  }

  // Calculate totals
  const subtotal  = cart.reduce((s, i) => s + i.price * i.quantity, 0);
  const tax       = subtotal * 0.10;
  const total     = subtotal + tax;

  // Update summary values in the DOM
  const coSubtotal = document.getElementById("co-subtotal");
  const coTax      = document.getElementById("co-tax");
  const coTotal    = document.getElementById("co-total");

  if (coSubtotal) coSubtotal.textContent = "Ugx" + subtotal.toFixed(2);
  if (coTax)      coTax.textContent      = "Ugx" + tax.toFixed(2);
  if (coTotal)    coTotal.textContent    = "Ugx" + total.toFixed(2);
}

/**
 * Validates the checkout form and handles order submission.
 * Demonstrates: try...catch, regex validation, DOM error display.
 */
function initCheckoutForm() {
  const placeOrderBtn = document.getElementById("place-order-btn");
  if (!placeOrderBtn) return; // Only runs on checkout.html

  placeOrderBtn.addEventListener("click", function () {
    try {
      // Check if the cart is empty before allowing checkout
      const cart = getCart();
      if (cart.length === 0) {
        throw new Error("Your cart is empty. Please add items before checking out.");
      }

      // Grab field values using getElementById (DOM manipulation)
      const nameVal    = document.getElementById("name").value.trim();
      const emailVal   = document.getElementById("email").value.trim();
      const phoneVal   = document.getElementById("phone").value.trim();
      const addressVal = document.getElementById("address").value.trim();

      // Clear all previous field errors
      clearFieldErrors();

      // Validate each field and collect errors
      let hasErrors = false;

      if (!nameVal) {
        showFieldError("name", "Full name is required.");
        hasErrors = true;
      }

      // Email validation using a regular expression
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailVal) {
        showFieldError("email", "Email address is required.");
        hasErrors = true;
      } else if (!emailRegex.test(emailVal)) {
        showFieldError("email", "Please enter a valid email address (e.g. user@example.com).");
        hasErrors = true;
      }

      // Phone validation: must be 7–15 digits, can start with +
      const phoneRegex = /^\+?[0-9]{7,15}$/;
      if (!phoneVal) {
        showFieldError("phone", "Phone number is required.");
        hasErrors = true;
      } else if (!phoneRegex.test(phoneVal.replace(/\s/g, ""))) {
        showFieldError("phone", "Please enter a valid phone number (7–15 digits).");
        hasErrors = true;
      }

      if (!addressVal) {
        showFieldError("address", "Delivery address is required.");
        hasErrors = true;
      }

      if (hasErrors) return; // Stop here if there are validation errors

      // All fields valid — place the order
      placeOrder(nameVal, emailVal, phoneVal, addressVal);

    } catch (error) {
      // Handle errors like empty cart or unexpected issues
      const errorDiv = document.getElementById("checkout-error");
      if (errorDiv) {
        errorDiv.textContent = error.message;
        errorDiv.classList.remove("hidden");
      }
      console.error("Checkout error:", error);
    }
  });
}

/**
 * Displays a validation error under a specific form field.
 * @param {string} fieldId - the ID of the input field (without "-error")
 * @param {string} message - the error message to display
 */
function showFieldError(fieldId, message) {
  // Mark the input as invalid
  const inputEl = document.getElementById(fieldId);
  if (inputEl) inputEl.classList.add("invalid");

  // Display the error message
  const errorEl = document.getElementById(fieldId + "-error");
  if (errorEl) errorEl.textContent = message;
}

/**
 * Clears all field-level validation errors and removes invalid styling.
 */
function clearFieldErrors() {
  const fields = ["name", "email", "phone", "address"];
  fields.forEach(function (fieldId) {
    const inputEl = document.getElementById(fieldId);
    if (inputEl) inputEl.classList.remove("invalid");

    const errorEl = document.getElementById(fieldId + "-error");
    if (errorEl) errorEl.textContent = "";
  });

  // Also hide the general error banner
  const errorDiv = document.getElementById("checkout-error");
  if (errorDiv) errorDiv.classList.add("hidden");
}

/**
 * Finalizes the order: clears the cart, shows success message.
 */
function placeOrder(name, email, phone, address) {
  // Log order details (in a real app this would be sent to a server)
  console.log("Order placed:", { name, email, phone, address, cart: getCart() });

  // Clear the cart from localStorage
  localStorage.removeItem("ThriftVault_cart");

  // Update the navbar count to 0
  updateCartCountDisplay();

  // Show success message and hide the form
  const successDiv = document.getElementById("checkout-success");
  const formEl     = document.getElementById("checkout-form");
  const orderSummary = document.querySelector(".order-summary");

  if (successDiv)  successDiv.classList.remove("hidden");
  if (formEl)      formEl.classList.add("hidden");
  if (orderSummary) orderSummary.innerHTML = "<p style='color:var(--success);font-weight:600;'>✅ Order confirmed!</p>";
}


// ============================================================
// 6. INITIALISE — runs once when the page loads
// ============================================================

/**
 * Main entry point. Detects which page is loaded and initialises
 * the relevant components.
 */
document.addEventListener("DOMContentLoaded", function () {

  // Always update the cart counter in the navbar
  updateCartCountDisplay();

  // Detect current page by checking for page-specific elements

  // --- index.html ---
  if (document.getElementById("product-grid")) {
    renderProducts(); // Render the product grid dynamically
    initSearch();     // Set up the search bar
    initFilters();    // Set up the category filter buttons
  }

  // --- cart.html ---
  if (document.getElementById("cart-items-container")) {
    renderCartPage(); // Render all cart items
  }

  // --- checkout.html ---
  if (document.getElementById("place-order-btn")) {
    renderCheckoutSummary(); // Show order summary
    initCheckoutForm();      // Attach form validation
  }

  // Update the browser tab title and navbar brand dynamically
  const page = document.title.split("—")[1]?.trim() || "";
  document.title = page ? `${site_name} — ${page}` : site_name;

  const brand = document.querySelector(".nav-brand");
  if (brand) brand.textContent = site_name;

});
