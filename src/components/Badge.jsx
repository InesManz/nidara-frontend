/** Etiqueta de color reutilizable (prioridad, estado, crítico). */
export default function Badge({ tipo, children }) {
  return <span className={`badge badge-${tipo}`}>{children}</span>;
}
