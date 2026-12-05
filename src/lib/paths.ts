import { resolve } from "$app/paths";

function getBasePath(): string {
  return resolve("/").replace(/\/$/, "");
}

/** Strip the configured SvelteKit base path so route matching works at any mount path. */
export function stripBase(pathname: string): string {
  const basePath = getBasePath();
  if (basePath && pathname.startsWith(basePath)) {
    return pathname.slice(basePath.length) || "/";
  }
  return pathname || "/";
}

/** Prefix a base-free app path (e.g. from stored return routes) with SvelteKit's base path. */
export function withBase(path: string): string {
  const normalized = stripBase(path);
  return `${getBasePath()}${normalized.startsWith("/") ? normalized : `/${normalized}`}`;
}
