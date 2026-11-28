import { copy } from "./copy.js";
import { jsSnippet, htmlSnippet, cssSnippet, directionVars } from "./codegen.js";

(function () {
  var storageKey = "motionforge.recipe";
  var activeTab = "html";
  var previewTimeline = null;
  var prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var motionScale = prefersReducedMotion.matches ? 0.65 : 1;

  var presets = {
    hero: {
      title: { es: "Entrada wow", en: "Wow entrance" },
      kicker: { es: "Hero con ritmo", en: "Rhythmic hero" },
      headline: { es: "Tu seccion entra como escena.", en: "Your section enters like a scene." },
      text: { es: "Una entrada clara con palabras separadas, etiquetas flotando y tarjetas que aterrizan con personalidad.", en: "A clear entrance with split words, floating labels, and cards that land with personality." },
      chips: ["split text", "stagger", "hero"],
      cards: [
        { title: "01", es: "Mensaje primero", en: "Message first" },
        { title: "02", es: "Etiquetas despues", en: "Labels next" },
        { title: "03", es: "Accion al final", en: "Action last" }
      ],
      settings: { duration: 1.05, stagger: 0.07, distance: 80, rotation: -3, scale: 0.86, scrub: 0.8, direction: "up", ease: "expo.out", theme: "pop", split: true, scroll: true, pin: false }
    },
    cards: {
      title: { es: "Tarjetas vivas", en: "Living cards" },
      kicker: { es: "Paneles con flow", en: "Flow panels" },
      headline: { es: "Tus cards no tienen por que ser tiesas.", en: "Your cards do not have to feel stiff." },
      text: { es: "El preset mueve grupos, cambia escala y crea una entrada mas divertida para dashboards, features o portfolios.", en: "This preset moves groups, changes scale, and creates a more playful entrance for dashboards, features, or portfolios." },
      chips: ["cards", "depth", "flow"],
      cards: [
        { title: "Plan", es: "Ordena la idea", en: "Organize the idea" },
        { title: "Build", es: "Dale movimiento", en: "Add movement" },
        { title: "Ship", es: "Exporta codigo", en: "Export code" }
      ],
      settings: { duration: 0.9, stagger: 0.12, distance: 105, rotation: 7, scale: 0.82, scrub: 1, direction: "right", ease: "back.out(1.6)", theme: "fresh", split: false, scroll: true, pin: false }
    },
    story: {
      title: { es: "Historia con scroll", en: "Scroll story" },
      kicker: { es: "Seccion fijada", en: "Pinned section" },
      headline: { es: "El scroll cuenta la historia por ti.", en: "Scroll tells the story for you." },
      text: { es: "Ideal para explicar procesos, productos o proyectos sin que parezcan bloques aburridos de texto.", en: "Great for explaining processes, products, or projects without boring blocks of text." },
      chips: ["pin", "scrub", "labels"],
      cards: [
        { title: "Start", es: "Aparece el problema", en: "Problem appears" },
        { title: "Move", es: "Cambia la escena", en: "Scene shifts" },
        { title: "End", es: "Queda claro", en: "It clicks" }
      ],
      settings: { duration: 1.35, stagger: 0.05, distance: 130, rotation: 4, scale: 0.9, scrub: 1.2, direction: "left", ease: "power3.out", theme: "night", split: true, scroll: true, pin: true }
    },
    gallery: {
      title: { es: "Galeria con flow", en: "Gallery flow" },
      kicker: { es: "Capas visuales", en: "Visual layers" },
      headline: { es: "Imagenes, etiquetas y profundidad.", en: "Images, labels, and depth." },
      text: { es: "Una base para galerias, casos de estudio o paginas con mucho contenido visual.", en: "A base for galleries, case studies, or visual pages." },
      chips: ["parallax", "gallery", "motion"],
      cards: [
        { title: "A", es: "Frame amplio", en: "Wide frame" },
        { title: "B", es: "Entrada offset", en: "Offset entry" },
        { title: "C", es: "Cierre suave", en: "Soft landing" }
      ],
      settings: { duration: 1, stagger: 0.1, distance: 90, rotation: -9, scale: 0.8, scrub: 0.7, direction: "down", ease: "circ.out", theme: "pop", split: false, scroll: true, pin: false }
    }
  };

  var state = Object.assign({}, presets.hero.settings, { preset: "hero", lang: "es" });

  var controls = {
    duration: document.getElementById("duration"),
    stagger: document.getElementById("stagger"),
    distance: document.getElementById("distance"),
    rotation: document.getElementById("rotation"),
    scale: document.getElementById("scale"),
    scrub: document.getElementById("scrub"),
    direction: document.getElementById("direction"),
    ease: document.getElementById("ease"),
    theme: document.getElementById("theme"),
    split: document.getElementById("split"),
    scroll: document.getElementById("scroll"),
    pin: document.getElementById("pin")
  };

  var output = {
    duration: document.getElementById("durationValue"),
    stagger: document.getElementById("staggerValue"),
    distance: document.getElementById("distanceValue"),
    rotation: document.getElementById("rotationValue"),
    scale: document.getElementById("scaleValue"),
    scrub: document.getElementById("scrubValue")
  };

  var presetList = document.getElementById("presetList");
  var languageToggle = document.getElementById("languageToggle");
  var previewStage = document.getElementById("previewStage");
  var previewTitle = document.getElementById("previewTitle");
  var statusPill = document.getElementById("statusPill");
  var stageKicker = document.getElementById("stageKicker");
  var stageTitle = document.getElementById("stageTitle");
  var stageCopy = document.getElementById("stageCopy");
  var previewChips = document.getElementById("previewChips");
  var motionCards = document.getElementById("motionCards");
  var motionVisual = document.getElementById("motionVisual");
  var playheadFill = document.getElementById("playheadFill");
  var readoutPreset = document.getElementById("readoutPreset");
  var readoutDuration = document.getElementById("readoutDuration");
  var readoutDistance = document.getElementById("readoutDistance");
  var readoutEase = document.getElementById("readoutEase");
  var codeOutput = document.getElementById("codeOutput");
  var toast = document.getElementById("toast");

  function t(key) {
    return copy[state.lang][key] || copy.es[key] || key;
  }

  function localize(value) {
    return value[state.lang] || value.es || value.en || "";
  }

  function applyLanguage() {
    document.documentElement.lang = state.lang;
    document.querySelectorAll("[data-i18n]").forEach(function (node) {
      var key = node.dataset.i18n;
      if (t(key)) {
        node.textContent = t(key);
      }
    });
    languageToggle.classList.toggle("is-en", state.lang === "en");
    languageToggle.setAttribute("aria-pressed", state.lang === "en" ? "true" : "false");
    statusPill.textContent = t("ready");
  }

  function syncOutputs() {
    output.duration.value = Number(state.duration).toFixed(2) + "s";
    output.stagger.value = Number(state.stagger).toFixed(2) + "s";
    output.distance.value = state.distance + "px";
    output.rotation.value = state.rotation + "deg";
    output.scale.value = Number(state.scale).toFixed(2) + "x";
    output.scrub.value = Number(state.scrub).toFixed(2) + "s";
  }

  function syncControls() {
    Object.keys(controls).forEach(function (key) {
      var control = controls[key];
      if (control.type === "checkbox") {
        control.checked = Boolean(state[key]);
      } else {
        control.value = state[key];
      }
    });
    syncOutputs();
  }

  function splitWords(element, content) {
    element.textContent = "";
    if (!state.split) {
      element.textContent = content;
      return;
    }
    content.split(" ").forEach(function (word, index, words) {
      var span = document.createElement("span");
      span.className = "split-unit";
      span.textContent = word;
      element.appendChild(span);
      if (index < words.length - 1) {
        element.appendChild(document.createTextNode(" "));
      }
    });
  }

  function visualMarkup() {
    if (state.preset === "cards") {
      return "<span class=\"motion-beam\"></span><span class=\"visual-piece\">card 1</span><span class=\"visual-piece\">card 2</span><span class=\"visual-piece\">card 3</span><span class=\"visual-piece\">cta</span>";
    }
    if (state.preset === "story") {
      return "<span class=\"motion-beam\"></span><span class=\"visual-piece\">start</span><span class=\"visual-piece\">pin</span><span class=\"visual-piece\">scrub</span><span class=\"visual-piece\">end</span>";
    }
    if (state.preset === "gallery") {
      return "<span class=\"motion-beam\"></span><span class=\"visual-piece\">img</span><span class=\"visual-piece\">tag</span><span class=\"visual-piece\">tile</span><span class=\"visual-piece\">depth</span>";
    }
    return "<span class=\"motion-beam\"></span><span class=\"visual-piece\">text</span><span class=\"visual-piece\">label</span><span class=\"visual-piece\">card</span><span class=\"visual-piece\">ship</span>";
  }

  function updateReadout() {
    var preset = presets[state.preset];
    readoutPreset.textContent = localize(preset.title);
    readoutDuration.textContent = Number(state.duration).toFixed(2) + "s";
    readoutDistance.textContent = state.distance + "px";
    readoutEase.textContent = state.ease;
    previewStage.style.setProperty("--live-distance", state.distance + "px");
    previewStage.style.setProperty("--live-rotation", state.rotation + "deg");
    previewStage.style.setProperty("--live-scale", state.scale);
  }

  function renderPreview() {
    var preset = presets[state.preset];
    previewTitle.textContent = localize(preset.title);
    stageKicker.textContent = localize(preset.kicker);
    splitWords(stageTitle, localize(preset.headline));
    stageCopy.textContent = localize(preset.text);
    previewStage.className = "preview-stage theme-" + state.theme;
    previewStage.dataset.preset = state.preset;
    updateReadout();
    previewChips.innerHTML = "";
    preset.chips.forEach(function (chip) {
      var span = document.createElement("span");
      span.className = "preview-chip";
      span.textContent = chip;
      previewChips.appendChild(span);
    });
    motionCards.innerHTML = "";
    motionVisual.innerHTML = visualMarkup();
    preset.cards.forEach(function (card) {
      var article = document.createElement("article");
      article.className = "motion-card";
      article.innerHTML = "<strong>" + card.title + "</strong><span>" + (card[state.lang] || card.es) + "</span>";
      motionCards.appendChild(article);
    });
  }

  function runMotion() {
    if (!window.gsap) {
      return;
    }
    if (previewTimeline) {
      previewTimeline.kill();
    }

    var selector = ".stage-kicker, .split-unit, #stageTitle, .preview-copy, .motion-card, .preview-chip, .visual-piece, .motion-beam, #playheadFill";
    window.gsap.killTweensOf(selector);
    window.gsap.set(selector, { clearProps: "all" });
    window.gsap.set(playheadFill, { scaleX: 0 });

    var from = Object.assign(directionVars(state), {
      autoAlpha: 0,
      rotation: Number(state.rotation),
      scale: Number(state.scale)
    });

    statusPill.textContent = t("running");
    previewTimeline = window.gsap.timeline({
      defaults: { ease: state.ease },
      onComplete: function () {
        statusPill.textContent = t("ready");
      }
    });

    previewTimeline
      .from(".stage-kicker", { y: 18, autoAlpha: 0, duration: 0.38 }, 0)
      .from(state.split ? ".split-unit" : "#stageTitle", Object.assign({}, from, { duration: Number(state.duration), stagger: Number(state.stagger) }), 0.05)
      .from(".preview-copy", { y: 22, autoAlpha: 0, duration: 0.55 }, 0.2)
      .from(".visual-piece", Object.assign({}, from, { duration: Number(state.duration), stagger: Number(state.stagger) + 0.03 }), 0.18)
      .from(".motion-beam", { scaleX: 0, transformOrigin: "left", duration: Number(state.duration), ease: "power2.out" }, 0.24)
      .from(".motion-card", Object.assign({}, from, { duration: Number(state.duration) * 0.82, stagger: Number(state.stagger) + 0.04 }), 0.34)
      .from(".preview-chip", { y: 18, x: 14, rotation: -8, autoAlpha: 0, duration: 0.42, stagger: 0.04 }, 0.42)
      .to(playheadFill, { scaleX: 1, duration: Math.max(0.6, Number(state.duration) + Number(state.stagger) * 8), ease: "none" }, 0);
  }

  function markActivePreset() {
    presetList.querySelectorAll("[data-preset]").forEach(function (button) {
      button.classList.toggle("is-active", button.dataset.preset === state.preset);
    });
  }

  function refresh() {
    markActivePreset();
    syncControls();
    renderPreview();
    renderCode();
    runMotion();
  }

  function applyPreset(presetKey) {
    state = Object.assign({}, state, presets[presetKey].settings, { preset: presetKey });
    refresh();
  }

  function updateFromControl(event) {
    var target = event.target;
    var key = target.id;
    if (!key || !(key in state)) {
      return;
    }
    state[key] = target.type === "checkbox" ? target.checked : target.value;
    if (target.type === "range") {
      state[key] = Number(target.value);
    }
    syncOutputs();
    renderPreview();
    renderCode();
    runMotion();
  }

  function randomize() {
    var presetKeys = Object.keys(presets);
    var eases = ["power3.out", "expo.out", "back.out(1.6)", "circ.out", "sine.inOut"];
    var directions = ["up", "down", "left", "right"];
    var themes = ["pop", "fresh", "night"];
    var presetKey = presetKeys[Math.floor(Math.random() * presetKeys.length)];
    state = Object.assign({}, state, presets[presetKey].settings, {
      preset: presetKey,
      duration: Number((0.55 + Math.random() * 1.45).toFixed(2)),
      stagger: Number((Math.random() * 0.18).toFixed(2)),
      distance: Math.round((35 + Math.random() * 130) / 5) * 5,
      rotation: Math.round(-14 + Math.random() * 28),
      scale: Number((0.78 + Math.random() * 0.24).toFixed(2)),
      scrub: Number((0.3 + Math.random() * 1.7).toFixed(1)),
      ease: eases[Math.floor(Math.random() * eases.length)],
      direction: directions[Math.floor(Math.random() * directions.length)],
      theme: themes[Math.floor(Math.random() * themes.length)],
      split: Math.random() > 0.32,
      scroll: true,
      pin: Math.random() > 0.55
    });
    refresh();
  }

  function localizedPreset() {
    var preset = presets[state.preset];
    return {
      kicker: localize(preset.kicker),
      headline: localize(preset.headline),
      text: localize(preset.text),
      cards: preset.cards.map(function (card) {
        return { title: card.title, label: card[state.lang] || card.es };
      })
    };
  }

  function renderCode() {
    var preset = localizedPreset();
    var snippets = {
      html: htmlSnippet(preset),
      css: cssSnippet(),
      js: jsSnippet(state, preset)
    };
    codeOutput.textContent = snippets[activeTab];
  }

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(showToast.timer);
    showToast.timer = window.setTimeout(function () {
      toast.classList.remove("is-visible");
    }, 1800);
  }

  function saveRecipe() {
    window.localStorage.setItem(storageKey, JSON.stringify(state));
    showToast(t("saved"));
  }

  function loadRecipe() {
    var stored = window.localStorage.getItem(storageKey);
    if (!stored) {
      return;
    }
    try {
      var parsed = JSON.parse(stored);
      if (parsed && presets[parsed.preset]) {
        state = Object.assign({}, state, parsed);
      }
    } catch (error) {
      window.localStorage.removeItem(storageKey);
    }
  }

  function setScene(index) {
    var steps = document.querySelectorAll(".story-step");
    var frames = document.querySelectorAll(".phone-frame");
    steps.forEach(function (step, stepIndex) {
      step.classList.toggle("is-active", stepIndex === index);
    });
    frames.forEach(function (frame, frameIndex) {
      frame.classList.toggle("is-active", frameIndex === index);
    });
    document.getElementById("sceneCount").textContent = String(index + 1).padStart(2, "0");
  }

  function initScrollAnimations() {
    if (!window.gsap || !window.ScrollTrigger) {
      return;
    }

    window.gsap.registerPlugin(window.ScrollTrigger);

    window.gsap.to(".scroll-meter span", {
      scaleX: 1,
      ease: "none",
      scrollTrigger: {
        trigger: document.body,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.25
      }
    });

    window.gsap.from(".hero-line", {
      y: 90 * motionScale,
      autoAlpha: 0,
      rotate: -3,
      duration: 0.9,
      stagger: 0.08,
      ease: "expo.out"
    });

    window.gsap.to(".moving-card", {
      y: function (index) {
        return (index % 2 ? 72 : -54) * motionScale;
      },
      x: function (index) {
        return (index === 1 ? -36 : 26) * motionScale;
      },
      rotation: function (index) {
        return index % 2 ? -9 : 8;
      },
      ease: "none",
      scrollTrigger: {
        trigger: ".hero",
        start: "top top",
        end: "bottom top",
        scrub: 1
      }
    });

    window.gsap.to(".code-chip", {
      x: function (index) {
        return ([120, -95, 80][index] || 60) * motionScale;
      },
      y: function (index) {
        return ([90, -70, -110][index] || 40) * motionScale;
      },
      rotation: function (index) {
        return [12, -9, 16][index] || 8;
      },
      ease: "none",
      scrollTrigger: {
        trigger: ".hero",
        start: "top top",
        end: "bottom top",
        scrub: 1
      }
    });

    var showcaseTl = window.gsap.timeline({
      scrollTrigger: {
        trigger: ".kinetic-showcase",
        start: "top top",
        end: "bottom bottom",
        scrub: 1
      }
    });

    showcaseTl
      .from(".kinetic-word", { yPercent: 120, rotation: -8, autoAlpha: 0, stagger: 0.08, duration: 0.24, ease: "power3.out" }, 0)
      .from(".showcase-subhead", { y: 70, autoAlpha: 0, duration: 0.18 }, 0.1)
      .from(".showcase-card", { y: 180, x: -80, rotation: -18, autoAlpha: 0, stagger: 0.06, duration: 0.35, ease: "back.out(1.4)" }, 0.14)
      .from(".showcase-code span", { x: -80, autoAlpha: 0, stagger: 0.06, duration: 0.22 }, 0.28)
      .to(".word-one", { xPercent: 10, scale: 1.08, color: "#ff5a4f", duration: 0.22 }, 0.34)
      .to(".word-two", { xPercent: -14, rotation: 4, scale: 1.22, backgroundColor: "#31a8ff", duration: 0.28 }, 0.42)
      .to(".word-three", { xPercent: 8, color: "#141414", textShadow: "10px 10px 0 #c6ff42", duration: 0.28 }, 0.5)
      .to(".curtain-a", { xPercent: -44, rotation: -8, duration: 0.35 }, 0.3)
      .to(".curtain-b", { xPercent: 38, rotation: 7, duration: 0.35 }, 0.34)
      .to(".showcase-card-a", { x: 220, y: 80, rotation: 12, backgroundColor: "#c6ff42", duration: 0.38 }, 0.44)
      .to(".showcase-card-b", { x: -180, y: 170, rotation: -14, backgroundColor: "#ff73c7", duration: 0.38 }, 0.48)
      .to(".showcase-card-c", { x: 120, y: -180, rotation: 9, backgroundColor: "#31a8ff", duration: 0.38 }, 0.52)
      .to(".showcase-card-d", { x: -210, y: -120, rotation: 15, backgroundColor: "#ffd84d", duration: 0.38 }, 0.56)
      .to(".showcase-code", { y: -90, rotation: 2, scale: 1.06, duration: 0.3 }, 0.68)
      .to(".kinetic-word", { filter: "saturate(1.8) contrast(1.12)", duration: 0.22 }, 0.76);

    window.gsap.to(".marquee-track", {
      xPercent: -50,
      duration: 18,
      ease: "none",
      repeat: -1
    });

    window.gsap.utils.toArray(".idea-card").forEach(function (card, index) {
      window.gsap.from(card, {
        y: 80,
        rotation: index === 1 ? 3 : -3,
        autoAlpha: 0,
        duration: 0.75,
        ease: "back.out(1.4)",
        scrollTrigger: {
          trigger: card,
          start: "top 82%",
          toggleActions: "play none none reverse"
        }
      });
    });

    window.gsap.to(".phone-strip", {
      yPercent: -75,
      ease: "none",
      scrollTrigger: {
        trigger: ".scroll-story",
        start: "top top",
        end: "bottom bottom",
        scrub: 1
      }
    });

    window.gsap.to(".floating-tag", {
      x: function (index) {
        return [70, -80, -55, 80][index] || 40;
      },
      y: function (index) {
        return [-80, 90, -40, 70][index] || 50;
      },
      rotation: function (index) {
        return [10, -12, 8, -8][index] || 7;
      },
      ease: "none",
      scrollTrigger: {
        trigger: ".scroll-story",
        start: "top bottom",
        end: "bottom top",
        scrub: 1
      }
    });

    document.querySelectorAll(".story-step").forEach(function (step, index) {
      window.ScrollTrigger.create({
        trigger: step,
        start: "top center",
        end: "bottom center",
        onEnter: function () {
          setScene(index);
        },
        onEnterBack: function () {
          setScene(index);
        }
      });

      window.gsap.from(step.querySelectorAll(".step-tag, h3, p"), {
        y: 42,
        autoAlpha: 0,
        duration: 0.65,
        stagger: 0.08,
        ease: "power3.out",
        scrollTrigger: {
          trigger: step,
          start: "top 72%",
          toggleActions: "play none none reverse"
        }
      });
    });

    window.gsap.utils.toArray(".effect-card").forEach(function (card, index) {
      window.gsap.from(card, {
        x: index % 2 === 0 ? -34 * motionScale : 34 * motionScale,
        y: 90 * motionScale,
        rotation: index % 2 === 0 ? -4 : 4,
        autoAlpha: 0,
        duration: 0.75,
        ease: "back.out(1.35)",
        scrollTrigger: {
          trigger: card,
          start: "top 82%",
          toggleActions: "play none none reverse"
        }
      });
    });

    window.setTimeout(function () {
      window.ScrollTrigger.refresh();
    }, 250);
  }

  document.querySelectorAll("input, select").forEach(function (control) {
    control.addEventListener("input", updateFromControl);
    control.addEventListener("change", updateFromControl);
  });

  presetList.addEventListener("click", function (event) {
    var button = event.target.closest("[data-preset]");
    if (button) {
      applyPreset(button.dataset.preset);
    }
  });

  document.getElementById("runMotion").addEventListener("click", runMotion);
  document.getElementById("randomize").addEventListener("click", randomize);
  document.getElementById("saveRecipe").addEventListener("click", saveRecipe);

  document.querySelectorAll("[data-tab]").forEach(function (button) {
    button.addEventListener("click", function () {
      activeTab = button.dataset.tab;
      document.querySelectorAll("[data-tab]").forEach(function (tab) {
        tab.classList.toggle("is-active", tab === button);
        tab.setAttribute("aria-selected", tab === button ? "true" : "false");
      });
      renderCode();
    });
  });

  document.getElementById("copyCode").addEventListener("click", function () {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(codeOutput.textContent).then(function () {
        showToast(t("copied"));
      });
    } else {
      showToast(t("copied"));
    }
  });

  languageToggle.addEventListener("click", function () {
    state.lang = state.lang === "es" ? "en" : "es";
    applyLanguage();
    renderPreview();
    renderCode();
  });

  loadRecipe();
  applyLanguage();
  refresh();
  initScrollAnimations();
})();
