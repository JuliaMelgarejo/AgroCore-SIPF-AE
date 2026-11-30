/** El producto muestra dd/mm/aaaa; los campos de fecha del navegador usan aaaa-mm-dd. */
export const aIso = (f: string) => f.split("/").reverse().join("-");
export const aTextoFecha = (iso: string) => (iso ? iso.split("-").reverse().join("/") : "");
