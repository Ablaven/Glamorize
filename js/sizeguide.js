// Size Guide page JS
// Shared header/search/mobile menu helpers live in js/shared.js.
(function () {
  "use strict";

  // --- Tab Switching ---
  window.showTab = window.showTab || function showTab(tabName) {
    document.querySelectorAll('.tab-content').forEach(tab => tab.classList.add('hidden'));
    document.querySelectorAll('.tab-button').forEach(button => button.classList.remove('active'));

    const content = document.getElementById(`${tabName}-content`);
    const button = document.getElementById(`${tabName}-tab`);
    if (content) content.classList.remove('hidden');
    if (button) button.classList.add('active');
  };

  // --- Size Calculator ---
  let selectedGender = '';
  let selectedFit = '';
  let selectedHeight = 170;

  window.selectGender = window.selectGender || function selectGender(gender, ev) {
    selectedGender = gender;
    document.querySelectorAll('.body-type').forEach(type => type.classList.remove('active'));
    const t = (ev && ev.target) || window.event && window.event.target;
    if (t && t.classList) t.classList.add('active');
  };

  window.selectFit = window.selectFit || function selectFit(fit, ev) {
    selectedFit = fit;
    document.querySelectorAll('.body-type').forEach(type => type.classList.remove('active'));
    const t = (ev && ev.target) || window.event && window.event.target;
    if (t && t.classList) t.classList.add('active');
  };

  window.updateHeight = window.updateHeight || function updateHeight(value) {
    selectedHeight = Number(value);
    const hv = document.getElementById('heightValue');
    if (hv) hv.textContent = `${value} cm`;
  };

  window.calculateSize = window.calculateSize || function calculateSize() {
    let recommendedSize = 'M';

    if (selectedGender === 'women') {
      if (selectedHeight < 160) recommendedSize = 'XS';
      else if (selectedHeight < 170) recommendedSize = 'S';
      else if (selectedHeight < 180) recommendedSize = 'M';
      else if (selectedHeight < 190) recommendedSize = 'L';
      else recommendedSize = 'XL';

      if (selectedFit === 'slim') {
        if (recommendedSize === 'M') recommendedSize = 'S';
        else if (recommendedSize === 'L') recommendedSize = 'M';
        else if (recommendedSize === 'XL') recommendedSize = 'L';
      } else if (selectedFit === 'oversized') {
        if (recommendedSize === 'M') recommendedSize = 'L';
        else if (recommendedSize === 'L') recommendedSize = 'XL';
        else if (recommendedSize === 'XL') recommendedSize = 'XXL';
      }
    } else if (selectedGender === 'men') {
      if (selectedHeight < 165) recommendedSize = 'S';
      else if (selectedHeight < 175) recommendedSize = 'M';
      else if (selectedHeight < 185) recommendedSize = 'L';
      else if (selectedHeight < 195) recommendedSize = 'XL';
      else recommendedSize = 'XXL';

      if (selectedFit === 'slim') {
        if (recommendedSize === 'M') recommendedSize = 'S';
        else if (recommendedSize === 'L') recommendedSize = 'M';
        else if (recommendedSize === 'XL') recommendedSize = 'L';
        else if (recommendedSize === 'XXL') recommendedSize = 'XL';
      } else if (selectedFit === 'oversized') {
        if (recommendedSize === 'M') recommendedSize = 'L';
        else if (recommendedSize === 'L') recommendedSize = 'XL';
        else if (recommendedSize === 'XL') recommendedSize = 'XXL';
        else if (recommendedSize === 'XXL') recommendedSize = '3XL';
      }
    }

    const result = document.getElementById('sizeResult');
    const rec = document.getElementById('recommendedSize');
    if (result) result.classList.remove('hidden');
    if (rec) rec.textContent = recommendedSize;
  };
})();
