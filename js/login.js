(function () {
  "use strict";

  function getRedirectTarget() {
    const params = new URLSearchParams(window.location.search);
    return params.get("redirect") || "profile.html";
  }

  function setMessage(msg, type) {
    const box = document.getElementById("auth-message");
    if (!box) return;
    box.textContent = msg;
    box.className = `mt-4 text-sm ${type === "error" ? "text-red-600" : "text-green-700"}`;
  }

  document.addEventListener("DOMContentLoaded", () => {
    const form = document.querySelector("form[data-auth='login']") || document.querySelector("main form");
    if (!form) return;

    // If already logged in, go to profile
    if (window.glamAuth && window.glamAuth.currentUser && window.glamAuth.currentUser()) {
      window.location.href = "profile.html";
      return;
    }

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      const email = String(fd.get("email") || "");
      const password = String(fd.get("password") || "");

      if (!window.glamAuth || typeof window.glamAuth.login !== "function") {
        setMessage("Auth unavailable", "error");
        return;
      }

      const res = window.glamAuth.login({ email, password });
      if (!res.ok) {
        setMessage(res.message || "Login failed", "error");
        return;
      }

      setMessage("Logged in successfully", "ok");
      window.location.href = getRedirectTarget();
    });
  });
})();
