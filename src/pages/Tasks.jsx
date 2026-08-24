import { useMemo } from "react";
import { useFetch } from "../hooks/useFetch";
import client from "../api/client";
import Spinner from "../components/Spinner";
import Badge from "../components/Badge";

const COLUMNAS = ["pendiente", "en_progreso", "hecha"];
const ETIQUETA = { pendiente: "Pendiente", en_progreso: "En progreso", hecha: "Hecha" };
const SIGUIENTE = { pendiente: "en_progreso", en_progreso: "hecha", hecha: "pendiente" };

/** Necesidad N3: reparto visible de tareas entre cuidadores (tablero por estado). */
export default function Tasks() {
  const { data, loading, error, refetch } = useFetch("/tareas");

  // useMemo: agrupa las tareas por estado una sola vez por cambio de datos.
  const porEstado = useMemo(() => {
    const grupos = { pendiente: [], en_progreso: [], hecha: [] };
    (data || []).forEach((t) => grupos[t.estado]?.push(t));
    return grupos;
  }, [data]);

  const avanzar = async (t) => {
    await client.patch(`/tareas/${t._id}`, { estado: SIGUIENTE[t.estado] });
    refetch();
  };

  if (loading) return <Spinner />;
  if (error) return <p className="error-text">{error}</p>;

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Tablero de tareas</h1>
          <p className="muted">Gestiona y coordina las actividades diarias.</p>
        </div>
      </div>

      <div className="board">
        {COLUMNAS.map((estado) => (
          <div className="board-col" key={estado}>
            <h3>{ETIQUETA[estado]} ({porEstado[estado].length})</h3>
            {porEstado[estado].map((t) => (
              <div className="card" key={t._id} style={{ marginBottom: "var(--space-sm)", padding: "var(--space-md)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: "var(--space-sm)" }}>
                  <strong>{t.titulo}</strong>
                  <Badge tipo={t.prioridad}>{t.prioridad}</Badge>
                </div>
                <div className="muted" style={{ margin: "var(--space-xs) 0" }}>
                  {t.dependiente?.nombre} · {t.asignado?.nombre || "sin asignar"}
                </div>
                <button className="btn btn-ghost btn-sm" style={{ width: "100%", marginTop: "var(--space-sm)" }} onClick={() => avanzar(t)}>
                  Mover a {ETIQUETA[SIGUIENTE[t.estado]]} →
                </button>
              </div>
            ))}
            {porEstado[estado].length === 0 && <p className="muted">Sin tareas</p>}
          </div>
        ))}
      </div>
    </>
  );
}
