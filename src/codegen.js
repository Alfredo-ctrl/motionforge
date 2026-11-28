export function directionVars(settings) {
  var distance = Number(settings.distance);
  if (settings.direction === "down") {
    return { y: -distance };
  }
  if (settings.direction === "left") {
    return { x: distance };
  }
  if (settings.direction === "right") {
    return { x: -distance };
  }
  return { y: distance };
}

export function htmlSnippet(preset) {
  return "<section class=\"mf-scroll-scene\">\n" +
    "  <div class=\"mf-pin\">\n" +
    "    <span class=\"mf-label\">" + preset.kicker + "</span>\n" +
    "    <h2 class=\"mf-title\">" + preset.headline + "</h2>\n" +
    "    <p class=\"mf-copy\">" + preset.text + "</p>\n" +
    "    <div class=\"mf-cards\">\n" +
    preset.cards.map(function (card) {
      return "      <article><strong>" + card.title + "</strong><span>" + card.label + "</span></article>";
    }).join("\n") +
    "\n    </div>\n" +
    "  </div>\n" +
    "</section>";
}

export function cssSnippet() {
  return ".mf-scroll-scene {\n" +
    "  min-height: 220vh;\n" +
    "  background: #f5f7f2;\n" +
    "  color: #141414;\n" +
    "}\n\n" +
    ".mf-pin {\n" +
    "  min-height: 100vh;\n" +
    "  display: grid;\n" +
    "  align-content: center;\n" +
    "  gap: 1rem;\n" +
    "  padding: clamp(1.2rem, 6vw, 6rem);\n" +
    "  overflow: hidden;\n" +
    "}\n\n" +
    ".mf-label { width: max-content; padding: .45rem .65rem; border: 2px solid currentColor; border-radius: 999px; background: #ffd84d; font-weight: 900; }\n" +
    ".mf-title { max-width: 900px; font-size: clamp(3rem, 9vw, 8rem); line-height: .82; }\n" +
    ".mf-title .word { display: inline-block; }\n" +
    ".mf-copy { max-width: 620px; color: #5c6462; font-size: 1.1rem; line-height: 1.6; }\n" +
    ".mf-cards { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: .75rem; margin-top: 1rem; }\n" +
    ".mf-cards article { min-height: 150px; border: 2px solid #141414; border-radius: 8px; padding: 1rem; background: white; box-shadow: 5px 5px 0 #141414; }\n" +
    "@media (max-width: 760px) { .mf-cards { grid-template-columns: 1fr; } }";
}

export function jsSnippet(settings, preset) {
  var from = directionVars(settings);
  var axis = from.x ? "x: " + from.x : "y: " + from.y;
  var trigger = settings.scroll
    ? "\n  scrollTrigger: {\n    trigger: \".mf-scroll-scene\",\n    start: \"top top\",\n    end: \"+=1400\",\n    scrub: " + settings.scrub + ",\n    pin: " + Boolean(settings.pin) + ",\n    snap: \"labelsDirectional\"\n  }"
    : "";
  var split = settings.split
    ? "document.querySelectorAll(\".mf-title\").forEach((title) => {\n  title.innerHTML = title.textContent.split(\" \").map((word) => `<span class=\"word\">${word}</span>`).join(\" \");\n});\n\n"
    : "";

  return "gsap.registerPlugin(ScrollTrigger);\n\n" +
    split +
    "const tl = gsap.timeline({" + trigger + "\n});\n\n" +
    "tl.addLabel(\"start\")\n" +
    "  .from(\".mf-label\", { y: 24, autoAlpha: 0, duration: 0.45 })\n" +
    "  .addLabel(\"title\")\n" +
    "  .from(\"" + (settings.split ? ".mf-title .word" : ".mf-title") + "\", {\n" +
    "    " + axis + ",\n" +
    "    autoAlpha: 0,\n" +
    "    rotation: " + settings.rotation + ",\n" +
    "    scale: " + settings.scale + ",\n" +
    "    duration: " + settings.duration + ",\n" +
    "    stagger: " + settings.stagger + ",\n" +
    "    ease: \"" + settings.ease + "\"\n" +
    "  })\n" +
    "  .addLabel(\"cards\")\n" +
    "  .from(\".mf-cards article\", {\n" +
    "    " + axis + ",\n" +
    "    autoAlpha: 0,\n" +
    "    rotation: " + settings.rotation + ",\n" +
    "    scale: " + settings.scale + ",\n" +
    "    duration: " + (Number(settings.duration) * 0.82).toFixed(2) + ",\n" +
    "    stagger: " + (Number(settings.stagger) + 0.04).toFixed(2) + ",\n" +
    "    ease: \"" + settings.ease + "\"\n" +
    "  });";
}
