# MotionForge

Hice MotionForge como un editor visual para aprender y probar animaciones con scroll usando GSAP y ScrollTrigger. Quería un espacio práctico donde tocar valores, ver el resultado al instante y entender cómo se traduce cada ajuste a código real.

![MotionForge preview](assets/motionforge-preview.svg)

## Qué incluye el editor

El proyecto tiene un panel de controles junto a una vista previa en vivo. Para no partir de cero, incluí cuatro presets iniciales:

- Entrada hero
- Tarjetas
- Historia con scroll fijado
- Galería

Sobre cualquiera de ellos puedo modificar los siguientes parámetros en tiempo real:

- Duración y distancia
- Rotación y escala
- Ease y dirección del movimiento
- Tema visual
- Opciones de scrub, pin y split de texto

Cuando doy con una configuración que me sirve, el editor exporta el HTML, CSS y JS de esa receta para poder copiarlo a otra web.

El botón "Sorprendeme" se queda: elige un preset y valores al azar para probar combinaciones rápido y ver cómo reacciona el preview.

## Sección showcase y accesibilidad

Además del editor, añadí una sección showcase que enseña por separado cada técnica aplicada: split de texto, pin, scrub y etiquetas flotantes.

Tanto la interfaz como las animaciones respetan la preferencia `prefers-reduced-motion`, evitando movimientos si el usuario tiene activada esa opción en su sistema.

## Dependencias locales

Para trabajar sin depender de enlaces externos, las librerías están vendoreadas directamente dentro de `src/vendor`:

- GSAP
- ScrollTrigger
- simpleParallax

## Cómo ejecutarlo

Para comprobar que todo está correcto y arrancar el servidor local ejecuto:

```bash
npm run check
npm run start
```

Con el servidor en marcha, hay que abrir `http://localhost:5240` en el navegador. (El editor usa módulos ES, así que hay que servirlo por HTTP; abrir `index.html` directo no funciona.)

## Tests

Las pruebas están en la carpeta `tests/` y se ejecutan con:

```bash
npm test
```

## Autor

Alfredo Ramos Olivan
