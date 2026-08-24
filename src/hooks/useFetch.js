import { useState, useEffect, useCallback } from "react";
import client from "../api/client";

/**
 * Hook personalizado de datos. Encapsula el ciclo carga / error / datos y
 * expone `refetch` (memorizada con useCallback) para recargar bajo demanda.
 * Evita repetir la misma lógica de fetch en cada página.
 */
export function useFetch(url) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await client.get(url);
      setData(res.data);
    } catch (err) {
      setError(err.response?.data?.message || "Error al cargar los datos");
    } finally {
      setLoading(false);
    }
  }, [url]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { data, loading, error, refetch: fetchData };
}
