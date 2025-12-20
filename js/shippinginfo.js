// Shipping Info page JS
// Shared header/search/mobile menu helpers live in js/shared.js.
(function () {
  "use strict";

  window.toggleAccordion = window.toggleAccordion || function toggleAccordion(index) {
    const content = document.getElementById(`accordion-content-${index}`);
    const icon = document.getElementById(`accordion-icon-${index}`);
    if (!content || !icon) return;

    content.classList.toggle('active');
    icon.classList.toggle('rotate-180');
  };
})();
