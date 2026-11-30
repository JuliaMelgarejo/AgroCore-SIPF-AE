/** Isotipo del prototipo: cuatro lotes vistos desde arriba. */
export function Marca({ className = "size-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 30 30" aria-hidden="true" className={className}>
      <rect x="1" y="1" width="13" height="13" rx="3" className="fill-ambar" />
      <rect x="16" y="1" width="13" height="13" rx="3" className="fill-accion stroke-ambar" strokeWidth="1.5" />
      <rect x="1" y="16" width="13" height="13" rx="3" className="fill-campania-3" />
      <rect x="16" y="16" width="13" height="13" rx="3" className="fill-rocio" />
    </svg>
  );
}
