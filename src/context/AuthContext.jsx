import { createContext, useContext, useReducer, useCallback, useMemo } from "react";
import client from "../api/client";

/**
 * Estado de autenticación global mediante useReducer + useContext
 * (hooks avanzados). Persiste token y usuario en localStorage.
 */
const AuthContext = createContext(null);

const initialState = {
  user: JSON.parse(localStorage.getItem("nidara_user")) || null,
  token: localStorage.getItem("nidara_token") || null,
};

function reducer(state, action) {
  switch (action.type) {
    case "LOGIN":
      return { user: action.payload.user, token: action.payload.token };
    case "LOGOUT":
      return { user: null, token: null };
    default:
      return state;
  }
}

export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  const persist = (user, token) => {
    localStorage.setItem("nidara_user", JSON.stringify(user));
    localStorage.setItem("nidara_token", token);
  };

  const login = useCallback(async (email, password) => {
    const { data } = await client.post("/auth/login", { email, password });
    persist(data.user, data.token);
    dispatch({ type: "LOGIN", payload: data });
    return data.user;
  }, []);

  const register = useCallback(async (payload) => {
    const { data } = await client.post("/auth/register", payload);
    persist(data.user, data.token);
    dispatch({ type: "LOGIN", payload: data });
    return data.user;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("nidara_user");
    localStorage.removeItem("nidara_token");
    dispatch({ type: "LOGOUT" });
  }, []);

  // useMemo evita recrear el objeto de contexto en cada render.
  const value = useMemo(
    () => ({ ...state, isAuth: !!state.token, login, register, logout }),
    [state, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth debe usarse dentro de <AuthProvider>");
  return ctx;
}
