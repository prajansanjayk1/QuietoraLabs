import { createIsomorphicFn } from "@tanstack/react-start";
import { getRequestHost } from "@tanstack/react-start/server";

export const COMPANY_URL = "https://quietoralabs.in";
export const NIRATA_URL = "https://nirata.quietoralabs.in";

/** One deployment serves both addresses. The host name decides which home page to show. */
export type Site = "company" | "nirata";

/**
 * A preview has no nirata address: a phone opens the laptop by number (built with VITE_SITE=nirata),
 * and Vercel names a branch preview after the branch.
 */
const siteOf = (host: string): Site =>
  import.meta.env["VITE_SITE"] === "nirata" || /^nirata\.|-git-[a-z0-9-]*nirata/.test(host)
    ? "nirata"
    : "company";

export const currentSite = createIsomorphicFn()
  .server((): Site => siteOf(getRequestHost({ xForwardedHost: true })))
  .client((): Site => siteOf(window.location.hostname));

/** Pages that belong to the Nirata address, wherever they are opened. */
export const NIRATA_PATHS = ["/products/nirata", "/download", "/waitlist"];

/** Both addresses can open every page, so search engines are told which address each page belongs to. */
export function canonicalUrl(pathname: string, site: Site) {
  const path = pathname.replace(/\/+$/, "");
  if (path === "/nirata" || (path === "" && site === "nirata")) return `${NIRATA_URL}/`;
  if (NIRATA_PATHS.includes(path) || /^\/guides(\/|$)/.test(path)) return `${NIRATA_URL}${path}`;
  return `${COMPANY_URL}${path || "/"}`;
}
