import { useMemo } from "react";
import { useFetch } from "../hooks/useFetch";
import { useAuth } from "../context/AuthContext";
import StatCard from "../components/StatCard";
import Spinner from "../components/Spinner";
import Badge from "../components/Badge";

export default function Dashboard() {
  const { user } = useAuth();
  const { data: deps, loading: l1 } = useFetch("/dependientes");
  const { data: meds, loading: l2 } = useFetch("/medicamentos");
  const { data: tareas, loading: l3 } = useFetch("/tareas");

  // useMemo: los indicadores se recalculan solo cuando cambian los datos.
  const stats = useMemo(() => {
    const medsCriticos = (meds || []).filter((m) => m.critico).length;
    const pendientes = (tareas || []).filter((t) => t.estado !== "hecha").length;
    return {
      dependientes: deps?.length || 0,
      medicamentos: meds?.length || 0,
      medsCriticos,
      pendientes,
    };
  }, [deps, meds, tareas]);

  const prioritarias = useMemo(
    () => (tareas || []).filter((t) => t.prioridad === "alta" && t.estado !== "hecha").slice(0, 5),
    [tareas]
  );

  // Porcentaje de tareas completadas (para el anillo del hero).
  const completado = useMemo(() => {
    const total = (tareas || []).length;
    if (!total) return 0;
    const hechas = (tareas || []).filter((t) => t.estado === "hecha").length;
    return Math.round((hechas / total) * 100);
  }, [tareas]);

  if (l1 || l2 || l3) return <Spinner />;

  return (
    <>
      <section className="hero">
        <div className="hero-content">
          <p className="hero-eyebrow">Tu progreso</p>
          <h1>Hola, {user?.nombre?.split(" ")[0]} 👋</h1>
          <p>Aquí tienes el resumen de hoy.</p>
        </div>
        <div className="hero-ring" style={{ "--pct": completado }}>
          <div className="hero-ring-inner">
            <span className="hero-ring-num">{completado}%</span>
            <span className="hero-ring-lbl">completado</span>
          </div>
        </div>
      </section>

      <div className="grid grid-4" style={{ marginBottom: "var(--space-lg)" }}>
        <StatCard value={stats.dependientes} label="Personas cuidadas" icon="groups" color="blue" to="/dependientes" />
        <StatCard value={stats.medicamentos} label="Medicamentos" icon="medication" color="mint" to="/medicacion" />
        <StatCard value={stats.medsCriticos} label="Medicación crítica" icon="priority_high" color="coral" to="/medicacion" />
        <StatCard value={stats.pendientes} label="Tareas pendientes" icon="checklist" color="pink" to="/tareas" />
      </div>

      <div className="card">
        <h2>Tareas prioritarias</h2>
        {prioritarias.length === 0 ? (
          <p className="muted">No hay tareas de prioridad alta pendientes. 🎉</p>
        ) : (
          prioritarias.map((t) => (
            <div className="list-row" key={t._id}>
              <div>
                <strong>{t.titulo}</strong>
                <div className="muted">
                  {t.dependiente?.nombre} · {t.asignado?.nombre || "sin asignar"}
                </div>
              </div>
              <Badge tipo="alta">alta</Badge>
            </div>
          ))
        )}
      </div>
    </>
  );
}
