import { useFetch } from "../hooks/useFetch";
import Spinner from "../components/Spinner";

export default function Appointments() {
  const { data, loading, error } = useFetch("/citas");

  if (loading) return <Spinner />;
  if (error) return <p className="error-text">{error}</p>;

  return (
    <>
      <div className="page-header">
        <h1>Citas médicas</h1>
      </div>
      <div className="card">
        {data.length === 0 && <p className="muted">No hay citas registradas.</p>}
        {data.map((c) => (
          <div className="list-row" key={c._id}>
            <div>
              <strong>{c.titulo}</strong>
              <div className="muted">{c.dependiente?.nombre} · {c.lugar}</div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div>{c.fecha}</div>
              <div className="muted">{c.hora}</div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
