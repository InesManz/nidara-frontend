import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="center-msg">
      <h1>404</h1>
      <p>Esta página no existe.</p>
      <Link to="/">Volver al panel</Link>
    </div>
  );
}
