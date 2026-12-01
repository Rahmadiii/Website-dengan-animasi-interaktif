/**
 * Script Interaktivitas Form Login
 * Mengatur toggle visibilitas password, validasi input,
 * status loading tombol, dan alert error.
 */
(() => {
  "use strict";

  const togglePassword = document.getElementById("togglePassword");
  const passwordInput = document.getElementById("password");
  const emailInput = document.getElementById("email");

  const eyeIcon = togglePassword
    ? togglePassword.querySelector(".eye-icon")
    : null;

  const eyeOffIcon = togglePassword
    ? togglePassword.querySelector(".eye-off-icon")
    : null;

  const loginForm = document.getElementById("loginForm");
  const btnLogin = document.getElementById("btnLogin");
  const btnText = document.getElementById("btnText");

  const errorAlert = document.getElementById("errorAlert");
  const errorText = document.getElementById("errorText");

  const LABEL_DEFAULT = btnText
    ? btnText.textContent.trim() || "Masuk"
    : "Masuk";

  /* --------------------------------------------------
   * 0. Animasi ketikan mengambang per huruf di field input
   * -------------------------------------------------- */
  function attachInputTypingAnimation(inputEl) {
    if (!inputEl) return null;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return null;

    let wrapper = inputEl.parentElement;
    if (!wrapper.classList.contains("password-wrapper")) {
      wrapper = document.createElement("div");
      wrapper.className = "input-anim-wrapper";
      inputEl.parentNode.insertBefore(wrapper, inputEl);
      wrapper.appendChild(inputEl);
    }

    const mirror = document.createElement("div");
    mirror.className = "input-mirror";
    mirror.setAttribute("aria-hidden", "true");
    wrapper.insertBefore(mirror, inputEl.nextSibling);

    inputEl.classList.add("input-anim-active");

    let prevValue = inputEl.value || "";

    const renderMirror = (animateNew) => {
      const val = inputEl.value || "";
      const isPassword = inputEl.getAttribute("type") === "password";
      const displayChars = Array.from(val, (ch) => (isPassword ? "•" : ch));

      const addedCount = val.length - prevValue.length;
      const animateFrom =
        animateNew && addedCount > 0 ? val.length - addedCount : val.length;

      mirror.textContent = "";
      displayChars.forEach((ch, idx) => {
        const span = document.createElement("span");
        span.className =
          idx >= animateFrom ? "typed-char is-entering" : "typed-char";
        span.textContent = ch;
        mirror.appendChild(span);
      });

      mirror.scrollLeft = inputEl.scrollLeft;
      prevValue = val;
    };

    inputEl.addEventListener("input", () => renderMirror(true));
    inputEl.addEventListener("scroll", () => {
      mirror.scrollLeft = inputEl.scrollLeft;
    });

    renderMirror(false);
    return () => renderMirror(false);
  }

  const syncEmailMirror = attachInputTypingAnimation(emailInput);
  const syncPasswordMirror = attachInputTypingAnimation(passwordInput);

  /* --------------------------------------------------
   * 1. Toggle visibilitas password
   * -------------------------------------------------- */
  if (togglePassword && passwordInput) {
    togglePassword.addEventListener("click", () => {
      const isPassword = passwordInput.getAttribute("type") === "password";

      passwordInput.setAttribute("type", isPassword ? "text" : "password");

      if (typeof syncPasswordMirror === "function") {
        syncPasswordMirror();
      }

      if (eyeIcon && eyeOffIcon) {
        eyeIcon.style.display = isPassword ? "none" : "block";
        eyeOffIcon.style.display = isPassword ? "block" : "none";
      }
    });
  }

  /* --------------------------------------------------
   * 2. Helper error & reset
   * -------------------------------------------------- */
  function showError(message, targetInput) {
    if (errorAlert && errorText) {
      errorText.textContent = message;
      errorAlert.classList.add("show");
    }

    if (targetInput) {
      targetInput.classList.add("input-error");
      targetInput.focus();
    }

    // Animasi maskot ketika terjadi error
    if (window.mascot && typeof window.mascot.error === "function") {
      window.mascot.error();
    }
  }

  function clearErrors() {
    if (errorAlert) {
      errorAlert.classList.remove("show");
    }

    if (emailInput) {
      emailInput.classList.remove("input-error");
    }

    if (passwordInput) {
      passwordInput.classList.remove("input-error");
    }
  }

  // Bersihkan warning saat user mulai mengetik
  if (emailInput) {
    emailInput.addEventListener("input", clearErrors);
  }

  if (passwordInput) {
    passwordInput.addEventListener("input", clearErrors);
  }

  /* --------------------------------------------------
   * 3. Status morphing loading & sukses tombol
   * -------------------------------------------------- */
  function setLoading(isLoading) {
    if (!btnLogin) return;

    if (isLoading) {
      btnLogin.disabled = true;
      btnLogin.classList.remove("is-success");
      btnLogin.classList.add("is-loading");
      btnLogin.setAttribute("aria-busy", "true");

      if (emailInput) {
        emailInput.disabled = true;
      }

      if (passwordInput) {
        passwordInput.disabled = true;
      }
    } else {
      btnLogin.disabled = false;
      btnLogin.classList.remove("is-loading", "is-success");
      btnLogin.removeAttribute("aria-busy");

      if (btnText) {
        btnText.textContent = LABEL_DEFAULT;
      }

      if (emailInput) {
        emailInput.disabled = false;
      }

      if (passwordInput) {
        passwordInput.disabled = false;
      }
    }
  }

  /* --------------------------------------------------
   * 4. Validasi & simulasi submit login
   * -------------------------------------------------- */
  if (loginForm) {
    loginForm.addEventListener("submit", (e) => {
      e.preventDefault();
      clearErrors();

      const emailVal = emailInput ? emailInput.value.trim() : "";
      const passVal = passwordInput ? passwordInput.value : "";

      // Validasi email kosong
      if (!emailVal) {
        showError("Masukkan email.", emailInput);
        return;
      }

      // Validasi format email
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!emailRegex.test(emailVal)) {
        showError("Format email tidak valid.", emailInput);
        return;
      }

      // Validasi password kosong
      if (!passVal) {
        showError("Masukkan kata sandi.", passwordInput);
        return;
      }

      // Validasi panjang password
      if (passVal.length < 6) {
        showError(
          "Kata sandi harus terdiri dari minimal 6 karakter.",
          passwordInput,
        );
        return;
      }

      // Aktifkan loading
      setLoading(true);

      // Simulasi request API backend
      setTimeout(() => {
        // Morph dari lingkaran loading ke centang bulat berhasil
        btnLogin.classList.add("is-success");
        btnLogin.removeAttribute("aria-busy");

        // Animasi maskot sukses
        if (window.mascot && typeof window.mascot.success === "function") {
          window.mascot.success();
        }

        // Reset tombol kembali ke bentuk semula setelah beberapa saat
        setTimeout(() => {
          setLoading(false);
        }, 2200);
      }, 1200);
    });
  }
})();
