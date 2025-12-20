(function () {
  "use strict";

  function setMessage(msg, type) {
    const el = document.getElementById("profile-message");
    if (!el) return;
    el.textContent = msg;
    el.className = `text-sm ${type === "error" ? "text-red-600" : "text-green-700"}`;
  }

  function requireAuth() {
    if (!window.glamAuth || typeof window.glamAuth.currentUser !== "function") return null;
    const user = window.glamAuth.currentUser();
    if (!user) {
      const params = new URLSearchParams({ redirect: "profile.html" });
      window.location.href = `login.html?${params.toString()}`;
      return null;
    }
    return user;
  }

  const ORDER_KEY = "glamorize:lastOrder:v1";

  function money(n) {
    const v = Number(n) || 0;
    return `EGP ${v.toFixed(0)}`;
  }

  function safeParse(json) {
    try {
      return JSON.parse(json);
    } catch {
      return null;
    }
  }

  function getLastOrder() {
    const raw = localStorage.getItem(ORDER_KEY);
    return raw ? safeParse(raw) : null;
  }

  function renderUser(user) {
    const elEmail = document.getElementById("profile-email");
    const elSince = document.getElementById("profile-since");
    const inputName = document.getElementById("profile-name");
    const elGreeting = document.getElementById("profile-greeting");

    if (elEmail) elEmail.textContent = user.email || "-";
    if (elSince) elSince.textContent = user.createdAt ? new Date(user.createdAt).toLocaleDateString() : "-";
    if (inputName) inputName.value = user.name || "";
    if (elGreeting) elGreeting.textContent = user.name || "there";
  }

  function renderCartStats() {
    const el = document.getElementById("profile-cart-count");
    if (!el) return;
    if (window.glamCart && typeof window.glamCart.count === "function") {
      el.textContent = String(window.glamCart.count());
    } else {
      el.textContent = "0";
    }
  }

  function renderSavedLooks() {
    const wrap = document.getElementById("profile-looks");
    if (!wrap) return;

    if (!window.glamData || typeof window.glamData.getLooks !== "function") {
      wrap.innerHTML = "<p class='text-sm text-gray-600'>Saved looks unavailable.</p>";
      return;
    }

    const looks = window.glamData.getLooks();
    if (!looks.length) {
      wrap.innerHTML = "<p class='text-sm text-gray-600'>No saved looks yet. Go to Glamy AI and press Save.</p>";
      return;
    }

    wrap.innerHTML = looks
      .slice(0, 10)
      .map((l) => {
        const title = l.title || "Saved look";
        const when = l.createdAt ? new Date(l.createdAt).toLocaleString() : "";
        return `
          <div class="border border-gray-200 rounded-lg p-4">
            <div class="flex items-start justify-between gap-3">
              <div>
                <div class="text-sm font-medium text-gray-900">${title}</div>
                <div class="text-xs text-gray-500 mt-1">${when}</div>
              </div>
              <div class="flex gap-2">
                <a class="px-3 py-2 text-sm border border-gray-200 rounded hover:border-glam-deep hover:text-glam-deep transition" href="glamyai.html?lookId=${encodeURIComponent(l.id)}">Load</a>
                <button type="button" class="px-3 py-2 text-sm border border-gray-200 rounded hover:border-red-300 hover:text-red-700 transition" data-look-delete="${l.id}">Delete</button>
              </div>
            </div>
          </div>
        `;
      })
      .join("");
  }

  function renderOrderHistory() {
    const wrap = document.getElementById("profile-orders");
    if (!wrap) return;

    if (!window.glamData || typeof window.glamData.getOrders !== "function") {
      wrap.innerHTML = "<p class='text-sm text-gray-600'>Order history unavailable.</p>";
      return;
    }

    const orders = window.glamData.getOrders();
    if (!orders.length) {
      wrap.innerHTML = "<p class='text-sm text-gray-600'>No orders yet.</p>";
      return;
    }

    wrap.innerHTML = orders
      .slice(0, 5)
      .map((o) => {
        const when = o.createdAt ? new Date(o.createdAt).toLocaleString() : "";
        const total = o.totals ? money(o.totals.total) : "";
        const payment = o.customer && o.customer.payment ? String(o.customer.payment).toUpperCase() : "COD";
        return `
          <a href="order-success.html?orderId=${encodeURIComponent(o.id)}" class="block border border-gray-200 rounded-lg p-4 hover:border-glam-deep transition">
            <div class="flex items-start justify-between gap-3">
              <div>
                <div class="text-sm font-medium text-gray-900">${o.id}</div>
                <div class="text-xs text-gray-500 mt-1">${when} • ${payment}</div>
              </div>
              <div class="text-sm font-medium text-gray-900">${total}</div>
            </div>
          </a>
        `;
      })
      .join("");
  }

  function renderLastOrder() {
    const order = getLastOrder();
    const elTitle = document.getElementById("profile-last-order");
    const elTotal = document.getElementById("profile-last-order-total");
    const card = document.getElementById("profile-order-card");

    if (!order) {
      if (elTitle) elTitle.textContent = "No orders yet";
      if (elTotal) elTotal.textContent = "";
      if (card) {
        card.innerHTML = "<p class='text-sm text-gray-600'>No orders yet. Build a look and checkout to see it here.</p>";
      }
      return;
    }

    if (elTitle) elTitle.textContent = order.id || "Last order";
    if (elTotal) elTotal.textContent = order.totals ? `Total: ${money(order.totals.total)}` : "";

    if (card) {
      const createdAt = order.createdAt ? new Date(order.createdAt).toLocaleString() : "";
      const payment = order.customer && order.customer.payment ? String(order.customer.payment).toUpperCase() : "COD";
      const items = Array.isArray(order.items) ? order.items.slice(0, 3) : [];
      card.innerHTML = `
        <div class="text-sm text-gray-900 font-medium">Order ${order.id || ""}</div>
        <div class="text-xs text-gray-500 mt-1">${createdAt} • Payment: ${payment}</div>
        <div class="mt-3 space-y-2">
          ${items
            .map(
              (it) => `
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-lg bg-white overflow-hidden border border-gray-200 flex-shrink-0">${it.img ? `<img src='${it.img}' alt='${it.name}' class='w-full h-full object-cover' />` : ""}</div>
                <div class="flex-1">
                  <div class="text-sm text-gray-900">${it.name || "Item"}</div>
                  <div class="text-xs text-gray-500">Qty: ${it.qty || 1}</div>
                </div>
              </div>
            `
            )
            .join("")}
        </div>
        <div class="mt-3 flex items-center justify-between">
          <div class="text-sm text-gray-900 font-medium">${order.totals ? money(order.totals.total) : ""}</div>
          <a class="text-sm text-glam-deep hover:underline" href="order-success.html?orderId=${encodeURIComponent(order.id || "")}">View</a>
        </div>
      `;
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    const user = requireAuth();
    if (!user) return;

    renderUser(user);
    renderCartStats();
    renderSavedLooks();
    renderOrderHistory();
    renderLastOrder();

    document.addEventListener("click", (e) => {
      const t = e.target;
      const btn = t && t.closest ? t.closest("[data-look-delete]") : null;
      if (!btn) return;
      const id = btn.getAttribute("data-look-delete");
      if (!id) return;
      if (window.glamData && typeof window.glamData.deleteLook === "function") {
        window.glamData.deleteLook(id);
        renderSavedLooks();
      }
    });

    const logoutBtn = document.getElementById("profile-logout-btn");
    if (logoutBtn) {
      logoutBtn.addEventListener("click", () => {
        if (window.glamAuth && typeof window.glamAuth.logout === "function") {
          window.glamAuth.logout();
        }
        window.location.href = "index.html";
      });
    }

    const form = document.getElementById("profile-form");
    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const fd = new FormData(form);
        const name = String(fd.get("name") || "");

        const res = window.glamAuth.updateProfile({ name });
        if (!res.ok) {
          setMessage(res.message || "Update failed", "error");
          return;
        }

        renderUser(res.user);
        setMessage("Profile updated", "ok");
      });
    }
  });
})();
