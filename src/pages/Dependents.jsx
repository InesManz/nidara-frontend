import { useState, useRef } from "react";
import { useFetch } from "../hooks/useFetch";
import { useAuth } from "../context/AuthContext";
import client from "../api/client";
import Spinner from "../components/Spinner";

const emptyForm = { nombre: "", edad: "", ciudad: "", notas: "", codigo: "" };

export default function Dependents() {
  const { user } = useAuth();
  const { data, loading, error, refetch } = useFetch("/dependientes");
  const [form, setForm] = useState(emptyForm);
  const [foto, setFoto] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const fileRef = useRef();

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      // Envío por form-data para poder adjuntar la foto (Cloudinary).
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => { if (v !== "") fd.append(k, v); });
      if (foto) fd.append("foto", foto);
      await client.post("/dependientes", fd);
      setForm(emptyForm);
      setFoto(null);
      if (fileRef.current) fileRef.current.value = "";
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
          <div className="field">
            <label>Foto (opcional)</label>
            <input className="input" ref={fileRef} type="file" accept="image/*" onChange={(e) => setFoto(e.target.files[0] || null)} />
          </div>
          <button className="btn" disabled={saving}>{saving ? "Guardando…" : "Guardar"}</button>
        </form>
      )}

      <div className="grid grid-2">
        {data.map((d) => (
          <div className="card" key={d._id}>
            {d.foto && (
              <img
                src={d.foto}
                alt={d.nombre}
                style={{ width: 56, height: 56, borderRadius: "50%", objectFit: "cover", marginBottom: "var(--space-sm)" }}
              />
            )}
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
