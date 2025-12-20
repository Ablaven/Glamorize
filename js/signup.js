(function () {
  "use strict";

  function setMessage(msg, type) {
    const box = document.getElementById("auth-message");
    if (!box) return;
    box.textContent = msg;
    box.className = `mt-4 text-sm ${type === "error" ? "text-red-600" : "text-green-700"}`;
  }

  document.addEventListener("DOMContentLoaded", () => {
    const form = document.querySelector("form[data-auth='signup']") || document.querySelector("main form");
    if (!form) return;

    // If already logged in, go to profile
    if (window.glamAuth && window.glamAuth.currentUser && window.glamAuth.currentUser()) {
      window.location.href = "profile.html";
      return;
    }

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      const name = String(fd.get("name") || "");
      const email = String(fd.get("email") || "");
      const password = String(fd.get("password") || "");

      if (!window.glamAuth || typeof window.glamAuth.signup !== "function") {
        setMessage("Auth unavailable", "error");
        return;
      }

      const res = window.glamAuth.signup({ name, email, password });
      if (!res.ok) {
        setMessage(res.message || "Signup failed", "error");
        return;
      }

      setMessage("Account created. Redirecting...", "ok");
      window.location.href = "profile.html";
    });
  });
})();
