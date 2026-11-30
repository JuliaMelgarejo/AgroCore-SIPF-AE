// MapLibre necesita su worker como archivo estático; el empaquetador no lo publica solo.
import { copyFileSync, mkdirSync } from "node:fs";

mkdirSync("public/maplibre", { recursive: true });
for (const archivo of ["maplibre-gl-worker.mjs", "maplibre-gl-shared.mjs"]) {
  copyFileSync(`node_modules/maplibre-gl/dist/${archivo}`, `public/maplibre/${archivo}`);
}
