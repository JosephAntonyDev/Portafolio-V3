# Portafolio de José Antonio Pinto Aguilar

Sitio estático en Astro y TypeScript. Se probó con Node 24 y npm 11.

## Desarrollo

- `npm ci` instala las versiones del archivo de bloqueo.
- `npm run dev` inicia el servidor local.
- `npm run check` comprueba tipos y plantillas.
- `npm run build` genera las páginas en dist/.
- `npm test` verifica enlaces y recursos locales después de compilar.
- `npm run preview` sirve la compilación.

## Agregar un proyecto

Duplica un JSON de src/projects y usa un nombre corto en minúsculas con guiones. El nombre del archivo define la URL. Coloca la portada en public/img y usa una ruta como /img/mi-proyecto.webp.

- platform acepta Web, Móvil, Escritorio o Backend. order controla la posición en el catálogo.
- Usa highlight solo para la selección de inicio. Los valores se ordenan de menor a mayor. La portada está diseñada para tres destacados.
- La experiencia se gestiona por separado en src/experience.json en orden cronológico inverso. El campo slug enlaza cada registro con un proyecto.
- period registra el periodo del proyecto. demoLabel distingue una presentación pública de una demostración. Omite demo o github cuando no haya un enlace público.
- landing agrega la página de venta cuando el proyecto tiene también una demo.
- gallery admite imágenes locales o de Cloudinary. Revisa los datos visibles antes de publicar capturas.
- Las certificaciones viven en src/certificados.json y el currículum en public/cv.pdf.

El catálogo utiliza nueve entradas por página y las certificaciones diez. Las rutas /pagina/2/ y siguientes se generan en Astro. Los filtros tipo y q se conservan en la URL y las consultas antiguas ?pagina=2 redirigen a la ruta propia. Sin JavaScript se navega mediante los enlaces numéricos.

Los scripts de npm generan AVIF y WebP en public/media antes de comprobar, servir o compilar. Los originales de public/img siguen disponibles en el visor. El paso postbuild genera las tarjetas sociales y release.json. Las navegaciones desde caché comparan la revisión en GitHub Pages. El flujo conserva los recursos del build anterior si la caché de Actions está disponible.

## Publicación

Cada push a `main` activa [GitHub Actions](https://github.com/JosephAntonyDev/Portafolio-V3/actions/workflows/pages.yml). Si pasan `npm run check`, `npm run build` y `npm test`, GitHub Pages publica `dist/` en [josephantony.dev](https://josephantony.dev/). El dominio se administra en Settings → Pages de Portafolio-V3. El valor site en astro.config.mjs solo genera enlaces canónicos y el sitemap. No configura DNS ni transfiere el dominio. Para probar con una ruta de subdirectorio habría que adaptar los enlaces absolutos.

La dependencia transitiva css-what se fija en 8.1.0 por las alertas de la rama 7. Revisa esta excepción al actualizar Astro y SVGO.

Para mostrar una evolución tecnológica, agrega `stages` como en frimeet.json. Cada etapa admite `period`, `title`, `description` y `tech`. Si omites `tech` se usa la lista actual del proyecto. `also` añade otras plataformas al filtro sin duplicar la ficha.