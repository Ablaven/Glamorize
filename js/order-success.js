(function () {
  "use strict";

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

  function getOrderFromHistory(orderId) {
    if (window.glamData && typeof window.glamData.getOrderById === "function") {
      try {
        return window.glamData.getOrderById(orderId);
      } catch {
        return null;
      }
    }
    return null;
  }

  function getLastOrder() {
    const raw = localStorage.getItem(ORDER_KEY);
    return raw ? safeParse(raw) : null;
  }

  function getOrderIdFromUrl() {
    const params = new URLSearchParams(window.location.search);
    return params.get("orderId");
  }

  function render() {
    const wantedId = getOrderIdFromUrl();
    const order = wantedId ? getOrderFromHistory(wantedId) : null;
    const fallbackLast = getLastOrder();
    const chosen = order || fallbackLast;

    const elId = document.getElementById("order-id");
    const elDate = document.getElementById("order-date");
    const elTotal = document.getElementById("order-total");
    const elPay = document.getElementById("order-payment");
    const elItems = document.getElementById("order-items");

    if (!chosen || (wantedId && chosen.id !== wantedId)) {
      if (elId) elId.textContent = wantedId || "-";
      if (elDate) elDate.textContent = "We couldn't load the order details on this device.";
      if (elTotal) elTotal.textContent = "-";
      if (elPay) elPay.textContent = "-";
      if (elItems) elItems.innerHTML = "<p class='text-sm text-gray-600'>No order details found.</p>";
      return;
    }

    if (elId) elId.textContent = chosen.id;
    if (elDate) elDate.textContent = chosen.createdAt ? new Date(chosen.createdAt).toLocaleString() : "";
    if (elTotal) elTotal.textContent = money(chosen.totals && chosen.totals.total);
    if (elPay) elPay.textContent = (chosen.customer && chosen.customer.payment) || "cod";

    const items = (chosen.items || []).slice(0);
    if (elItems) {
      elItems.innerHTML = items
        .map(
          (it) => `
        <div class="flex items-center gap-3 border border-gray-200 rounded-lg p-3">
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
  }

  document.addEventListener("DOMContentLoaded", render);
})();
