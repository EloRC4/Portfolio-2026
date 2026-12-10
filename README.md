# Eloy Digital — Webs y soluciones digitales para negocios

Web de mi servicio freelance de creación y mantenimiento de webs para negocios y pymes, en Madrid o a distancia: qué hago, proyectos reales, cómo trabajo y contacto. Construida a mano con HTML, CSS y JavaScript, sin frameworks ni proceso de build: lo que hay en el repositorio es exactamente lo que se sirve.

## Características

- Tema oscuro/claro con persistencia y respeto de la preferencia del sistema.
- Demos en vivo de los proyectos incrustadas bajo demanda (los sitios externos solo se cargan si el visitante lo pide).
- Vídeo de demostración del panel de administración de Muebles C Palma grabado sobre la aplicación real.
- Accesible: HTML semántico, navegación por teclado, `prefers-reduced-motion`, contraste cuidado.
- Teléfono (699 99 59 91) en contacto y en el pie, y botón fijo de WhatsApp solo en el móvil. Las demos de clientes no lo llevan.
- Sin dependencias: una sola petición de fuente tipográfica y cero JavaScript de terceros.

## Despliegue (GitHub Pages)

El sitio se publica automáticamente con cada push:

1. Crea el repositorio `Portfolio-2026` en GitHub.
2. Conecta este directorio y sube el contenido:

   ```bash
   git remote add origin https://github.com/EloRC4/Portfolio-2026.git
   git push -u origin main
   ```

3. En *Settings → Pages*, selecciona como fuente la rama `main` (carpeta raíz).
4. El sitio se publica en **https://eloydigital.es/** (dominio propio, archivo `CNAME`; la dirección antigua `https://elorc4.github.io/Portfolio-2026/` redirige a él) y se actualiza solo con cada commit. Todas las rutas del sitio son relativas, por lo que funciona igual en la raíz de un dominio propio.

## Estructura

```
├── index.html          Página única del portfolio
├── agencias/          Página de desarrollo en marca blanca para agencias (fuera del menú, en el sitemap)
├── demo/              Demos privadas para talleres (noindex, sin enlazar, fuera del sitemap)
├── sitemap.xml         Portada y /agencias/
├── robots.txt          Sin bloqueos: las demos llevan noindex en cada página
├── css/styles.css      Sistema de diseño (tokens, temas, layout)
├── js/main.js          Tema, scroll-spy, animaciones, embeds
├── assets/             Imágenes de proyectos y certificaciones
└── videos/             Vídeos de demostración
```
