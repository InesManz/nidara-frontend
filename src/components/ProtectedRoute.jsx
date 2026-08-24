import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

/** Envuelve rutas privadas: si no hay sesión, redirige al login. */
export default function ProtectedRoute({ children }) {
  const { isAuth } = useAuth();
  return isAuth ? children : <Navigate to="/login" replace />;
}
