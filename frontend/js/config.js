/* Single runtime switch between offline mock mode and FastAPI backend */
export const APP_CONFIG = {
  USE_MOCK: false,
  API_BASE: ""
};

export function resolveApiUrl(path) {
  const base = (APP_CONFIG.API_BASE || "").replace(/\/+$/, "");
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  return `${base}${cleanPath}`;
}
