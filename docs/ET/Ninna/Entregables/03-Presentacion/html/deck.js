(function () {
  const root = document.documentElement;
  const slides = [...document.querySelectorAll(".slide")];
  const stage = document.querySelector(".stage");
  const bar = document.querySelector(".progress > span");
  const counter = document.querySelector("[data-counter]");
  const label = document.querySelector("[data-section-label]");
  const dotsWrap = document.querySelector("[data-dots]");
  const notes = document.querySelector(".speaker");
  const notesSay = document.querySelector("[data-note-say]");
  const notesBtn = document.querySelector("[data-notes-toggle]");
  const intro = document.querySelector(".intro");
  let index = 0;
  let leaving = false;
  const pad2 = (n) => String(n).padStart(2, "0");

  slides.forEach((s, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.setAttribute("aria-label", "Ir a la lámina " + (i + 1) + (s.dataset.section ? ", " + s.dataset.section : ""));
    b.addEventListener("click", (e) => {
      e.stopPropagation();
      go(i);
    });
    dotsWrap.append(b);
  });
  const dots = [...dotsWrap.children];

  function fit() {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const fluid = vw < 860 || vw < vh * 1.05;
    root.classList.toggle("is-fluid", fluid);
    if (fluid) {
      root.style.removeProperty("--s");
      return;
    }
    const pad = Math.max(8, Math.min(28, Math.min(vw, vh) * 0.028));
    const s = Math.min((vw - pad * 2) / 1280, (vh - pad * 2) / 720);
    root.style.setProperty("--s", s.toFixed(4));
  }

  const reduceQ = matchMedia("(prefers-reduced-motion: reduce)");
  function countUp(sl) {
    sl.querySelectorAll("[data-count]").forEach((el) => {
      const to = +el.dataset.count;
      const from = +(el.dataset.from || 0);
      cancelAnimationFrame(el._raf);
      el.textContent = String(to);
      if (reduceQ.matches || root.classList.contains("is-intro")) return;
      el.textContent = String(from);
      const t0 = performance.now() + 180;
      const dur = 900;
      const step = (t) => {
        const p = Math.min(1, Math.max(0, (t - t0) / dur));
        const e = 1 - Math.pow(1 - p, 3);
        el.textContent = String(Math.round(from + (to - from) * e));
        if (p < 1) el._raf = requestAnimationFrame(step);
      };
      el._raf = requestAnimationFrame(step);
    });
  }

  function endIntro() {
    if (!root.classList.contains("is-intro")) return;
    root.classList.remove("is-intro");
    if (intro) {
      intro.classList.add("out");
      setTimeout(() => intro.remove(), 420);
    }
    countUp(slides[index]);
    ["keydown", "pointerdown", "touchstart"].forEach((t) => window.removeEventListener(t, skip, true));
  }
  function skip(e) {
    if (!root.classList.contains("is-intro")) return;
    e.stopPropagation();
    if (e.type === "keydown") e.preventDefault();
    endIntro();
  }
  if (root.classList.contains("is-intro")) {
    ["keydown", "pointerdown", "touchstart"].forEach((t) => window.addEventListener(t, skip, true));
    setTimeout(endIntro, 2400);
  } else if (intro) {
    intro.remove();
  }

  const clamp = (n) => Math.max(0, Math.min(slides.length - 1, n));
  function go(n) {
    const t = clamp(n);
    if (leaving || t === index) return;
    const cur = slides[index];
    cur.classList.remove("is-active");
    cur.classList.add("is-leaving");
    leaving = true;
    const reduce = reduceQ.matches;
    setTimeout(() => {
      cur.classList.remove("is-leaving");
      index = t;
      show();
      leaving = false;
    }, reduce ? 0 : 200);
  }
  function show() {
    slides.forEach((s, i) => {
      const on = i === index;
      s.classList.toggle("is-active", on);
      s.setAttribute("aria-hidden", on ? "false" : "true");
      dots[i].classList.toggle("is-on", on);
      dots[i].setAttribute("aria-current", on ? "true" : "false");
      if (on) s.scrollTop = 0;
    });
    const s = slides[index];
    root.classList.toggle("on-navy", s.classList.contains("navy"));
    bar.style.width = ((index + 1) / slides.length) * 100 + "%";
    counter.textContent = pad2(index + 1) + " / " + pad2(slides.length);
    label.innerHTML = "<b>" + pad2(index + 1) + "</b>" + (s.dataset.section || "") + (s.dataset.presenter ? " · " + s.dataset.presenter : "");
    notesSay.textContent = s.dataset.say || "";
    const noteHead = notes.querySelector("span");
    if (noteHead) noteHead.textContent = s.dataset.presenter || "";
    document.title = (s.dataset.section || "ET") + " · ET · Cuidarte+";
    countUp(s);
    const hash = "#" + (index + 1);
    if (location.hash !== hash) history.replaceState(null, "", hash);
  }
  function toggleNotes() {
    notes.classList.toggle("is-on");
    notesBtn.classList.toggle("is-on", notes.classList.contains("is-on"));
    notesBtn.setAttribute("aria-pressed", notes.classList.contains("is-on") ? "true" : "false");
  }
  function toggleFull() {
    if (!document.fullscreenElement) root.requestFullscreen && root.requestFullscreen();
    else document.exitFullscreen();
  }

  document.querySelector("[data-prev]").addEventListener("click", (e) => {
    e.stopPropagation();
    go(index - 1);
  });
  document.querySelector("[data-next]").addEventListener("click", (e) => {
    e.stopPropagation();
    go(index + 1);
  });
  notesBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    toggleNotes();
  });
  document.querySelector("[data-full]").addEventListener("click", (e) => {
    e.stopPropagation();
    toggleFull();
  });
  document.addEventListener("click", (e) => {
    const jump = e.target.closest("[data-goto]");
    if (!jump) return;
    e.preventDefault();
    e.stopPropagation();
    go(+jump.dataset.goto);
  });
  document.addEventListener("keydown", (e) => {
    if (document.querySelector(".lb.is-on") || document.querySelector(".eg.is-on")) return;
    if (e.target.closest && e.target.closest("button") && (e.key === " " || e.key === "Enter")) return;
    if (["ArrowRight", "ArrowDown", "PageDown", " ", "Spacebar"].includes(e.key)) {
      e.preventDefault();
      go(index + 1);
    } else if (["ArrowLeft", "ArrowUp", "PageUp", "Backspace"].includes(e.key)) {
      e.preventDefault();
      go(index - 1);
    } else if (e.key === "Home") go(0);
    else if (e.key === "End") go(slides.length - 1);
    else if (e.key.toLowerCase() === "n") toggleNotes();
    else if (e.key.toLowerCase() === "f") toggleFull();
    else if (e.key === "Escape") {
      notes.classList.remove("is-on");
      notesBtn.classList.remove("is-on");
    }
  });

  let sx = 0;
  let sy = 0;
  stage.addEventListener("touchstart", (e) => {
    sx = e.changedTouches[0].clientX;
    sy = e.changedTouches[0].clientY;
  }, { passive: true });
  stage.addEventListener("touchend", (e) => {
    const dx = e.changedTouches[0].clientX - sx;
    const dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.25) go(index + (dx < 0 ? 1 : -1));
  }, { passive: true });

  window.addEventListener("hashchange", () => {
    const n = parseInt(location.hash.slice(1), 10);
    if (Number.isFinite(n)) go(n - 1);
  });
  window.addEventListener("resize", fit);
  if (window.visualViewport) window.visualViewport.addEventListener("resize", fit);
  fit();
  const h = parseInt(location.hash.slice(1), 10);
  index = Number.isFinite(h) ? clamp(h - 1) : 0;
  show();

  const lb = document.querySelector("[data-lb]");
  const img = lb.querySelector("img");
  const cap = lb.querySelector("p");
  const closeBtn = lb.querySelector("[data-lb-close]");
  let last = null;
  function openLb(t) {
    last = t;
    const pic = t.querySelector("img");
    img.src = pic.currentSrc || pic.src;
    img.alt = pic.alt;
    cap.textContent = t.dataset.cap || pic.alt;
    lb.classList.add("is-on");
    lb.setAttribute("aria-hidden", "false");
    closeBtn.focus({ preventScroll: true });
  }
  function closeLb() {
    if (!lb.classList.contains("is-on")) return;
    lb.classList.remove("is-on");
    lb.setAttribute("aria-hidden", "true");
    img.removeAttribute("src");
    if (last) last.focus({ preventScroll: true });
  }
  document.querySelectorAll(".shot[data-cap]").forEach((b) => {
    b.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      openLb(b);
    });
  });
  closeBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    closeLb();
  });
  lb.addEventListener("click", (e) => {
    if (e.target === lb) closeLb();
  });
  window.addEventListener("keydown", (e) => {
    if (!lb.classList.contains("is-on")) return;
    e.stopPropagation();
    if (e.key === "Escape" || e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      closeLb();
    } else if (e.key === "Tab") {
      e.preventDefault();
      closeBtn.focus();
    }
  }, true);

  /* Galerías de evidencia por lámina. Capturas de esta ET, con datos de pacientes de prueba difuminados */
  const EV = "assets/ev/";
  const it = (f, label, desc) => ({ src: EV + f, label: label, desc: desc });
  const EG = {
    "sc-run": {
      title: "Suite de interfaz · 10 de 10 escenarios",
      items: [
        it("02-medico-pacientes.png", "Flujos críticos", "Cinco escenarios en Gherkin con Cucumber y Selenium, 32 de 32 pasos en unos 16 s, 9-12-2026."),
        it("08-medico-alta-paciente.png", "Alta de paciente", "El médico da de alta un paciente y la ficha queda visible (RF-2.3). Datos de prueba difuminados."),
        it("10-medico-alta-examen.png", "Alta de examen", "El médico registra exámenes desde la ficha del paciente (RF-3.1). Datos de prueba difuminados."),
        it("12-admin-edicion-paciente.png", "Edición por administrador", "El administrador edita un paciente existente (RF-2.4). Datos de prueba difuminados."),
        it("19-cucumber-oficial.png", "Corrida oficial", "Reportes de Cucumber del 15-12-2026: interfaz 10 de 10 en unos 55 s y API 10 de 10. Manifiesto en Evidencias/ET-04/CORRIDA_OFICIAL.md.")
      ]
    },
    "sc-bloque1": {
      title: "Primer bloque · cinco de cinco escenarios",
      items: [it("18-cucumber-bloque1.png", "Primer bloque", "Reporte del primer bloque, cinco de cinco escenarios de flujos críticos UI, 9 de diciembre.")]
    },
    "sc-auth": {
      title: "Paciente a sus resultados",
      items: [it("01-paciente-mis-resultados.png", "RF-4.1", "Login de paciente y vista Mis Resultados. Escenario aprobado.")]
    },
    "sc-humo": {
      title: "Médico · pacientes y exámenes",
      items: [
        it("02-medico-pacientes.png", "Pacientes", "Búsqueda de pacientes por RUT tras el login del médico (RF-2.2)."),
        it("03-medico-examenes.png", "Exámenes", "Pantalla de exámenes del médico (RB-3)."),
        it("09-medico-edicion-paciente.png", "Edición", "Edición de paciente por el médico. Datos de prueba difuminados.")
      ]
    },
    "sc-exa": {
      title: "Administrador · usuarios y auditoría",
      items: [
        it("04-admin-usuarios.png", "Usuarios", "Panel de usuarios del administrador (RF-2.6). Usuarios y correos difuminados."),
        it("05-admin-auditoria.png", "Auditoría", "Listado de auditoría del administrador (RF-5.1). El registro 14 lo insertó un paciente.")
      ]
    },
    "sc-pac": {
      title: "Paciente en rutas de administración",
      items: [
        it("06-paciente-ruta-usuarios.png", "Usuarios bloqueado", "El paciente navega hacia usuarios y la interfaz no entrega el panel (RB-1)."),
        it("13-paciente-pantalla-pacientes.png", "Pacientes visible", "La pantalla de pacientes aparece al paciente, pero la API rechaza su alta con 403. El control efectivo está en la API.")
      ]
    },
    "sc-rbac": {
      title: "Cierre de sesión · HZ-09",
      items: [it("07-despues-logout-cliente.png", "Vuelta al login", "Tras cerrar sesión la interfaz vuelve al login. El mismo token sigue respondiendo 200 en la API, CP-02 no cumple.")]
    },
    "et03-h2": {
      title: "HZ-09 · token sin revocar",
      items: [it("07-despues-logout-cliente.png", "Cliente en el login", "El cierre solo limpia el navegador. Con el mismo token la API sigue respondiendo 200.")]
    },
    "et03-h8": {
      title: "HZ-12 · auditoría abierta",
      items: [it("05-admin-auditoria.png", "Registro 14", "El registro 14, con texto arbitrario, lo insertó un paciente con su propio token. La API respondió 201.")]
    },
    "et03-h9": {
      title: "HZ-16 · baja física",
      items: [it("10-medico-alta-examen.png", "Exámenes del médico", "La baja de un examen borra la fila en la base y no hace una baja lógica con confirmación. Datos de prueba difuminados.")]
    },
    "eg-jmeter": {
      title: "JMeter · escritura a 200 usuarios, 15-12-2026",
      items: [it("jmeter-escritura-200.png", "Escritura · 0 % error", "Dashboard del escalón de 200 usuarios. El p95 de alta, edición y bajas queda entre 577 y 608 ms.")]
    },
    "eg-lh": {
      title: "Lighthouse · Slow 4G, 15-12-2026",
      items: [it("lh-slow4g.png", "Portada en Slow 4G", "Puntaje 65. First Contentful Paint y Largest Contentful Paint en 5,3 s. En red local la portada queda en 4 ms.")]
    },
    "eg-compat": {
      title: "Compatibilidad · Chrome 158 el 8-12 y el resto el 15-12",
      items: [
        it("chrome-desktop-1440.png", "Chrome 158 · 1440", "Login en dos columnas, formulario usable."),
        it("chrome-tablet-768.png", "Chrome 158 · 768", "El formulario se mantiene usable."),
        it("chrome-mobile-390.png", "Chrome 158 · 390", "El diseño no pasa a una columna y la imagen se recorta. Campos y botón siguen visibles, HZ-07."),
        it("chromium-1440-login.png", "Chromium 160 · 1440", "Segunda versión del motor de Chrome. El login es usable a 1440 px."),
        it("firefox-390-login.png", "Firefox 162 · 390", "El login no pasa a una columna."),
        it("webkit-390-login.png", "WebKit 27.2 · 390", "Motor de Safari. El login no pasa a una columna.")
      ]
    },
    "eg-sonar": {
      title: "SonarQube · 9-12-2026",
      items: [
        it("01-backend-resumen.png", "Backend", "Seguridad C con 3 vulnerabilidades y 0 defectos."),
        it("02-backend-issues.png", "Backend · hallazgos", "CORS abierto, tope de carga sin justificar y cabecera que revela Express."),
        it("03-frontend-resumen.png", "Frontend", "Seguridad A y fiabilidad C por 15 defectos."),
        it("04-frontend-issues.png", "Frontend · hallazgos", "Catorce llamadas asíncronas sin esperar y una fuente sin familia genérica.")
      ]
    },
    "eg-usab": {
      title: "Usabilidad · revisión heurística, 9-12-2026",
      items: [
        it("01-login-campos-vacios.png", "Mensajes", "Con campos vacíos, el login indica en español qué dato falta."),
        it("15-contraste-encabezado.png", "Contraste", "Encabezado de 29,75 px con contraste 3,2 a 1."),
        it("16-login-390.png", "Login a 390 px", "El contenedor sigue en fila y la columna del formulario mide 195 px."),
        it("17-boton-390.png", "Botones a 390 px", "Cargar Nuevo Examen parte su texto y los íconos del encabezado miden 37 px."),
        it("10-movil-inicio-medico.png", "Inicio en móvil", "El menú pasa al ícono de tres líneas y las tarjetas se apilan."),
        it("09-examenes-medico.png", "Orden de navegación", "El menú abre Exámenes Médicos sin elegir paciente, HZ-08.")
      ]
    }
  };

  const egModal = document.querySelector("[data-eg-modal]");
  const egTitle = egModal.querySelector("[data-eg-title]");
  const egCount = egModal.querySelector("[data-eg-count]");
  const egImg = egModal.querySelector("[data-eg-img]");
  const egLabel = egModal.querySelector("[data-eg-label]");
  const egDesc = egModal.querySelector("[data-eg-desc]");
  const egThumbs = egModal.querySelector("[data-eg-thumbs]");
  const egPrev = egModal.querySelector("[data-eg-prev]");
  const egNext = egModal.querySelector("[data-eg-next]");
  const egClose = egModal.querySelector("[data-eg-close]");
  let egKey = null;
  let egIndex = 0;
  let egLast = null;

  function egItems() {
    return (EG[egKey] && EG[egKey].items) || [];
  }

  function renderEg() {
    const pack = EG[egKey];
    const items = egItems();
    if (!pack || !items.length) return;
    const item = items[egIndex];
    egTitle.textContent = pack.title;
    egCount.textContent = egIndex + 1 + " / " + items.length;
    egImg.src = item.src;
    egImg.alt = item.label;
    egLabel.textContent = item.label;
    egDesc.textContent = item.desc;
    egPrev.disabled = items.length < 2;
    egNext.disabled = items.length < 2;
    egThumbs.querySelectorAll("button").forEach((b, i) => {
      b.classList.toggle("is-on", i === egIndex);
      b.setAttribute("aria-selected", i === egIndex ? "true" : "false");
    });
  }

  function buildThumbs() {
    egThumbs.innerHTML = "";
    egItems().forEach((item, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.setAttribute("role", "tab");
      b.setAttribute("aria-label", item.label);
      b.innerHTML = '<img src="' + item.src + '" alt=""><span class="eg-thumb-label">' + item.label + "</span>";
      b.addEventListener("click", (e) => {
        e.stopPropagation();
        egIndex = i;
        renderEg();
      });
      egThumbs.append(b);
    });
  }

  function openEg(key, trigger) {
    if (!EG[key] || !EG[key].items.length) return;
    egKey = key;
    const startAt = trigger && trigger.dataset ? parseInt(trigger.dataset.egI || "0", 10) : 0;
    egIndex = startAt >= 0 && startAt < EG[key].items.length ? startAt : 0;
    egLast = trigger || null;
    buildThumbs();
    renderEg();
    egModal.classList.add("is-on");
    egModal.setAttribute("aria-hidden", "false");
    egClose.focus({ preventScroll: true });
  }

  function closeEg() {
    if (!egModal.classList.contains("is-on")) return;
    egModal.classList.remove("is-on");
    egModal.setAttribute("aria-hidden", "true");
    egImg.removeAttribute("src");
    egKey = null;
    if (egLast) egLast.focus({ preventScroll: true });
  }

  function stepEg(dir) {
    const items = egItems();
    if (items.length < 2) return;
    egIndex = (egIndex + dir + items.length) % items.length;
    renderEg();
  }

  document.addEventListener("click", (e) => {
    const openBtn = e.target.closest("[data-eg]");
    if (!openBtn || openBtn.closest(".eg") || !EG[openBtn.dataset.eg]) return;
    e.preventDefault();
    e.stopPropagation();
    openEg(openBtn.dataset.eg, openBtn);
  });

  document.addEventListener("keydown", (e) => {
    if (egModal.classList.contains("is-on")) return;
    const host = e.target.closest("[data-eg]");
    if (!host || !EG[host.dataset.eg]) return;
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    openEg(host.dataset.eg, host);
  });

  egPrev.addEventListener("click", (e) => {
    e.stopPropagation();
    stepEg(-1);
  });
  egNext.addEventListener("click", (e) => {
    e.stopPropagation();
    stepEg(1);
  });
  egClose.addEventListener("click", (e) => {
    e.stopPropagation();
    closeEg();
  });
  egModal.addEventListener("click", (e) => {
    if (e.target === egModal) closeEg();
  });
  window.addEventListener("keydown", (e) => {
    if (!egModal.classList.contains("is-on")) return;
    e.stopPropagation();
    if (e.key === "Escape") {
      e.preventDefault();
      closeEg();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      stepEg(-1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      stepEg(1);
    }
  }, true);
})();
