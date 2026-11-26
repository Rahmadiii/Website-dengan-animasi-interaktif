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
  const btnSpinner = document.getElementById("btnSpinner");
  const btnText = document.getElementById("btnText");

  const errorAlert = document.getElementById("errorAlert");
  const errorText = document.getElementById("errorText");

  const LABEL_DEFAULT = "Sign In";

  /* --------------------------------------------------
   * 1. Toggle visibilitas password
   * -------------------------------------------------- */
  if (togglePassword && passwordInput) {
    togglePassword.addEventListener("click", () => {
      const isPassword = passwordInput.getAttribute("type") === "password";

      passwordInput.setAttribute("type", isPassword ? "text" : "password");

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
   * 3. Status loading tombol
   * -------------------------------------------------- */
  function setLoading(isLoading) {
    if (!btnLogin) return;

    if (isLoading) {
      btnLogin.disabled = true;

      if (btnSpinner) {
        btnSpinner.style.display = "inline-block";
      }

      if (btnText) {
        btnText.textContent = "Signing in...";
      }

      if (emailInput) {
        emailInput.disabled = true;
      }

      if (passwordInput) {
        passwordInput.disabled = true;
      }
    } else {
      btnLogin.disabled = false;

      if (btnSpinner) {
        btnSpinner.style.display = "none";
      }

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
        showError("Please enter your Email", emailInput);
        return;
      }

      // Validasi format email
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!emailRegex.test(emailVal)) {
        showError("Invalid Email format", emailInput);
        return;
      }

      // Validasi password kosong
      if (!passVal) {
        showError("please enter your password", passwordInput);
        return;
      }

      // Validasi panjang password
      if (passVal.length < 6) {
        showError("Password must be at least 6 characters long", passwordInput);
        return;
      }

      // Aktifkan loading
      setLoading(true);

      // Simulasi request API backend
      setTimeout(() => {
        setLoading(false);

        // Simulasi login berhasil
        btnLogin.classList.add("btn-success");

        if (btnText) {
          btnText.textContent = "Login Success !";
        }

        // Animasi maskot sukses
        if (window.mascot && typeof window.mascot.success === "function") {
          window.mascot.success();
        }

        // Reset tombol setelah beberapa saat
        setTimeout(() => {
          btnLogin.classList.remove("btn-success");

          if (btnText) {
            btnText.textContent = LABEL_DEFAULT;
          }
        }, 2200);
      }, 1200);
    });
  }
})();
