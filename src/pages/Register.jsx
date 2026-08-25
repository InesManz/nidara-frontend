import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ nombre: "", email: "", password: "", rol: "cuidador" });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await register(form);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "No se pudo crear la cuenta");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrap">
      <div className="card auth-card">
        <h1>Crear cuenta</h1>
        <form onSubmit={onSubmit}>
          <div className="field">
            <label>Nombre</label>
            <input className="input" name="nombre" value={form.nombre} onChange={onChange} required />
          </div>
          <div className="field">
            <label>Email</label>
            <input className="input" name="email" type="email" value={form.email} onChange={onChange} required />
          </div>
          <div className="field">
            <label>Contraseña</label>
            <input
              className="input"
              name="password"
              type="password"
              minLength={8}
              pattern="(?=.*[A-Za-z])(?=.*\d).{8,}"
              title="Mínimo 8 caracteres, con al menos una letra y un número"
              value={form.password}
              onChange={onChange}
              required
            />
            <p className="muted" style={{ marginTop: "6px" }}>Mínimo 8 caracteres, con al menos una letra y un número.</p>
          </div>
          <div className="field">
            <label>Rol</label>
            <select className="select" name="rol" value={form.rol} onChange={onChange}>
              <option value="cuidador">Cuidador</option>
              <option value="coordinador">Coordinador</option>
            </select>
          </div>
          {error && <p className="error-text">{error}</p>}
          <button className="btn" style={{ width: "100%" }} disabled={loading}>
            {loading ? "Creando…" : "Registrarme"}
          </button>
        </form>
        <p className="muted" style={{ marginTop: "var(--space-md)" }}>
          ¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>
        </p>
      </div>
    </div>
  );
}
