// Test del codegen de motionforge: el JS exportado con el preset hero tiene
// que ser un timeline GSAP con scrollTrigger y el scrub que se eligió.
import test from "node:test";
import assert from "node:assert/strict";
import { jsSnippet, htmlSnippet, cssSnippet, directionVars } from "../src/codegen.js";

const heroSettings = {
  duration: 1.05,
  stagger: 0.07,
  distance: 80,
  rotation: -3,
  scale: 0.86,
  scrub: 0.8,
  direction: "up",
  ease: "expo.out",
  theme: "pop",
  split: true,
  scroll: true,
  pin: false
};

const heroPreset = {
  kicker: "Hero con ritmo",
  headline: "Tu seccion entra como escena.",
  text: "Una entrada clara con palabras separadas.",
  cards: [
    { title: "01", label: "Mensaje primero" },
    { title: "02", label: "Etiquetas despues" },
    { title: "03", label: "Accion al final" }
  ]
};

test("jsSnippet con preset hero genera timeline GSAP con scrollTrigger y el scrub elegido", () => {
  const js = jsSnippet(heroSettings, heroPreset);
  assert.match(js, /gsap\.timeline/);
  assert.match(js, /scrollTrigger/);
  assert.match(js, /scrub: 0\.8/);
  assert.match(js, /pin: false/);
});

test("jsSnippet sin scroll no incluye scrollTrigger", () => {
  const js = jsSnippet({ ...heroSettings, scroll: false }, heroPreset);
  assert.doesNotMatch(js, /scrollTrigger/);
  assert.match(js, /gsap\.timeline/);
});

test("directionVars con direction up devuelve y con la distancia", () => {
  assert.deepEqual(directionVars(heroSettings), { y: 80 });
  assert.deepEqual(directionVars({ ...heroSettings, direction: "left" }), { x: 80 });
});

test("htmlSnippet incluye el titular y las tarjetas del preset", () => {
  const html = htmlSnippet(heroPreset);
  assert.ok(html.includes("Tu seccion entra como escena."));
  assert.ok(html.includes("Mensaje primero"));
  assert.ok(html.includes("mf-scroll-scene"));
});

test("cssSnippet trae la escena base", () => {
  assert.ok(cssSnippet().includes(".mf-scroll-scene"));
  assert.ok(cssSnippet().includes(".mf-cards"));
});
