# Nidara — Frontend (React)

Interfaz de **Nidara** construida con **React + Vite** y **React Router**.
Consume la API del repositorio de backend.

## Puesta en marcha
```bash
npm install
cp .env.example .env       # VITE_API_URL apuntando a tu backend
npm run dev                # http://localhost:5173
```

Usuario de demostración (tras ejecutar la semilla del backend):
`marta@nidara.app` / `password123` (rol coordinador).

## Arquitectura
Separación por responsabilidades, legible de un vistazo:
```
src/
  api/client.js         instancia axios + interceptor del token
  context/AuthContext   estado global de sesión (useReducer + useContext)
  hooks/                hooks reutilizables (useFetch, useLocalStorage)
  components/           UI reutilizable (Layout, Badge, StatCard, ProtectedRoute…)
  pages/                una vista por ruta
  styles/               variables.css (tokens) + global.css
```

## Hooks avanzados usados (con propósito)
| Hook | Dónde | Para qué |
|------|-------|----------|
| `useReducer` + `useContext` | `context/AuthContext.jsx` | Estado de sesión global sin prop-drilling |
| `useCallback` | `useFetch`, `AuthContext` | Estabilizar funciones (login, refetch) |
| `useMemo` | `Dashboard`, `Tasks`, `Medications` | Calcular métricas y agrupar/filtrar sin recomputar en cada render |
| Custom `useFetch` | páginas | Encapsular carga/error/datos + refetch |
| Custom `useLocalStorage` | persistencia | Sincronizar estado con localStorage |

## Estilos
`styles/variables.css` centraliza **colores, espaciados, tipografía, radios y
sombras** como variables CSS. `global.css` las reutiliza en clases (`.card`,
`.btn`, `.badge`…), de modo que un cambio de marca es un cambio de una línea.

## Flujo de usuario
Login → Panel (métricas) → Dependientes / Medicación (confirmar tomas) /
Tareas (tablero por estado) / Citas. Las rutas privadas están protegidas por
`ProtectedRoute`; sin token se redirige a `/login`.

## Despliegue (Vercel / Netlify)
Build: `npm run build` → carpeta `dist/`. Incluye `vercel.json` y
`public/_redirects` para que el enrutado SPA funcione. Define `VITE_API_URL`
con la URL pública del backend.
