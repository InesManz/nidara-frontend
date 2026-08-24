import { Link } from "react-router-dom";

/** Tarjeta de métrica del dashboard. Si recibe `to`, es un enlace a su sección. */
export default function StatCard({ value, label, icon = "insights", color = "blue", to }) {
  const inner = (
    <>
      <div className="stat-icon">
        <span className="material-symbols-outlined">{icon}</span>
      </div>
      <div className="value">{value}</div>
      <div className="label">{label}</div>
    </>
  );

  const className = `card stat stat--${color}`;

  if (to) {
    return (
      <Link to={to} className={`${className} stat-link`}>
        {inner}
        <span className="stat-arrow material-symbols-outlined">arrow_forward</span>
      </Link>
    );
  }
  return <div className={className}>{inner}</div>;
}
