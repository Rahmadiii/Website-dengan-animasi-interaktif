(() => {
  "use strict";

  const svg =
    document.getElementById("bear-mascot") || document.getElementById("mascot");
  const emailInput = document.getElementById("email");
  const passwordInput = document.getElementById("password");
  const toggleBtn = document.getElementById("togglePassword");

  if (!svg || !emailInput || !passwordInput || typeof gsap === "undefined")
    return;

  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  const D = (s) => (reduceMotion ? 0 : s);

  /* ---------------- Referensi elemen SVG ---------------- */
  const $ = (sel) => svg.querySelector(sel);
  const body = $("#body");
  const head = $("#head");
  const face = $("#face");
  const eyeL = $("#eye-left");
  const eyeR = $("#eye-right");
  const eyesClosed = $("#eyes-closed");
  const pupilL = $("#pupil-left");
  const pupilR = $("#pupil-right");
  const mouth = $("#mouth");
  const mouthO = $("#mouth-o");
  const shadow = $("#bear-shadow");
  const armL = $("#left-arm");
  const forearmL = $("#left-forearm");
  const pawL = $("#left-paw");
  const armR = $("#right-arm");
  const forearmR = $("#right-forearm");
  const pawR = $("#right-paw");
  const referenceArms = $("#reference-arms");
  const referenceArmRight = $("#reference-arm-right");

  /* ---------------- Grup pembungkus ----------------
   * jumpG      : lompatan saat sukses
   *  └ bobG    : melayang naik-turun (badan + kepala + lengan ikut bareng)
   *     └ headShakeG : geleng kepala saat error (terpisah dari rotasi kepala biasa)
   */
  const NS = "http://www.w3.org/2000/svg";
  const makeGroup = (id) => {
    const g = document.createElementNS(NS, "g");
    g.setAttribute("id", id);
    return g;
  };
  const jumpG = makeGroup("bear-jump");
  const bobG = makeGroup("bear-bob");
  const headShakeG = makeGroup("bear-head-shake");

  body.parentNode.insertBefore(jumpG, body);
  headShakeG.appendChild(head);
  bobG.append(body, headShakeG, referenceArms, armL, armR);
  jumpG.appendChild(bobG);

  const VIEW_W = 300;
  const EYE_CENTER = { x: 150, y: 92 };
  const MAX_PUPIL_TRAVEL = 4.5;

  /* ---------------- Bentuk Path Mulut (semua 2 kurva Q agar morph mulus) ---------------- */
  const MOUTH = {
    smile: "M 136 113 Q 143 121 150 113 Q 157 121 164 113",
    happy: "M 136 113 Q 143 124 150 115 Q 157 124 164 113",
    password: "M 138 116 Q 144 117 150 116 Q 156 117 162 116",
    sad: "M 136 121 Q 143 113 150 117 Q 157 113 164 121",
    o: "O",
  };

  const ARM_POSES = {
    idle: {
      armL: 0,
      forearmL: 0,
      pawL: 0,
      armR: 0,
      forearmR: 0,
      pawR: 0,
      duration: 0.5,
      ease: "power2.out",
    },
    email: {
      armL: -6,
      forearmL: 8,
      pawL: 0,
      armR: 6,
      forearmR: -8,
      pawR: 0,
      duration: 0.45,
      ease: "power2.out",
    },
    password: {
      // Saat mengetik password tersembunyi, tangan berada di depan badan
      // dan tidak menutupi mata sehingga beruang dapat melihat field.
      armL: -4,
      forearmL: 8,
      pawL: 1,
      armR: 4,
      forearmR: -8,
      pawR: 1,
      duration: 0.5,
      ease: "power3.out",
    },

    error: {
      armL: 8,
      forearmL: 4,
      pawL: 0,
      armR: -8,
      forearmR: -4,
      pawR: 0,
      duration: 0.35,
      ease: "power2.out",
    },
    success: {
      // Tangan terangkat ke atas di samping kepala
      armL: 120,
      forearmL: 57,
      pawL: 1,
      armR: -120,
      forearmR: -57,
      pawR: 1,
      duration: 0.55,
      ease: "back.out(1.3)",
    },
  };

  /* ---------------- Titik Tumpu Sendi (koordinat SVG, bukan relatif bbox) ---------------- */
  gsap.set(head, { svgOrigin: "150 135" });
  gsap.set(headShakeG, { svgOrigin: "150 135" });
  gsap.set(armL, { svgOrigin: "95 155" });
  gsap.set(armR, { svgOrigin: "205 155" });
  gsap.set(forearmL, { svgOrigin: "75 195" });
  gsap.set(forearmR, { svgOrigin: "225 195" });
  gsap.set(eyeL, { svgOrigin: "122 92" });
  gsap.set(eyeR, { svgOrigin: "178 92" });
  if (shadow) gsap.set(shadow, { svgOrigin: "150 295" });
  if (mouthO) {
    gsap.set(mouthO, { svgOrigin: "150 115", scale: 0.2, opacity: 0 });
  }
  if (eyesClosed) gsap.set(eyesClosed, { opacity: 0 });

  /* ---------------- GSAP QuickTo ---------------- */
  const qPupilLX = gsap.quickTo(pupilL, "x", {
    duration: D(0.4),
    ease: "power3.out",
  });
  const qPupilLY = gsap.quickTo(pupilL, "y", {
    duration: D(0.4),
    ease: "power3.out",
  });
  const qPupilRX = gsap.quickTo(pupilR, "x", {
    duration: D(0.4),
    ease: "power3.out",
  });
  const qPupilRY = gsap.quickTo(pupilR, "y", {
    duration: D(0.4),
    ease: "power3.out",
  });
  const qHeadRot = gsap.quickTo(head, "rotation", {
    duration: D(0.95),
    ease: "power3.inOut",
  });
  const qCoverArmRot = referenceArmRight
    ? gsap.quickTo(referenceArmRight, "rotation", {
        duration: D(0.95),
        ease: "power3.inOut",
      })
    : () => {};
  // Putar seluruh siluet (badan, kepala, dan lengan) saat password terlihat.
  const qBodyRot = gsap.quickTo(bobG, "rotation", {
    duration: D(1),
    ease: "power3.inOut",
  });
  const qBodyScaleX = gsap.quickTo(bobG, "scaleX", {
    duration: D(1),
    ease: "power3.inOut",
  });
  gsap.set(bobG, { svgOrigin: "150 165", scaleX: 1 });
  if (referenceArmRight)
    gsap.set(referenceArmRight, { svgOrigin: "195 158", rotation: 0 });
  const qFaceX = gsap.quickTo(face, "x", {
    duration: D(0.55),
    ease: "power3.out",
  });
  const qFaceY = gsap.quickTo(face, "y", {
    duration: D(0.55),
    ease: "power3.out",
  });

  /* ---------------- State Internal ---------------- */
  const focusState = { email: false, password: false };
  const passwordWrap =
    passwordInput.closest(".password-wrapper") || passwordInput;

  let pointer = null;
  let lock = null; // "error" | "success" -> mengalahkan state fokus
  let lockTimer = null;
  let headShakeTl = null;
  let currentMouthState = MOUTH.smile;
  let currentArmPose = "idle";
  const emailLook = { v: 0 };

  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

  function syncFocus() {
    const a = document.activeElement;
    focusState.email = a === emailInput && !emailInput.disabled;
    focusState.password =
      !passwordInput.disabled && !!a && passwordWrap.contains(a);
  }

  function currentState() {
    if (lock) return lock;
    syncFocus();

    // Selama password masih terlihat, beruang tetap membuang muka
    // meskipun fokus/kursor sudah berpindah ke field lain.
    if (passwordInput.getAttribute("type") === "text") {
      return "password-visible";
    }

    if (focusState.password) return "password";
    if (focusState.email) return "email";
    return "idle";
  }

  function eyeCenterOnScreen() {
    const r = svg.getBoundingClientRect();
    const scale = r.width / VIEW_W || 1;
    return {
      x: r.left + EYE_CENTER.x * scale,
      y: r.top + EYE_CENTER.y * scale,
    };
  }

  function lookAt(px, py, falloff) {
    const c = eyeCenterOnScreen();
    const dx = px - c.x;
    const dy = py - c.y;
    const dist = Math.hypot(dx, dy) || 1;
    const k = Math.min(dist / falloff, 1) * MAX_PUPIL_TRAVEL;
    return { x: (dx / dist) * k, y: (dy / dist) * k, dx, dy };
  }

  function setMouth(target) {
    if (target === currentMouthState) return;
    currentMouthState = target;

    if (target === MOUTH.o) {
      gsap.to(mouth, { opacity: 0, duration: D(0.18), overwrite: "auto" });
      if (mouthO) {
        gsap.to(mouthO, {
          opacity: 1,
          scale: 1,
          duration: D(0.3),
          ease: "back.out(2)",
          overwrite: "auto",
        });
      }
    } else {
      if (mouthO) {
        gsap.to(mouthO, {
          opacity: 0,
          scale: 0.2,
          duration: D(0.18),
          overwrite: "auto",
        });
      }
      gsap.to(mouth, {
        opacity: 1,
        attr: { d: target },
        duration: D(0.32),
        ease: "power2.out",
        overwrite: "auto",
      });
    }
  }

  function applyArmPose(name) {
    // State password-visible menggunakan pose tangan yang sama dengan password.
    const poseName = name === "password-visible" ? "password" : name;
    const p = ARM_POSES[poseName] || ARM_POSES.idle;
    const d = D(p.duration);
    const lag = D(0.06); // lengan bawah menyusul sedikit -> gerakan lebih natural

    gsap.to(armL, {
      rotation: p.armL,
      duration: d,
      ease: p.ease,
      overwrite: "auto",
    });
    gsap.to(forearmL, {
      rotation: p.forearmL,
      duration: d,
      ease: p.ease,
      delay: lag,
      overwrite: "auto",
    });
    gsap.to(pawL, {
      opacity: p.pawL,
      duration: d * 0.7,
      ease: "power1.out",
      overwrite: "auto",
    });

    gsap.to(armR, {
      rotation: p.armR,
      duration: d,
      ease: p.ease,
      delay: D(0.04),
      overwrite: "auto",
    });
    gsap.to(forearmR, {
      rotation: p.forearmR,
      duration: d,
      ease: p.ease,
      delay: D(0.04) + lag,
      overwrite: "auto",
    });
    gsap.to(pawR, {
      opacity: p.pawR,
      duration: d * 0.7,
      ease: "power1.out",
      overwrite: "auto",
    });
  }

  /* ---------------- Render Utama (dipanggil lewat rAF) ---------------- */
  function render() {
    const state = currentState();

    let gaze = { x: 0, y: 0 };
    let headAngle = 0;
    let faceOffset = { x: 0, y: 0 };
    let targetMouth = MOUTH.smile;

    switch (state) {
      case "idle":
        targetMouth = MOUTH.smile;
        if (pointer) {
          const g = lookAt(pointer.x, pointer.y, 260);
          gaze = g;
          const nx = clamp(g.dx / 320, -1, 1);
          const ny = clamp(g.dy / 320, -1, 1);
          headAngle = nx * 5;
          faceOffset = { x: nx * 4, y: ny * 2.5 };
        }
        break;

      case "email":
        // Menoleh ke arah form (kanan) dan makin ke kanan seiring teks bertambah
        targetMouth = MOUTH.happy;
        gaze = { x: 2.2 + emailLook.v * 2.3, y: 1.5 };
        headAngle = 3 + emailLook.v * 3;
        faceOffset = { x: 2.5 + emailLook.v * 2.5, y: 1 };
        break;

      case "password":
        // Password masih tersembunyi: mata mengikuti posisi field password.
        targetMouth = MOUTH.password;
        {
          const r = passwordInput.getBoundingClientRect();
          const g = lookAt(
            r.left + r.width * 0.55,
            r.top + r.height * 0.5,
            360,
          );
          gaze = { x: g.x, y: g.y };
          headAngle = 5;
          faceOffset = { x: 2, y: 0 };
        }
        break;

      case "password-visible":
        // Password terlihat: kepala dan badan tetap tegak/netral.
        // Beruang hanya memejamkan mata dan mengangkat tangan untuk menutupinya.
        targetMouth = MOUTH.password;
        gaze = { x: 0, y: 0 };
        headAngle = 0;
        faceOffset = { x: 0, y: 0 };
        break;

      case "error":
        targetMouth = MOUTH.sad;
        gaze = { x: 0, y: 2 };
        faceOffset = { x: 0, y: 2 };
        break;

      case "success":
        targetMouth = MOUTH.happy;
        gaze = { x: 0, y: -0.5 };
        break;
    }

    qPupilLX(gaze.x);
    qPupilLY(gaze.y);
    qPupilRX(gaze.x);
    qPupilRY(gaze.y);
    qHeadRot(headAngle);
    // Tidak memiringkan atau memutar badan: hanya tangan yang menutup mata.
    qBodyRot(0);
    qBodyScaleX(1);
    qCoverArmRot(state === "password-visible" ? 128 : 0);
    qFaceX(faceOffset.x);
    qFaceY(faceOffset.y);

    // Kelopak tertutup hanya saat password benar-benar ditampilkan.
    if (eyesClosed) {
      const closed = state === "password-visible";
      gsap.to(eyesClosed, {
        opacity: closed ? 1 : 0,
        duration: D(0.18),
        overwrite: "auto",
      });
      gsap.to([eyeL, eyeR], {
        opacity: closed ? 0 : 1,
        duration: D(0.18),
        overwrite: "auto",
      });
    }

    setMouth(targetMouth);

    if (state !== currentArmPose) {
      currentArmPose = state;
      applyArmPose(state);
    }
  }

  let rafId = 0;
  function scheduleRender() {
    if (rafId) return;
    rafId = requestAnimationFrame(() => {
      rafId = 0;
      render();
    });
  }

  /* ---------------- Idle: Melayang & Kedip ---------------- */
  if (!reduceMotion) {
    gsap.to(bobG, {
      y: -5,
      duration: 2.8,
      repeat: -1,
      yoyo: true,
      ease: "sine.inOut",
    });

    if (shadow) {
      gsap.to(shadow, {
        scaleX: 0.9,
        opacity: 0.22,
        duration: 2.8,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });
    }
  }

  function blink() {
    const s = currentState();
    if (s === "idle" || s === "email") {
      gsap.fromTo(
        [eyeL, eyeR],
        { scaleY: 1 },
        {
          scaleY: 0.1,
          duration: 0.08,
          yoyo: true,
          repeat: 1,
          ease: "power1.inOut",
          overwrite: "auto",
        },
      );
    }
    // Loop pakai delayedCall sendiri, tidak bergantung pada onComplete tween
    gsap.delayedCall(gsap.utils.random(3.2, 5.8), blink);
  }

  /* ---------------- Lock state: error & sukses ---------------- */
  function setLock(name, seconds) {
    if (lockTimer) lockTimer.kill();
    lock = name;
    lockTimer = gsap.delayedCall(seconds, () => {
      lock = null;
      render(); // kembali ke pose sesuai fokus saat ini
    });
    render();
  }

  function showError() {
    setLock("error", 1.4);

    if (headShakeTl) headShakeTl.kill();
    headShakeTl = gsap.timeline({
      onComplete: () => gsap.set(headShakeG, { rotation: 0 }),
    });
    [-9, 9, -7, 7, -3, 3, 0].forEach((r) => {
      headShakeTl.to(headShakeG, {
        rotation: r,
        duration: D(0.09),
        ease: "power1.inOut",
      });
    });
  }

  function showSuccess() {
    setLock("success", 2.2);

    gsap.fromTo(
      jumpG,
      { y: 0 },
      {
        y: -14,
        duration: D(0.26),
        yoyo: true,
        repeat: 3,
        ease: "power1.out",
        overwrite: "auto",
        onComplete: () => gsap.set(jumpG, { y: 0 }),
      },
    );

    // Mata menyipit senang
    gsap.fromTo(
      [eyeL, eyeR],
      { scaleY: 1 },
      {
        scaleY: 0.2,
        duration: D(0.22),
        yoyo: true,
        repeat: 3,
        ease: "sine.inOut",
        overwrite: "auto",
      },
    );
  }

  /* ---------------- Event Listeners ---------------- */
  if (!reduceMotion) {
    window.addEventListener(
      "pointermove",
      (e) => {
        pointer = { x: e.clientX, y: e.clientY };
        if (currentState() === "idle") scheduleRender();
      },
      { passive: true },
    );

    document.documentElement.addEventListener("mouseleave", () => {
      pointer = null;
      scheduleRender();
    });
  }

  // Semua perubahan fokus lewat rAF: pindah email -> password tidak "berkedut" lewat pose idle
  emailInput.addEventListener("focus", scheduleRender);
  emailInput.addEventListener("blur", scheduleRender);
  passwordWrap.addEventListener("focusin", scheduleRender);
  passwordWrap.addEventListener("focusout", scheduleRender);

  // Klik tombol mata tidak boleh mencuri fokus dari input password
  if (toggleBtn) {
    toggleBtn.addEventListener("mousedown", (e) => e.preventDefault());
  }

  // Pandangan mengikuti panjang teks email
  emailInput.addEventListener("input", () => {
    const target = clamp(emailInput.value.length / 28, 0, 1);
    gsap.to(emailLook, {
      v: target,
      duration: D(0.7),
      ease: "power2.out",
      overwrite: true,
      onUpdate: scheduleRender,
    });
  });

  // Tangan sedikit bereaksi saat mengetik password
  passwordInput.addEventListener("input", () => {
    if (currentState() !== "password") return;
    gsap.fromTo(
      [forearmL, forearmR],
      { y: 0 },
      {
        y: -2,
        duration: 0.07,
        yoyo: true,
        repeat: 1,
        ease: "power1.inOut",
        overwrite: "auto",
      },
    );
  });

  // Password ditampilkan / disembunyikan -> mata tertutup + kepala berpaling <-> pose normal
  new MutationObserver(scheduleRender).observe(passwordInput, {
    attributes: true,
    attributeFilter: ["type", "disabled"],
  });
  new MutationObserver(scheduleRender).observe(emailInput, {
    attributes: true,
    attributeFilter: ["disabled"],
  });

  window.addEventListener("resize", scheduleRender);

  if (!reduceMotion) {
    gsap.delayedCall(gsap.utils.random(2, 4), blink);
  }
  render();

  window.mascot = {
    error: showError,
    success: showSuccess,
    refresh: scheduleRender,
  };
})();
