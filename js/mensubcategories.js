// Men subcategories page JS
// Shared header/search/mobile menu helpers live in js/shared.js.
(function () {
  "use strict";

  // Background image rotation for each category box
  const categoryImages = {
    'jackets-box': [
      'Images/items/jacket.jpg',
      'Images/items/denim.jpg',
      'Images/items/sweater.jpg'
    ],
    'sweatshirts-box': [
      'Images/items/sweater.jpg',
      'Images/items/top.jpg',
      'Images/items/set.jpg'
    ],
    'jeans-box': [
      'Images/pants/classic.jpg',
      'Images/pants/straightleg.jpg',
      'Images/pants/baggy.jpg'
    ],
    'tshirts-box': [
      'Images/items/top.jpg',
      'Images/womencategories/t-shirt.png',
      'Images/womencategories/tshirt2.jpg'
    ],
    'shirts-box': [
      'Images/items/top.jpg',
      'Images/items/denim.jpg',
      'Images/items/jacket.jpg'
    ],
    'shorts-box': [
      'Images/pants/casual.jpg',
      'Images/pants/cotton.jpg',
      'Images/pants/sweatpants.jpg'
    ],
    'accessories-box': [
      'Images/womencategories/bag.png',
      'Images/local brands/5.jpg',
      'Images/local brands/6.jpg'
    ]
  };

  function rotateBackgroundImages() {
    Object.keys(categoryImages).forEach(categoryClass => {
      const element = document.querySelector(`.${categoryClass}`);
      if (!element) return;

      const images = categoryImages[categoryClass];
      let currentIndex = 0;

      // Set initial
      element.style.backgroundImage = `url('${images[currentIndex]}')`;

      setInterval(() => {
        currentIndex = (currentIndex + 1) % images.length;
        element.style.backgroundImage = `url('${images[currentIndex]}')`;
      }, 10000);
    });
  }

  window.addEventListener('load', rotateBackgroundImages);
})();
