import { useState, useMemo } from "react";
import { useFetch } from "../hooks/useFetch";
import client from "../api/client";
import Spinner from "../components/Spinner";
import Badge from "../components/Badge";

/** Necesidad N2: confirmar tomas de medicación y ver la última confirmación. */
export default function Medications() {
  const { data, loading, error, refetch } = useFetch("/medicamentos");
  const [filtro, setFiltro] = useState("todos");

  // Lista de dependientes para el filtro (useMemo evita recalcular en cada render).
  const dependientes = useMemo(() => {
    const map = new Map();
    (data || []).forEach((m) => m.dependiente && map.set(m.dependiente._id, m.dependiente.nombre));
    return [...map.entries()];
  }, [data]);

  const visibles = useMemo(() => {
    if (filtro === "todos") return data || [];
    return (data || []).filter((m) => m.dependiente?._id === filtro);
  }, [data, filtro]);

  const confirmar = async (id) => {
    await client.patch(`/medicamentos/${id}/confirmar`);
    refetch();
  };

  const hoy = (fecha) => fecha && new Date(fecha).toDateString() === new Date().toDateString();

  if (loading) return <Spinner />;
  if (error) return <p className="error-text">{error}</p>;

  return (
    <>
      <div className="page-header">
        <h1>Medicación</h1>
        <select className="select" style={{ maxWidth: 240 }} value={filtro} onChange={(e) => setFiltro(e.target.value)}>
          <option value="todos">Todos los dependientes</option>
          {dependientes.map(([id, nombre]) => (
            <option key={id} value={id}>{nombre}</option>
          ))}
        </select>
      </div>

      <div className="card">
        {visibles.map((m) => (
          <div className="list-row" key={m._id}>
            <div>
              <strong>{m.nombre}</strong> {m.critico && <Badge tipo="critico">crítico</Badge>}
              <div className="muted">
                {m.dosis} · {m.frecuencia} · {m.dependiente?.nombre}
              </div>
              <div className="muted">
                {hoy(m.ultimaConfirmacion)
                  ? "✅ Confirmado hoy"
                  : m.ultimaConfirmacion
                  ? `Última toma: ${new Date(m.ultimaConfirmacion).toLocaleDateString()}`
                  : "Sin confirmar"}
              </div>
            </div>
            <button
              className="btn btn-sm"
              disabled={hoy(m.ultimaConfirmacion)}
              onClick={() => confirmar(m._id)}
            >
              {hoy(m.ultimaConfirmacion) ? "Hecho" : "Confirmar toma"}
            </button>
          </div>
        ))}
      </div>
    </>
  );
}
