# AgroCore · aplicación web

Front-end en Next.js, TypeScript, Tailwind CSS 4, shadcn/ui, Lucide React y Motion. Usa datos simulados.

```sh
npm install
npm run dev
```

El botón «Demo» cambia plan, rol y estado de los datos. En producción solo aparece con `NEXT_PUBLIC_DEMO=true`.

## Estructura

- `src/app/`: rutas (App Router).
- `src/components/`: `layout/`, `comunes/` y `ui/` (shadcn).
- `src/dominio/`: tipos y `PoliticaPlan` (reglas de plan).
- `src/datos/`: datos de ejemplo.
- Tokens de diseño: `src/app/globals.css`.

Hechos: layout, estados comunes, Inicio (con mapa satelital), alta de campaña y las pestañas Resumen, Planificación, Supuestos y Cosecha. El resto muestra un marcador «en construcción».

Para el mapa satelital, creá `.env.local` con `NEXT_PUBLIC_MAPTILER_KEY=` seguido de tu clave de MapTiler. Sin clave se usa un mapa ilustrativo. Fotos y licencias: `public/fotos/CREDITOS.md`.
