import { useState, useMemo, useRef } from "react";
import { useFetch } from "../hooks/useFetch";
import client from "../api/client";
import Spinner from "../components/Spinner";
import Badge from "../components/Badge";

const emptyForm = { dependiente: "", nombre: "", dosis: "", frecuencia: "", horario: "", critico: false };

/** Necesidad N2: confirmar tomas de medicación y ver la última confirmación. */
export default function Medications() {
  const { data, loading, error, refetch } = useFetch("/medicamentos");
  const { data: deps } = useFetch("/dependientes");
  const [filtro, setFiltro] = useState("todos");
  const [form, setForm] = useState(emptyForm);
  const [foto, setFoto] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const fileRef = useRef();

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

  const onChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === "checkbox" ? checked : value });
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      // Envío por form-data para poder adjuntar la foto del medicamento (Cloudinary).
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (foto) fd.append("foto", foto);
      await client.post("/medicamentos", fd);
      setForm(emptyForm);
      setFoto(null);
      if (fileRef.current) fileRef.current.value = "";
      setShowForm(false);
      refetch();
    } finally {
      setSaving(false);
    }
  };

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
        <div style={{ display: "flex", gap: "var(--space-sm)", flexWrap: "wrap" }}>
          <select className="select" style={{ maxWidth: 220 }} value={filtro} onChange={(e) => setFiltro(e.target.value)}>
            <option value="todos">Todos los dependientes</option>
            {dependientes.map(([id, nombre]) => (
              <option key={id} value={id}>{nombre}</option>
            ))}
          </select>
          <button className="btn" onClick={() => setShowForm((s) => !s)}>{showForm ? "Cancelar" : "+ Añadir"}</button>
        </div>
      </div>

      {showForm && (
        <form className="card" style={{ marginBottom: "var(--space-lg)" }} onSubmit={onSubmit}>
          <div className="grid grid-2">
            <div className="field">
              <label>Dependiente</label>
              <select className="select" name="dependiente" value={form.dependiente} onChange={onChange} required>
                <option value="">Selecciona…</option>
                {(deps || []).map((d) => (
                  <option key={d._id} value={d._id}>{d.nombre}</option>
                ))}
              </select>
            </div>
            <div className="field"><label>Nombre</label><input className="input" name="nombre" value={form.nombre} onChange={onChange} required /></div>
            <div className="field"><label>Dosis</label><input className="input" name="dosis" value={form.dosis} onChange={onChange} placeholder="10 mg" /></div>
            <div className="field"><label>Frecuencia</label><input className="input" name="frecuencia" value={form.frecuencia} onChange={onChange} placeholder="1 vez/día" /></div>
            <div className="field"><label>Horario</label><input className="input" name="horario" value={form.horario} onChange={onChange} placeholder="08:00" /></div>
            <div className="field">
              <label>Foto (opcional)</label>
              <input className="input" ref={fileRef} type="file" accept="image/*" onChange={(e) => setFoto(e.target.files[0] || null)} />
            </div>
          </div>
          <label style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "var(--space-md)" }}>
            <input type="checkbox" name="critico" checked={form.critico} onChange={onChange} /> Medicación crítica
          </label>
          <button className="btn" disabled={saving}>{saving ? "Guardando…" : "Guardar"}</button>
        </form>
      )}

      <div className="card">
        {visibles.map((m) => (
          <div className="list-row" key={m._id}>
            <div style={{ display: "flex", gap: "var(--space-md)", alignItems: "center" }}>
              {m.foto && (
                <img src={m.foto} alt={m.nombre} style={{ width: 44, height: 44, borderRadius: "10px", objectFit: "cover", flexShrink: 0 }} />
              )}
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
