// Local Brands page JS
// Shared header/cart/back-to-top/search/profile helpers live in js/shared.js.
(function () {
  "use strict";

  // Brand Search/Filter Logic
  window.filterBrands = window.filterBrands || function filterBrands() {
    const input = document.getElementById("brandSearch");
    const ul = document.getElementById("brandList");
    if (!input || !ul) return;

    const filter = String(input.value || "").toUpperCase();
    const li = ul.getElementsByTagName("li");

    for (let i = 0; i < li.length; i++) {
      const item = li[i].querySelector(".brand-list-item");

      // Brand list item
      if (item) {
        const brandName = (item.textContent || item.innerText || "").toUpperCase();
        li[i].style.display = brandName.includes(filter) ? "" : "none";
        continue;
      }

      // Alphabet separator (single letter)
      if ((li[i].textContent || "").trim().length === 1) {
        let anyVisible = false;

        for (let j = i + 1; j < li.length; j++) {
          const nextItem = li[j].querySelector(".brand-list-item");
          if (nextItem) {
            const nextName = (nextItem.textContent || nextItem.innerText || "").toUpperCase();
            if (!filter || nextName.includes(filter)) {
              anyVisible = true;
              break;
            }
          } else if ((li[j].textContent || "").trim().length === 1) {
            break;
          }
        }

        li[i].style.display = anyVisible || !filter ? "" : "none";
      }
    }
  };
})();
