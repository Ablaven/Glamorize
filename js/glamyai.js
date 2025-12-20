// Glamy AI v2 — retro outfit builder (canvas renderer)
(function () {
  "use strict";

  const state = {
    tops: { name: "Classic Top", img: "Images/items/top.jpg" },
    bottoms: { name: "Straight Leg", img: "Images/pants/straightleg.jpg" },
    shoes: { name: "White Sneakers", img: "Images/shoes/1.jpg" },
  };

  const imgCache = new Map();

  function setToast(msg) {
    const toast = document.getElementById("glmy2-toast");
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("is-visible");
    window.clearTimeout(setToast._t);
    setToast._t = window.setTimeout(() => toast.classList.remove("is-visible"), 1600);
  }

  function getCanvas() {
    return document.getElementById("glmy2-canvas");
  }

  function fitCover(srcW, srcH, dstW, dstH) {
    const srcRatio = srcW / srcH;
    const dstRatio = dstW / dstH;

    let drawW, drawH;
    if (srcRatio > dstRatio) {
      drawH = dstH;
      drawW = dstH * srcRatio;
    } else {
      drawW = dstW;
      drawH = dstW / srcRatio;
    }

    const dx = (dstW - drawW) / 2;
    const dy = (dstH - drawH) / 2;

    return { dx, dy, dw: drawW, dh: drawH };
  }

  function getRegions(w, h) {
    // Smaller clothing items that fit properly on the silhouette (silhouette stays same size)
    return {
      tops: { x: w * 0.40, y: h * 0.25, w: w * 0.20, h: h * 0.15 }, // Smaller top on chest area
      bottoms: { x: w * 0.40, y: h * 0.48, w: w * 0.20, h: h * 0.15 }, // Smaller bottoms on waist area  
      shoes: { x: w * 0.42, y: h * 0.70, w: w * 0.16, h: h * 0.12 }, // Smaller shoes on feet area
    };
  }

  function loadImage(src) {
    if (imgCache.has(src)) return imgCache.get(src);

    const img = new Image();
    img.decoding = "async";
    img.loading = "eager";

    const prom = new Promise((resolve, reject) => {
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error(`Failed to load image: ${src}`));
    });

    img.src = src;
    const record = { img, prom };
    imgCache.set(src, record);
    return record;
  }

  function resizeCanvasToDisplaySize(canvas) {
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const width = Math.max(1, Math.round(rect.width * dpr));
    const height = Math.max(1, Math.round(rect.height * dpr));

    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      return true;
    }
    return false;
  }

  async function render() {
    const canvas = getCanvas();
    if (!canvas) return;

    resizeCanvasToDisplaySize(canvas);

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const regions = getRegions(canvas.width, canvas.height);

    // Render order: bottoms -> tops -> shoes
    const order = ["bottoms", "tops", "shoes"];
    for (const cat of order) {
      const src = state[cat].img;
      const region = regions[cat];
      if (!src || !region) continue;

      try {
        const { img, prom } = loadImage(src);
        await prom;

        // Clip so each category only renders inside its region (prevents overlap)
        ctx.save();
        ctx.beginPath();
        ctx.rect(region.x, region.y, region.w, region.h);
        ctx.clip();

        const fit = fitCover(img.naturalWidth || 1, img.naturalHeight || 1, region.w, region.h);
        ctx.drawImage(img, region.x + fit.dx, region.y + fit.dy, fit.dw, fit.dh);
        ctx.restore();
      } catch {
        // If an image fails to load, skip it.
      }
    }
  }

  function pingCanvas() {
    const canvas = getCanvas();
    if (!canvas) return;
    canvas.classList.remove("glmy2-ping");
    void canvas.offsetWidth;
    canvas.classList.add("glmy2-ping");
  }

  async function exportPNG() {
    const canvas = getCanvas();
    if (!canvas) {
      setToast("Nothing to export");
      return;
    }

    // Make sure the latest frame is drawn before exporting.
    await render();

    const w = canvas.width;
    const h = canvas.height;
    const out = document.createElement("canvas");
    out.width = w;
    out.height = h;

    const ctx = out.getContext("2d");
    if (!ctx) {
      setToast("Export unavailable");
      return;
    }

    // Draw a solid background (so exported PNG isn't transparent)
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, w, h);

    // Draw silhouette (same asset as the page)
    try {
      const { img, prom } = loadImage("silhouette.png");
      await prom;
      // Cover-fit silhouette inside canvas
      const fit = fitCover(img.naturalWidth || 1, img.naturalHeight || 1, w, h);
      ctx.globalAlpha = 0.18;
      ctx.drawImage(img, fit.dx, fit.dy, fit.dw, fit.dh);
      ctx.globalAlpha = 1;
    } catch {
      // If silhouette can't be loaded, export without it.
    }

    // Draw outfit layers
    ctx.drawImage(canvas, 0, 0);

    const ts = new Date();
    const stamp = `${ts.getFullYear()}-${String(ts.getMonth() + 1).padStart(2, "0")}-${String(ts.getDate()).padStart(2, "0")}_${String(ts.getHours()).padStart(2, "0")}${String(ts.getMinutes()).padStart(2, "0")}`;
    const filename = `glamy-outfit_${stamp}.png`;

    try {
      const url = out.toDataURL("image/png");
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setToast("Downloaded");
    } catch {
      setToast("Download blocked");
    }
  }

  function estimatePrice(category, name, img) {
    // Simple price estimator (placeholder until real product catalog exists)
    // Uses category + a few keywords to feel realistic.
    const n = String(name || "").toLowerCase();
    const i = String(img || "").toLowerCase();

    if (category === "tops") {
      if (n.includes("jacket") || i.includes("jacket")) return 1199;
      if (n.includes("denim") || i.includes("denim")) return 999;
      if (n.includes("hoodie") || i.includes("hoodie")) return 849;
      if (n.includes("sweater") || i.includes("sweater")) return 799;
      return 499;
    }

    if (category === "bottoms") {
      if (n.includes("cargo") || i.includes("cargo")) return 899;
      if (n.includes("skirt") || i.includes("skirt")) return 699;
      if (n.includes("baggy") || i.includes("baggy")) return 799;
      return 749;
    }

    if (category === "shoes") {
      if (n.includes("heels") || i.includes("heels")) return 1099;
      if (n.includes("boots") || i.includes("boots")) return 1299;
      if (n.includes("loaf") || i.includes("loaf")) return 999;
      return 899;
    }

    return 0;
  }

  function updateShopLink() {
    const shop = document.getElementById("glmy2-shop");
    if (!shop) return;
    const params = new URLSearchParams({
      tops: state.tops.name,
      bottoms: state.bottoms.name,
      shoes: state.shoes.name,
    });
    shop.href = `itemspage.html?${params.toString()}`;
  }

  function updateReadout() {
    const elTops = document.getElementById("glmy2-label-tops");
    const elBottoms = document.getElementById("glmy2-label-bottoms");
    const elShoes = document.getElementById("glmy2-label-shoes");

    if (elTops) elTops.textContent = state.tops.name;
    if (elBottoms) elBottoms.textContent = state.bottoms.name;
    if (elShoes) elShoes.textContent = state.shoes.name;

    updateShopLink();
  }

  function setActiveCategory(category) {
    // Left-side "Components" buttons
    document.querySelectorAll("[data-glmy2-category]").forEach((btn) => {
      const isActive = btn.getAttribute("data-glmy2-category") === category;
      btn.classList.toggle("is-active", isActive);
      btn.setAttribute("aria-pressed", isActive ? "true" : "false");
    });

    // Keep ALL rows visible; only highlight the active one.
    document.querySelectorAll(".glmy2-row[data-row]").forEach((row) => {
      const rowCat = row.getAttribute("data-row");
      row.classList.toggle("is-active-row", rowCat === category);
      // Ensure legacy collapsed state is not applied.
      row.classList.remove("is-collapsed");
    });

    const row = document.querySelector(`.glmy2-row[data-row='${category}']`);
    if (row) row.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  async function selectItem(itemEl) {
    const category = itemEl.getAttribute("data-category");
    const name = itemEl.getAttribute("data-name") || "Selected";
    const img = itemEl.getAttribute("data-img");

    if (!category || !img) {
      setToast("Selection error");
      return;
    }

    // mark selection within row
    const row = itemEl.closest(".glmy2-row");
    if (row) {
      row.querySelectorAll(".glmy2-item").forEach((el) => el.classList.remove("is-selected"));
    }
    itemEl.classList.add("is-selected");

    state[category] = { name, img };
    updateReadout();

    await render();
    pingCanvas();

    setToast(`${category.toUpperCase()}: ${name}`);
  }

  async function shuffleAll() {
    for (const category of ["tops", "bottoms", "shoes"]) {
      const row = document.querySelector(`.glmy2-row[data-row='${category}']`);
      if (!row) continue;
      const items = Array.from(row.querySelectorAll(".glmy2-item"));
      if (!items.length) continue;
      const pick = items[Math.floor(Math.random() * items.length)];
      if (pick) {
        await selectItem(pick);
      }
    }
    setToast("New vibe generated");
  }

  function getSavedLook() {
    try {
      const raw = localStorage.getItem("glmy2:lastLook");
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return null;
      return parsed;
    } catch {
      return null;
    }
  }

  function setLoadButtonEnabled(enabled, title) {
    const btn = document.getElementById("glmy2-load");
    if (!btn) return;
    btn.disabled = !enabled;
    if (typeof title === "string") btn.title = title;
  }

  function syncSelectedThumbnailsFromState() {
    // Ensure the UI reflects the current state by selecting the item that matches the saved image.
    ["tops", "bottoms", "shoes"].forEach((category) => {
      const row = document.querySelector(`.glmy2-row[data-row='${category}']`);
      if (!row) return;

      const items = Array.from(row.querySelectorAll(`.glmy2-item[data-category='${category}']`));
      items.forEach((el) => el.classList.remove("is-selected"));

      const match = items.find((el) => (el.getAttribute("data-img") || "") === (state[category].img || ""));
      if (match) {
        match.classList.add("is-selected");
      } else if (items[0]) {
        // Fallback: select first item so the row never looks "empty"
        items[0].classList.add("is-selected");
      }
    });
  }

  function saveLookWithName(title) {
    try {
      // Persist "last look" (backwards compatible)
      const payload = {
        savedAt: new Date().toISOString(),
        state,
      };
      localStorage.setItem("glmy2:lastLook", JSON.stringify(payload));
      setLoadButtonEnabled(true, "Load your last saved look");

      // Also store as a multi-look entry (per user when logged in)
      if (window.glamData && typeof window.glamData.saveLook === "function") {
        window.glamData.saveLook({ title, state });
      }

      setToast(`"${title}" saved`);
    } catch {
      setToast("Saved");
    }
  }

  function openSaveModal() {
    const modal = document.getElementById("glmy2-save-modal");
    const input = document.getElementById("save-look-name");
    if (!modal || !input) return;

    // Pre-fill with a default name
    const now = new Date();
    const defaultName = `Look ${now.toLocaleDateString()} ${now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;
    input.value = defaultName;
    input.select();

    modal.classList.remove("hidden");
  }

  function closeSaveModal() {
    const modal = document.getElementById("glmy2-save-modal");
    if (modal) modal.classList.add("hidden");
  }

  function applyState(savedState, applyToUI) {
    if (!savedState || typeof savedState !== "object") return false;

    ["tops", "bottoms", "shoes"].forEach((cat) => {
      if (savedState && savedState[cat] && savedState[cat].img) {
        state[cat] = {
          name: savedState[cat].name || state[cat].name,
          img: savedState[cat].img,
        };
      }
    });

    if (applyToUI) {
      updateReadout();
      syncSelectedThumbnailsFromState();
    }

    return true;
  }

  function restoreSavedLook(applyToUI) {
    const parsed = getSavedLook();
    if (!parsed) {
      setLoadButtonEnabled(false, "No saved look yet");
      return false;
    }

    const savedState = parsed.state && typeof parsed.state === "object" ? parsed.state : parsed;

    setLoadButtonEnabled(true, "Load your last saved look");

    return applyState(savedState, applyToUI);
  }

  function setInitialFromDOM() {
    ["tops", "bottoms", "shoes"].forEach((category) => {
      const row = document.querySelector(`.glmy2-row[data-row='${category}']`);
      const selected = row ? row.querySelector(".glmy2-item.is-selected") : null;
      if (!selected) return;

      state[category] = {
        name: selected.getAttribute("data-name") || state[category].name,
        img: selected.getAttribute("data-img") || state[category].img,
      };
    });
  }

  function onResize() {
    render();
  }

  function getLookIdFromUrl() {
    const params = new URLSearchParams(window.location.search);
    return params.get("lookId");
  }

  document.addEventListener("DOMContentLoaded", async () => {
    // category buttons
    document.querySelectorAll("[data-glmy2-category]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const category = btn.getAttribute("data-glmy2-category");
        if (category) setActiveCategory(category);
      });
    });

    // item selection (delegation)
    document.addEventListener("click", (e) => {
      const t = e.target;
      const item = t && t.closest ? t.closest(".glmy2-item[data-category]") : null;
      if (item) {
        // fire and forget
        selectItem(item);
      }
    });

    // actions
    const shuffleBtn = document.getElementById("glmy2-shuffle");
    if (shuffleBtn) shuffleBtn.addEventListener("click", shuffleAll);

    const saveBtn = document.getElementById("glmy2-save");
    if (saveBtn) saveBtn.addEventListener("click", openSaveModal);

    const saveForm = document.getElementById("glmy2-save-form");
    if (saveForm) {
      saveForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const fd = new FormData(saveForm);
        const name = String(fd.get("name") || "").trim();
        if (name) {
          saveLookWithName(name);
          closeSaveModal();
        }
      });
    }

    const cancelBtn = document.getElementById("save-cancel");
    if (cancelBtn) cancelBtn.addEventListener("click", closeSaveModal);

    // Close modal when clicking outside
    const modal = document.getElementById("glmy2-save-modal");
    if (modal) {
      modal.addEventListener("click", (e) => {
        if (e.target === modal) closeSaveModal();
      });
    }

    const loadBtn = document.getElementById("glmy2-load");
    if (loadBtn) {
      loadBtn.addEventListener("click", async () => {
        const ok = restoreSavedLook(true);
        if (!ok) {
          setToast("No saved look yet");
          return;
        }
        await render();
        pingCanvas();
        setToast("Loaded saved look");
      });
    }

    const downloadBtn = document.getElementById("glmy2-download");
    if (downloadBtn) {
      downloadBtn.addEventListener("click", () => {
        // fire-and-forget
        exportPNG();
      });
    }

    const addBtn = document.getElementById("glmy2-add");
    if (addBtn) {
      addBtn.addEventListener("click", () => {
        // Add the current outfit pieces to the cart as separate items.
        if (window.glamCart && typeof window.glamCart.addItem === "function") {
          ["tops", "bottoms", "shoes"].forEach((cat) => {
            const it = state[cat];
            if (!it || !it.img) return;
            window.glamCart.addItem({
              id: `glmy:${cat}:${it.img}`,
              name: it.name || cat,
              img: it.img,
              price: estimatePrice(cat, it.name, it.img),
              qty: 1,
            });
          });
        } else if (typeof window.addToCart === "function") {
          window.addToCart();
        }

        setToast("Added to cart");
      });
    }

    // ALWAYS use the current DOM defaults (shoes folder) for fresh loads
    setInitialFromDOM();
    
    // If we were sent here with a specific saved look id, load it.
    const lookId = getLookIdFromUrl();
    if (lookId && window.glamData && typeof window.glamData.getLookById === "function") {
      const rec = window.glamData.getLookById(lookId);
      if (rec && rec.state) {
        applyState(rec.state, true);
      }
    }

    updateReadout();
    syncSelectedThumbnailsFromState();

    setActiveCategory("tops");

    await render();

    window.addEventListener("resize", onResize, { passive: true });
  });
})();
