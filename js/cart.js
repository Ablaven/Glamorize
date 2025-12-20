(function () {
  "use strict";

  function money(n) {
    const v = Number(n) || 0;
    return `EGP ${v.toFixed(0)}`;
  }

  function calcSubtotal(items) {
    return items.reduce((sum, it) => sum + (Number(it.price) || 0) * (Number(it.qty) || 0), 0);
  }

  function render() {
    const api = window.glamCart;
    if (!api) return;

    const cart = api.get();
    const items = cart.items || [];

    const empty = document.getElementById("cart-empty");
    const filled = document.getElementById("cart-filled");
    const itemsEl = document.getElementById("cart-items");

    const checkoutLink = document.getElementById("cart-checkout");

    if (!items.length) {
      if (empty) empty.classList.remove("hidden");
      if (filled) filled.classList.add("hidden");
      if (checkoutLink) {
        checkoutLink.classList.add("pointer-events-none", "opacity-50");
        checkoutLink.setAttribute("aria-disabled", "true");
      }
      return;
    }

    if (checkoutLink) {
      checkoutLink.classList.remove("pointer-events-none", "opacity-50");
      checkoutLink.removeAttribute("aria-disabled");
    }

    if (empty) empty.classList.add("hidden");
    if (filled) filled.classList.remove("hidden");

    if (itemsEl) {
      itemsEl.innerHTML = items
        .map(
          (it) => `
          <div class="p-5 flex gap-4">
            <div class="w-20 h-20 rounded-lg bg-gray-100 overflow-hidden flex-shrink-0">
              ${it.img ? `<img src="${it.img}" alt="${it.name}" class="w-full h-full object-cover" />` : ""}
            </div>
            <div class="flex-1">
              <div class="flex items-start justify-between gap-3">
                <div>
                  <div class="text-gray-900 font-medium">${it.name}</div>
                  <div class="text-gray-500 text-sm">${it.id}</div>
                </div>
                <button class="text-gray-500 hover:text-red-600" data-remove="${it.id}" aria-label="Remove">
                  <i class="fa-solid fa-trash"></i>
                </button>
              </div>

              <div class="mt-3 flex items-center justify-between">
                <div class="flex items-center gap-2">
                  <button class="px-3 py-1 border border-gray-200 rounded" data-dec="${it.id}" aria-label="Decrease">-</button>
                  <input class="w-14 text-center border border-gray-200 rounded py-1" value="${it.qty}" inputmode="numeric" data-qty="${it.id}" />
                  <button class="px-3 py-1 border border-gray-200 rounded" data-inc="${it.id}" aria-label="Increase">+</button>
                </div>
                <div class="text-gray-900">${money((Number(it.price) || 0) * (Number(it.qty) || 0))}</div>
              </div>
            </div>
          </div>
        `
        )
        .join("");
    }

    const subtotal = calcSubtotal(items);
    // Simple realistic shipping rule
    const shipping = subtotal >= 1500 ? 0 : items.length ? 60 : 0;
    const total = subtotal + shipping;

    const elSubtotal = document.getElementById("cart-subtotal");
    const elShipping = document.getElementById("cart-shipping");
    const elTotal = document.getElementById("cart-total");

    if (elSubtotal) elSubtotal.textContent = money(subtotal);
    if (elShipping) elShipping.textContent = money(shipping);
    if (elTotal) elTotal.textContent = money(total);
  }

  function bind() {
    const api = window.glamCart;
    if (!api) return;

    const clearBtn = document.getElementById("cart-clear");
    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        api.clear();
        render();
      });
    }

    document.addEventListener("click", (e) => {
      const t = e.target;
      const btn = t && t.closest ? t.closest("[data-remove],[data-inc],[data-dec]") : null;
      if (!btn) return;

      if (btn.hasAttribute("data-remove")) {
        api.removeItem(btn.getAttribute("data-remove"));
        render();
      }
      if (btn.hasAttribute("data-inc")) {
        const id = btn.getAttribute("data-inc");
        const cart = api.get();
        const it = cart.items.find((x) => x.id === id);
        api.setQty(id, (it ? it.qty : 1) + 1);
        render();
      }
      if (btn.hasAttribute("data-dec")) {
        const id = btn.getAttribute("data-dec");
        const cart = api.get();
        const it = cart.items.find((x) => x.id === id);
        api.setQty(id, (it ? it.qty : 1) - 1);
        render();
      }
    });

    document.addEventListener("change", (e) => {
      const t = e.target;
      if (!t || !t.getAttribute) return;
      const id = t.getAttribute("data-qty");
      if (!id) return;
      api.setQty(id, t.value);
      render();
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    bind();
    render();
  });
})();
