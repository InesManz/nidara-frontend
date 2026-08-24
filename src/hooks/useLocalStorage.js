import { useState, useCallback } from "react";

/**
 * Hook personalizado: estado sincronizado con localStorage.
 * Se usa para persistir el token y el usuario entre recargas.
 */
export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : initialValue;
  });

  const set = useCallback(
    (newValue) => {
      setValue(newValue);
      if (newValue === null || newValue === undefined) localStorage.removeItem(key);
      else localStorage.setItem(key, JSON.stringify(newValue));
    },
    [key]
  );

  return [value, set];
}
