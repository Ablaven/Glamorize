// Shared defensive helpers for Glamorize pages

(function () {
  "use strict";

  // Safe toggle for the shared header search bar
  window.toggleSearch = window.toggleSearch || function toggleSearch() {
    const searchBar = document.getElementById("search-bar");
    if (!searchBar) return;

    searchBar.classList.toggle("hidden");
    if (!searchBar.classList.contains("hidden")) {
      const input = searchBar.querySelector("input");
      if (input) input.focus();
    }
  };

  // Safe mobile menu toggle (header uses #mobile-menu)
  window.toggleMobileMenu = window.toggleMobileMenu || function toggleMobileMenu(forceState) {
    const menu = document.getElementById("mobile-menu");
    const btn = document.getElementById("mobile-menu-button");
    if (!menu) return;

    const willOpen = typeof forceState === "boolean" ? forceState : menu.classList.contains("hidden");
    menu.classList.toggle("hidden", !willOpen);

    if (btn) {
      btn.setAttribute("aria-expanded", willOpen ? "true" : "false");
    }

    // Move focus into the menu when opened for keyboard users
    if (willOpen) {
      const firstLink = menu.querySelector("a, button, input, [tabindex]:not([tabindex='-1'])");
      if (firstLink) firstLink.focus();
    }
  };

  // Profile dropdown (Login / Sign Up)
  window.toggleProfileMenu = window.toggleProfileMenu || function toggleProfileMenu(forceState) {
    const menu = document.getElementById("profile-menu");
    const btn = document.getElementById("profile-menu-button");
    if (!menu || !btn) return;

    const willOpen = typeof forceState === "boolean" ? forceState : menu.classList.contains("hidden");
    menu.classList.toggle("hidden", !willOpen);
    btn.setAttribute("aria-expanded", willOpen ? "true" : "false");
  };

  // Back-to-top helper (many pages include a button with id backToTop)
  window.scrollToTop = window.scrollToTop || function scrollToTop() {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Auth helpers (localStorage-backed)
  // NOTE: This is a front-end demo auth system suitable for static hosting.
  // Do NOT use for real security-sensitive authentication.
  const USERS_KEY = "glamorize:users:v1";
  const SESSION_KEY = "glamorize:session:v1";

  function hashPassword(pw) {
    // Lightweight obfuscation (not cryptographically secure)
    // Enough for a static-demo experience.
    let h = 2166136261;
    const s = String(pw || "");
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(16);
  }

  function getUsers() {
    const raw = localStorage.getItem(USERS_KEY);
    const parsed = raw ? safeParse(raw) : null;
    return Array.isArray(parsed) ? parsed : [];
  }

  function setUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }

  function getSession() {
    const raw = localStorage.getItem(SESSION_KEY);
    const parsed = raw ? safeParse(raw) : null;
    return parsed && typeof parsed === "object" ? parsed : null;
  }

  function setSession(session) {
    if (!session) localStorage.removeItem(SESSION_KEY);
    else localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  }

  function getCurrentUser() {
    const session = getSession();
    if (!session || !session.email) return null;
    const users = getUsers();
    const email = String(session.email).toLowerCase();
    return users.find((u) => u && String(u.email).toLowerCase() === email) || null;
  }

  function signupUser({ name, email, password }) {
    const n = String(name || "").trim();
    const e = String(email || "").trim().toLowerCase();
    const p = String(password || "");

    if (n.length < 2) return { ok: false, message: "Name is too short" };
    if (!/^\S+@\S+\.\S+$/.test(e)) return { ok: false, message: "Invalid email" };
    if (p.length < 6) return { ok: false, message: "Password must be at least 6 characters" };

    const users = getUsers();
    const exists = users.some((u) => u && String(u.email).toLowerCase() === e);
    if (exists) return { ok: false, message: "Email already in use" };

    const user = {
      id: `u_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      name: n,
      email: e,
      pwHash: hashPassword(p),
      createdAt: new Date().toISOString(),
    };
    users.push(user);
    setUsers(users);

    // Auto-login
    setSession({ email: user.email, createdAt: new Date().toISOString() });

    return { ok: true, user };
  }

  function loginUser({ email, password }) {
    const e = String(email || "").trim().toLowerCase();
    const p = String(password || "");

    if (!/^\S+@\S+\.\S+$/.test(e)) return { ok: false, message: "Invalid email" };

    const users = getUsers();
    const user = users.find((u) => u && String(u.email).toLowerCase() === e);
    if (!user) return { ok: false, message: "No account found for this email" };

    if (String(user.pwHash) !== hashPassword(p)) return { ok: false, message: "Incorrect password" };

    setSession({ email: user.email, createdAt: new Date().toISOString() });
    return { ok: true, user };
  }

  function logoutUser() {
    setSession(null);
  }

  function updateProfile({ name }) {
    const user = getCurrentUser();
    if (!user) return { ok: false, message: "Not logged in" };

    const n = String(name || "").trim();
    if (n.length < 2) return { ok: false, message: "Name is too short" };

    const users = getUsers();
    const idx = users.findIndex((u) => u && u.id === user.id);
    if (idx === -1) return { ok: false, message: "User not found" };

    users[idx] = { ...users[idx], name: n, updatedAt: new Date().toISOString() };
    setUsers(users);
    return { ok: true, user: users[idx] };
  }

  function renderProfileMenu() {
    const menu = document.getElementById("profile-menu");
    const mobileAuth = document.getElementById("mobile-auth-links");

    const user = getCurrentUser();

    if (menu) {
      if (user) {
        menu.innerHTML = `
          <a href="profile.html" role="menuitem" class="profile-menu-item">Profile</a>
          <button type="button" id="profile-logout" role="menuitem" class="profile-menu-item text-left w-full">Log Out</button>
        `;
      } else {
        menu.innerHTML = `
          <a href="login.html" role="menuitem" class="profile-menu-item">Log In</a>
          <a href="signup.html" role="menuitem" class="profile-menu-item">Sign Up</a>
        `;
      }
    }

    // Mobile menu links (optional; only on pages that include the container)
    if (mobileAuth) {
      if (user) {
        mobileAuth.innerHTML = `
          <a href="profile.html" class="w-full max-w-xs text-center py-2 border border-glam-pale rounded-lg text-gray-800 hover:text-glam-deep hover:border-glam-deep transition">Profile</a>
          <button type="button" id="profile-logout" class="w-full max-w-xs text-center py-2 bg-glam-deep text-white rounded-lg hover:bg-glam-soft transition">Log Out</button>
        `;
      } else {
        mobileAuth.innerHTML = `
          <a href="login.html" class="w-full max-w-xs text-center py-2 border border-glam-pale rounded-lg text-gray-800 hover:text-glam-deep hover:border-glam-deep transition">Log In</a>
          <a href="signup.html" class="w-full max-w-xs text-center py-2 bg-glam-deep text-white rounded-lg hover:bg-glam-soft transition">Sign Up</a>
        `;
      }
    }
  }

  function wireProfileMenuActions() {
    document.addEventListener("click", (e) => {
      const t = e.target;
      if (t && t.id === "profile-logout") {
        e.preventDefault();
        logoutUser();
        renderProfileMenu();
        // Optional: go home after logout if on profile page
        if (window.location.pathname.endsWith("profile.html")) {
          window.location.href = "index.html";
        }
      }
    });
  }

  window.glamAuth = window.glamAuth || {
    signup: signupUser,
    login: loginUser,
    logout: logoutUser,
    currentUser: getCurrentUser,
    updateProfile,
  };

  // Per-user storage helpers (Saved Looks + Order History)
  function getUserNamespace() {
    const u = getCurrentUser();
    return u && u.id ? `user:${u.id}` : "anon";
  }

  function keyFor(prefix) {
    return `glamorize:${prefix}:v1:${getUserNamespace()}`;
  }

  function getSavedLooks() {
    const raw = localStorage.getItem(keyFor("savedLooks"));
    const parsed = raw ? safeParse(raw) : null;
    return Array.isArray(parsed) ? parsed : [];
  }

  function setSavedLooks(list) {
    localStorage.setItem(keyFor("savedLooks"), JSON.stringify(list));
  }

  function saveLookRecord(record) {
    const list = getSavedLooks();
    const look = {
      id: record.id || `look_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      title: String(record.title || "My Look"),
      createdAt: record.createdAt || new Date().toISOString(),
      state: record.state || null,
    };
    list.unshift(look);
    setSavedLooks(list.slice(0, 50));
    return look;
  }

  function deleteLook(id) {
    const list = getSavedLooks().filter((l) => l && l.id !== String(id));
    setSavedLooks(list);
  }

  function getLookById(id) {
    return getSavedLooks().find((l) => l && l.id === String(id)) || null;
  }

  function getOrders() {
    const raw = localStorage.getItem(keyFor("orders"));
    const parsed = raw ? safeParse(raw) : null;
    return Array.isArray(parsed) ? parsed : [];
  }

  function setOrders(list) {
    localStorage.setItem(keyFor("orders"), JSON.stringify(list));
  }

  function saveOrderRecord(order) {
    const list = getOrders();
    list.unshift(order);
    setOrders(list.slice(0, 50));
    return order;
  }

  function getOrderById(id) {
    return getOrders().find((o) => o && o.id === String(id)) || null;
  }

  window.glamData = window.glamData || {
    // looks
    getLooks: getSavedLooks,
    saveLook: saveLookRecord,
    deleteLook,
    getLookById,
    // orders
    getOrders,
    saveOrder: saveOrderRecord,
    getOrderById,
  };

  // Cart helpers (localStorage-backed)
  // Data model: { items: [{ id, name, price, img, qty }], updatedAt }
  const CART_KEY = "glamorize:cart:v1";

  function safeParse(json) {
    try {
      return JSON.parse(json);
    } catch {
      return null;
    }
  }

  function getCart() {
    const raw = localStorage.getItem(CART_KEY);
    const parsed = raw ? safeParse(raw) : null;
    const items = parsed && Array.isArray(parsed.items) ? parsed.items : [];
    return {
      items: items
        .filter((it) => it && typeof it === "object")
        .map((it) => ({
          id: String(it.id ?? ""),
          name: String(it.name ?? "Item"),
          price: Number.isFinite(Number(it.price)) ? Number(it.price) : 0,
          img: typeof it.img === "string" ? it.img : "",
          qty: Math.max(1, Number.parseInt(it.qty, 10) || 1),
        }))
        .filter((it) => it.id),
      updatedAt: parsed && parsed.updatedAt ? String(parsed.updatedAt) : null,
    };
  }

  function setCart(cart) {
    const items = cart && Array.isArray(cart.items) ? cart.items : [];
    const payload = {
      items,
      updatedAt: new Date().toISOString(),
    };
    localStorage.setItem(CART_KEY, JSON.stringify(payload));
    syncCartCount();
  }

  function getCartCount() {
    const cart = getCart();
    return cart.items.reduce((sum, it) => sum + (it.qty || 0), 0);
  }

  function syncCartCount() {
    const cartCountElement = document.querySelector(".cart-count");
    if (cartCountElement) {
      cartCountElement.textContent = String(getCartCount());
    }
  }

  function addItemToCart(item) {
    const cart = getCart();
    const id = String(item && item.id ? item.id : "");
    if (!id) return;

    const existing = cart.items.find((it) => it.id === id);
    if (existing) {
      existing.qty = Math.max(1, (existing.qty || 1) + (Number.parseInt(item.qty, 10) || 1));
      // keep latest name/img/price if provided
      if (item.name) existing.name = String(item.name);
      if (typeof item.img === "string") existing.img = item.img;
      if (Number.isFinite(Number(item.price))) existing.price = Number(item.price);
    } else {
      cart.items.push({
        id,
        name: String(item.name || "Item"),
        price: Number.isFinite(Number(item.price)) ? Number(item.price) : 0,
        img: typeof item.img === "string" ? item.img : "",
        qty: Math.max(1, Number.parseInt(item.qty, 10) || 1),
      });
    }

    setCart(cart);
  }

  function removeCartItem(id) {
    const cart = getCart();
    const next = cart.items.filter((it) => it.id !== String(id));
    setCart({ items: next });
  }

  function setCartItemQty(id, qty) {
    const cart = getCart();
    const target = cart.items.find((it) => it.id === String(id));
    if (!target) return;
    const q = Number.parseInt(qty, 10);
    if (!Number.isFinite(q) || q <= 0) {
      removeCartItem(id);
      return;
    }
    target.qty = q;
    setCart(cart);
  }

  function clearCart() {
    setCart({ items: [] });
  }

  // Expose simple API for pages
  window.glamCart = window.glamCart || {
    get: getCart,
    set: setCart,
    count: getCartCount,
    addItem: addItemToCart,
    removeItem: removeCartItem,
    setQty: setCartItemQty,
    clear: clearCart,
  };

  // Backwards-compatible addToCart:
  // - If called with no args, adds a generic unit item.
  // - If called with details, adds that item.
  window.addToCart = window.addToCart || function addToCart(item) {
    if (item && typeof item === "object") {
      addItemToCart(item);
    } else {
      // Generic fallback so legacy buttons still increase the count.
      addItemToCart({ id: "generic", name: "Item", price: 0, qty: 1 });
    }

    const cartButton = document.querySelector(".hanger-cart");
    if (cartButton) {
      cartButton.classList.add("animate-pulse");
      setTimeout(() => cartButton.classList.remove("animate-pulse"), 1000);
    }
  };

  // Prefer the hanger button as a navigation shortcut to the cart page.
  // We keep existing inline onclicks in HTML, but this will override the click.
  function wireCartButtonNavigation() {
    const btn = document.querySelector(".hanger-cart");
    if (!btn) return;
    btn.addEventListener(
      "click",
      (e) => {
        // If a page explicitly wants "addToCart" behavior, it can stop propagation.
        e.preventDefault();
        window.location.href = "cart.html";
      },
      true
    );
  }


  // Sparkle hover effect: only attach if elements exist
  document.addEventListener("DOMContentLoaded", () => {
    // Keep cart count consistent across pages
    try { syncCartCount(); } catch { /* ignore */ }
    try { wireCartButtonNavigation(); } catch { /* ignore */ }

    // Auth/profile menu
    try { renderProfileMenu(); } catch { /* ignore */ }
    try { wireProfileMenuActions(); } catch { /* ignore */ }
    // Close profile dropdown on outside click / ESC
    const profileBtn = document.getElementById("profile-menu-button");
    const profileMenu = document.getElementById("profile-menu");

    document.addEventListener("click", (e) => {
      if (!profileBtn || !profileMenu) return;
      const t = e.target;
      const clickedInside = profileBtn.contains(t) || profileMenu.contains(t);
      if (!clickedInside) window.toggleProfileMenu(false);
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        window.toggleProfileMenu(false);
      }
    });

    // Mobile menu accessibility: close on link click + ESC
    const menu = document.getElementById("mobile-menu");
    if (menu) {
      menu.addEventListener("click", (e) => {
        const t = e.target;
        if (t && t.closest && t.closest("a")) {
          window.toggleMobileMenu(false);
        }
      });

      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") window.toggleMobileMenu(false);
      });
    }

    const sparkleIcon = document.getElementById("sparkleIcon");
    const sparkleGlow = document.getElementById("sparkleGlow");
    if (!sparkleIcon || !sparkleGlow) return;

    let sparkleInterval;

    function createSparkleParticle() {
      const sparkle = document.createElement("div");
      sparkle.classList.add("sparkle-particle");
      const x = Math.random() * window.innerWidth;
      const y = Math.random() * window.innerHeight;
      sparkle.style.left = `${x}px`;
      sparkle.style.top = `${y}px`;
      const size = Math.random() * 25 + 15;
      sparkle.style.width = `${size}px`;
      sparkle.style.height = `${size}px`;
      document.body.appendChild(sparkle);
      setTimeout(() => sparkle.remove(), 2000);
    }

    const onEnter = () => {
      sparkleGlow.classList.add("active");
      sparkleInterval = setInterval(() => {
        for (let i = 0; i < 8; i++) setTimeout(createSparkleParticle, i * 100);
      }, 400);
    };

    const onLeave = () => {
      sparkleGlow.classList.remove("active");
      if (sparkleInterval) clearInterval(sparkleInterval);
    };

    sparkleIcon.addEventListener("mouseenter", onEnter);
    sparkleIcon.addEventListener("mouseleave", onLeave);
  });
})();
