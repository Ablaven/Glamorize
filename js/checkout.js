(function () {
  "use strict";

  const ORDER_KEY = "glamorize:lastOrder:v1";

  function money(n) {
    const v = Number(n) || 0;
    return `EGP ${v.toFixed(0)}`;
  }

  function calcSubtotal(items) {
    return items.reduce((sum, it) => sum + (Number(it.price) || 0) * (Number(it.qty) || 0), 0);
  }

  function renderSummary() {
    const api = window.glamCart;
    if (!api) return;

    const cart = api.get();
    const items = cart.items || [];

    const empty = document.getElementById("checkout-empty");
    const form = document.getElementById("checkout-form");

    if (!items.length) {
      if (empty) empty.classList.remove("hidden");
      if (form) form.classList.add("hidden");
      return;
    }

    if (empty) empty.classList.add("hidden");
    if (form) form.classList.remove("hidden");

    const itemsEl = document.getElementById("checkout-items");
    if (itemsEl) {
      itemsEl.innerHTML = items
        .map(
          (it) => `
          <div class="flex items-center gap-3">
            <div class="w-12 h-12 rounded-lg bg-gray-100 overflow-hidden flex-shrink-0">${it.img ? `<img src="${it.img}" alt="${it.name}" class="w-full h-full object-cover" />` : ""}</div>
            <div class="flex-1">
              <div class="text-sm text-gray-900">${it.name}</div>
              <div class="text-xs text-gray-500">Qty: ${it.qty}</div>
            </div>
            <div class="text-sm text-gray-900">${money((Number(it.price) || 0) * (Number(it.qty) || 0))}</div>
          </div>
        `
        )
        .join("");
    }

    const subtotal = calcSubtotal(items);
    // Match cart shipping logic
    const shipping = subtotal >= 1500 ? 0 : items.length ? 60 : 0;
    const total = subtotal + shipping;

    const elSubtotal = document.getElementById("co-subtotal");
    const elShipping = document.getElementById("co-shipping");
    const elTotal = document.getElementById("co-total");

    if (elSubtotal) elSubtotal.textContent = money(subtotal);
    if (elShipping) elShipping.textContent = money(shipping);
    if (elTotal) elTotal.textContent = money(total);
  }

  function genOrderId() {
    const base = Math.random().toString(36).slice(2, 8).toUpperCase();
    const ts = Date.now().toString().slice(-5);
    return `GLM-${base}-${ts}`;
  }

  function saveOrder(order) {
    try {
      localStorage.setItem(ORDER_KEY, JSON.stringify(order));
    } catch {
      // ignore
    }
  }

  function normalizeCardNumber(raw) {
    return String(raw || "").replace(/\D/g, "");
  }

  function luhnCheck(numStr) {
    // Basic Luhn check for card numbers
    let sum = 0;
    let dbl = false;
    for (let i = numStr.length - 1; i >= 0; i--) {
      let d = numStr.charCodeAt(i) - 48;
      if (dbl) {
        d *= 2;
        if (d > 9) d -= 9;
      }
      sum += d;
      dbl = !dbl;
    }
    return sum % 10 === 0;
  }

  function parseExpiry(mmYY) {
    const s = String(mmYY || "").trim();
    const m = s.match(/^\s*(\d{1,2})\s*\/\s*(\d{2})\s*$/);
    if (!m) return null;
    const mm = Number(m[1]);
    const yy = Number(m[2]);
    if (mm < 1 || mm > 12) return null;
    return { mm, yy: 2000 + yy };
  }

  function validateCard(fd) {
    const num = normalizeCardNumber(fd.get("cardNumber"));
    const exp = parseExpiry(fd.get("cardExpiry"));
    const cvv = String(fd.get("cardCvv") || "").replace(/\D/g, "");
    const name = String(fd.get("cardName") || "").trim();

    if (num.length < 13 || num.length > 19 || !luhnCheck(num)) return "Invalid card number";
    if (!exp) return "Invalid expiry date";

    // Expiry check (end of month)
    const now = new Date();
    const expDate = new Date(exp.yy, exp.mm, 0, 23, 59, 59);
    if (expDate < now) return "Card is expired";

    if (cvv.length < 3 || cvv.length > 4) return "Invalid CVV";
    if (name.length < 2) return "Name on card is required";

    return null;
  }

  function setCardFieldsVisible(visible) {
    const wrap = document.getElementById("card-fields");
    if (!wrap) return;
    wrap.classList.toggle("hidden", !visible);

    // Toggle required-ness so browser validation aligns
    ["cardNumber", "cardExpiry", "cardCvv", "cardName"].forEach((n) => {
      const el = wrap.querySelector(`[name='${n}']`);
      if (el) el.required = visible;
    });
  }

  function bind() {
    const form = document.getElementById("checkout-form");
    if (!form) return;

    // Payment toggles
    const paymentInputs = Array.from(form.querySelectorAll("input[name='payment']"));
    function syncPaymentUI() {
      const selected = paymentInputs.find((r) => r.checked);
      setCardFieldsVisible(selected && selected.value === "card");
    }
    paymentInputs.forEach((r) => r.addEventListener("change", syncPaymentUI));
    syncPaymentUI();

    form.addEventListener("submit", (e) => {
      e.preventDefault();

      const api = window.glamCart;
      if (!api) return;

      const cart = api.get();
      if (!cart.items || !cart.items.length) {
        window.location.href = "cart.html";
        return;
      }

      const fd = new FormData(form);
      const payment = String(fd.get("payment") || "cod");

      // Minimal "real checkout" validation
      const phone = String(fd.get("phone") || "").replace(/\s+/g, "");
      if (!/^01\d{9}$/.test(phone)) {
        alert("Please enter a valid Egyptian phone number (11 digits starting with 01). ");
        return;
      }

      if (payment === "card") {
        const err = validateCard(fd);
        if (err) {
          alert(err);
          return;
        }
      }

      const customer = {
        name: String(fd.get("name") || ""),
        phone,
        email: String(fd.get("email") || ""),
        address: String(fd.get("address") || ""),
        city: String(fd.get("city") || ""),
        payment,
      };

      const subtotal = calcSubtotal(cart.items);
      const shipping = subtotal >= 1500 ? 0 : cart.items.length ? 60 : 0;
      const total = subtotal + shipping;

      const order = {
        id: genOrderId(),
        createdAt: new Date().toISOString(),
        customer,
        items: cart.items,
        totals: { subtotal, shipping, total },
      };

      saveOrder(order);

      // Save into per-user order history (if available)
      if (window.glamData && typeof window.glamData.saveOrder === "function") {
        try { window.glamData.saveOrder(order); } catch { /* ignore */ }
      }

      api.clear();

      const params = new URLSearchParams({ orderId: order.id });
      window.location.href = `order-success.html?${params.toString()}`;
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    renderSummary();
    bind();
  });
})();
