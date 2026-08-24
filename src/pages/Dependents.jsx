import { useState } from "react";
import { useFetch } from "../hooks/useFetch";
import { useAuth } from "../context/AuthContext";
import client from "../api/client";
import Spinner from "../components/Spinner";

const emptyForm = { nombre: "", edad: "", ciudad: "", notas: "", codigo: "" };

export default function Dependents() {
  const { user } = useAuth();
  const { data, loading, error, refetch } = useFetch("/dependientes");
  const [form, setForm] = useState(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await client.post("/dependientes", { ...form, edad: Number(form.edad) || undefined });
      setForm(emptyForm);
      setShowForm(false);
      refetch();
    } finally {
      setSaving(false);
    }
  };

  const onDelete = async (id) => {
    await client.delete(`/dependientes/${id}`);
    refetch();
  };

  if (loading) return <Spinner />;
  if (error) return <p className="error-text">{error}</p>;

  return (
    <>
      <div className="page-header">
        <h1>Personas cuidadas</h1>
        <button className="btn" onClick={() => setShowForm((s) => !s)}>
          {showForm ? "Cancelar" : "+ Añadir"}
        </button>
      </div>

      {showForm && (
        <form className="card" style={{ marginBottom: "var(--space-lg)" }} onSubmit={onSubmit}>
          <div className="grid grid-2">
            <div className="field"><label>Código</label><input className="input" name="codigo" value={form.codigo} onChange={onChange} required /></div>
            <div className="field"><label>Nombre</label><input className="input" name="nombre" value={form.nombre} onChange={onChange} required /></div>
            <div className="field"><label>Edad</label><input className="input" name="edad" type="number" value={form.edad} onChange={onChange} /></div>
            <div className="field"><label>Ciudad</label><input className="input" name="ciudad" value={form.ciudad} onChange={onChange} /></div>
          </div>
          <div className="field"><label>Notas</label><input className="input" name="notas" value={form.notas} onChange={onChange} /></div>
          <button className="btn" disabled={saving}>{saving ? "Guardando…" : "Guardar"}</button>
        </form>
      )}

      <div className="grid grid-2">
        {data.map((d) => (
          <div className="card" key={d._id}>
            <h2>{d.nombre}</h2>
            <p className="muted">{d.edad} años · {d.ciudad}</p>
            <p style={{ margin: "var(--space-sm) 0" }}>{d.notas}</p>
            <p className="muted">Coordinador: {d.cuidador?.nombre || "—"}</p>
            {user?.rol === "coordinador" && (
              <button className="btn btn-danger btn-sm" style={{ marginTop: "var(--space-sm)" }} onClick={() => onDelete(d._id)}>
                Eliminar
              </button>
            )}
          </div>
        ))}
      </div>
    </>
  );
}
