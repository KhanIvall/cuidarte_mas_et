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

  /* Galerías por punto (láminas 7 y 8 · Nicolás) — evidencias ET de este repo */
  const E4 = "../../../../../../Evidencias/ET-04/";
  const EG = {
    "inc-01": {
      title: "INC-01 · bcrypt en el login",
      items: [
        {
          src: "assets/evidencias/inc01-login-api.png",
          label: "1 · Retest API de login",
          desc: "El seed medico inicia sesión con HTTP 200 y un intento inválido responde 401. El compare usa bcrypt, no texto plano."
        },
        {
          src: "assets/evidencias/inc01-hashes-db.png",
          label: "2 · Hashes en la base",
          desc: "admin, medico y paciente quedan con prefijo $2b$10$ y largo 60: contraseñas almacenadas con bcrypt costo 10."
        },
        {
          src: "assets/evidencias/auth01-step03-assert-login.png",
          label: "3 · UI sigue en login",
          desc: "AUTH-01: tras credenciales inválidas la UI permanece en /login."
        },
        {
          src: "assets/evidencias/auth01-step04-mensaje.png",
          label: "4 · Mensaje de rechazo",
          desc: "AUTH-01: se muestra el mensaje de credenciales inválidas, alineado al HTTP 401 de la API."
        },
        {
          src: "assets/evidencias/auth02-step03-home.png",
          label: "5 · Home médico",
          desc: "AUTH-02: con clave correcta el médico entra al home."
        },
        {
          src: "assets/evidencias/auth02-step04-rol.png",
          label: "6 · Rol Médico",
          desc: "AUTH-02: la interfaz afirma el rol Médico. Camino feliz del mismo INC-01."
        }
      ]
    },
    "inc-02": {
      title: "INC-02 · JWT sin valor por defecto",
      items: [
        {
          src: "assets/evidencias/inc02-jwt-module.png",
          label: "jwt.js fail-fast",
          desc: "getJwtSecret() lee process.env.JWT_SECRET y lanza error si falta. No hay valor por defecto en código."
        },
        {
          src: "assets/evidencias/inc02-jwt-grep.png",
          label: "Grep sin fallback",
          desc: "Búsqueda de JWT_SECRET || en BACKEND/src: sin hardcode. El secreto solo viene del entorno; .env ya no está en el repo (PR #14)."
        },
        {
          src: "assets/evidencias/inc02-ui-jwt-sesion.png",
          label: "UI · JWT presente tras login",
          desc: "En la plataforma, con sesión iniciada, localStorage.token está PRESENTE (JWT acotado + claims). El secreto de entorno firma ese token."
        }
      ]
    },
    "inc-03": {
      title: "INC-03 · logout con denylist",
      items: [
        {
          src: "assets/evidencias/inc03-logout-api.png",
          label: "Retest API (revocación)",
          desc: "Con token activo GET /examenes → 200; tras POST /logout, el mismo Bearer responde 401. El JWT quedó revocado en denylist."
        },
        {
          src: "assets/evidencias/inc03-ui-jwt-sesion.png",
          label: "UI · JWT presente",
          desc: "Antes del logout: localStorage.token PRESENTE (JWT acotado). Hay sesión que luego se revoca."
        },
        {
          src: "assets/evidencias/inc03-ui-jwt-logout.png",
          label: "UI · JWT ausente + /login",
          desc: "Tras logout: token AUSENTE en el navegador y pantalla de login. Complementa el 401 de la API."
        }
      ]
    },
    "inc-07": {
      title: "INC-07 · protección de /roles",
      items: [
        {
          src: "assets/evidencias/inc07-roles-api.png",
          label: "1 · Matriz API 401/403/200",
          desc: "Sin token: 401. Médico: 403. Administrador: 200. La ruta exige JWT y rol admin."
        },
        {
          src: "assets/evidencias/rbac01-step03-usuarios.png",
          label: "2 · Médico intenta usuarios",
          desc: "RBAC-01: el médico navega hacia usuarios/admin y no obtiene el panel."
        },
        {
          src: "assets/evidencias/rbac01-medico-bloqueado.png",
          label: "3 · Médico bloqueado",
          desc: "Resultado del escenario: sin acceso al panel de administración."
        },
        {
          src: "assets/evidencias/rbac02-step03-usuarios.png",
          label: "4 · Admin abre usuarios",
          desc: "RBAC-02: el administrador sí entra a la vista de usuarios."
        },
        {
          src: "assets/evidencias/rbac02-step04-lista.png",
          label: "5 · Lista del seed",
          desc: "Se listan los usuarios del seed. Contrasta con el 403 del médico en API y UI."
        }
      ]
    },
    "inc-13": {
      title: "INC-13 · descarga auditada",
      items: [
        {
          src: "assets/evidencias/inc13-download-http.png",
          label: "Descarga autenticada",
          desc: "GET /documentos/{id} con Bearer médico responde 200 (PDF). Sin token responde 401: la descarga exige sesión."
        },
        {
          src: "assets/evidencias/inc13-auditoria-evento.png",
          label: "Evento en auditoría",
          desc: "Tras la descarga, GET /auditoria (admin) muestra DOCUMENTOS_DESCARGAR con el nombre del archivo y su ID. Ya no es silenciosa."
        },
        {
          src: "assets/evidencias/inc13-download-audit.png",
          label: "Resumen del retest",
          desc: "Retest 30-11-2026: descarga OK + evento DOCUMENTOS_DESCARGAR registrado (evidencia en Evidencias/INC-13/)."
        }
      ]
    },
    "inc-14": {
      title: "INC-14 · auditoría solo admin",
      items: [
        {
          src: "assets/evidencias/inc14-medico-denegado.png",
          label: "Médico denegado",
          desc: "POST /auditoria con Bearer médico responde 403. Sin token responde 401. El médico no puede inventar eventos."
        },
        {
          src: "assets/evidencias/inc14-admin-escribe.png",
          label: "Admin sí escribe",
          desc: "El mismo POST con Bearer admin responde 201 y crea el registro en auditoría. Contrasta el permiso positivo."
        },
        {
          src: "assets/evidencias/inc14-audit-rbac.png",
          label: "Resumen del retest",
          desc: "Retest 30-11-2026: médico 403 / admin 201. Evidencia en Evidencias/INC-14/."
        }
      ]
    },
    "sc-run": {
      title: "Suite Cucumber + ampliación ET-04",
      items: [
        {
          src: E4 + "02_medico_pacientes.png",
          label: "Flujos @ui",
          desc: "Cinco escenarios Gherkin: 32/32 pasos en ~16 s (9 dic 2026). Reporte: qa/reports/cucumber-report.html."
        },
        {
          src: E4 + "08_medico_alta_paciente.png",
          label: "Alta paciente",
          desc: "Tag @alta-edicion: médico da de alta paciente (RF-2.2)."
        },
        {
          src: E4 + "10_medico_alta_examen.png",
          label: "Alta examen",
          desc: "Médico registra examen desde la ficha del paciente (RF-3, NFR-USAB-4)."
        },
        {
          src: E4 + "12_admin_edicion_paciente.png",
          label: "Admin edita paciente",
          desc: "Administrador edita paciente; paciente recibe 403 si intenta alta por API."
        }
      ]
    },
    "sc-auth": {
      title: "Paciente → mis resultados",
      items: [
        {
          src: E4 + "01_paciente_mis_resultados.png",
          label: "RF-4.1",
          desc: "Login paciente y vista Mis resultados. Escenario Cucumber verde."
        }
      ]
    },
    "sc-humo": {
      title: "Médico · pacientes y exámenes",
      items: [
        {
          src: E4 + "02_medico_pacientes.png",
          label: "Pacientes",
          desc: "Listado de pacientes tras login médico (RF-2.5)."
        },
        {
          src: E4 + "03_medico_examenes.png",
          label: "Exámenes",
          desc: "Pantalla de exámenes del médico (RB-3)."
        },
        {
          src: E4 + "09_medico_edicion_paciente.png",
          label: "Edición",
          desc: "Edición de paciente por médico (@alta-edicion)."
        }
      ]
    },
    "sc-exa": {
      title: "Administrador · usuarios y auditoría",
      items: [
        {
          src: E4 + "04_admin_usuarios.png",
          label: "Usuarios",
          desc: "Panel de usuarios con rol admin (RF-2.6)."
        },
        {
          src: E4 + "05_admin_auditoria.png",
          label: "Auditoría",
          desc: "Listado de auditoría accesible al administrador (RF-5.1)."
        }
      ]
    },
    "sc-pac": {
      title: "Paciente en ruta de administración",
      items: [
        {
          src: E4 + "06_paciente_ruta_usuarios.png",
          label: "UI bloquea",
          desc: "Paciente navega hacia usuarios: la UI no entrega el panel (RB-1 en pantalla)."
        },
        {
          src: E4 + "13_paciente_pantalla_pacientes.png",
          label: "Listado visible",
          desc: "H14: la ruta pacientes puede mostrarse; el control real está en la API."
        }
      ]
    },
    "sc-rbac": {
      title: "Cierre de sesión · hallazgo H2",
      items: [
        {
          src: E4 + "07_despues_logout_cliente.png",
          label: "Logout UI",
          desc: "Tras cerrar sesión la interfaz vuelve al login."
        },
        {
          src: E4 + "07_despues_logout_cliente.png",
          label: "API sin revocar",
          desc: "El mismo JWT sigue válido en API (ver Evidencias/ET-04/07_token_post_logout.txt). UI pasa; servidor no cumple CP-02."
        }
      ]
    },
    "et03-h2": {
      title: "HZ-09 · token sin revocar",
      items: [
        {
          src: E4 + "07_despues_logout_cliente.png",
          label: "Cliente en /login",
          desc: "Logout solo limpia el cliente. ET03-03: Bearer sigue con 200."
        }
      ]
    },
    "et03-h8": {
      title: "HZ-12 · auditoría abierta",
      items: [
        {
          src: E4 + "05_admin_auditoria.png",
          label: "Listado admin",
          desc: "ET03-17: paciente pudo insertar filas con POST /auditoria (201). La lectura admin funciona; la escritura no está acotada."
        }
      ]
    },
    "et03-h9": {
      title: "HZ-16 · baja física",
      items: [
        {
          src: E4 + "11_medico_edicion_examen.png",
          label: "Edición examen",
          desc: "ET03-11: DELETE físico en código. La UI edita; el borrado no cumple baja lógica del ERS."
        }
      ]
    },
    "sc-reg": {
      title: "Registro y resultados · REG-01 / RES-01",
      items: [
        {
          src: "assets/evidencias/reg01-step02-registro.png",
          label: "REG-01 · pantalla registro",
          desc: "Formulario de registro de paciente."
        },
        {
          src: "assets/evidencias/reg01-step04-ok.png",
          label: "REG-01 · registro OK",
          desc: "Alta de cuenta confirmada."
        },
        {
          src: "assets/evidencias/reg01-step05-login.png",
          label: "REG-01 · login posterior",
          desc: "Inicio de sesión con la cuenta recién creada."
        },
        {
          src: "assets/evidencias/reg01-step06-home.png",
          label: "REG-01 · home",
          desc: "Entra al home tras registrarse."
        },
        {
          src: "assets/evidencias/reg01-step07-rol.png",
          label: "REG-01 · rol Paciente",
          desc: "La UI afirma el rol Paciente."
        },
        {
          src: "assets/evidencias/res01-step03-vista.png",
          label: "RES-01 · mis resultados",
          desc: "Vista Mis resultados del paciente. Cierra el bloque 2/2."
        }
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
    egIndex = 0;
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
