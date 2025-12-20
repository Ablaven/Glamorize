// Homepage-specific JavaScript (shared header/cart/sparkle/search logic lives in js/shared.js)

// Header shadow + back-to-top visibility
window.addEventListener('scroll', () => {
  const header = document.getElementById('main-header');
  const backToTop = document.getElementById('backToTop');

  if (header) {
    if (window.scrollY > 50) header.classList.add('shadow-sm');
    else header.classList.remove('shadow-sm');
  }

  if (backToTop) {
    if (window.scrollY > 500) backToTop.classList.remove('translate-y-20', 'opacity-0');
    else backToTop.classList.add('translate-y-20', 'opacity-0');
  }
});

// Filter dropdown (only on index)
function toggleFilter() {
  const filterDropdown = document.getElementById('filterDropdown');
  if (!filterDropdown) return;
  filterDropdown.classList.toggle('active');
}

// Hero carousel (only on index)
let currentSlide = 0;
const slides = document.querySelectorAll('.hero-slide');

function showSlide(index) {
  slides.forEach((slide, i) => {
    slide.classList.toggle('opacity-100', i === index);
    slide.classList.toggle('opacity-0', i !== index);
  });
}

function changeSlide(direction) {
  if (!slides.length) return;
  currentSlide += direction;
  if (currentSlide >= slides.length) currentSlide = 0;
  if (currentSlide < 0) currentSlide = slides.length - 1;
  showSlide(currentSlide);
}

if (slides.length) {
  // Ensure initial state
  showSlide(currentSlide);

  // Auto play carousel
  setInterval(() => changeSlide(1), 5000);
}
