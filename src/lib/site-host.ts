import { createIsomorphicFn } from "@tanstack/react-start";
import { getRequestHost } from "@tanstack/react-start/server";

export const COMPANY_URL = "https://quietoralabs.in";
export const NIRATA_URL = "https://nirata.quietoralabs.in";

/** One deployment serves both addresses. The host name decides which home page to show. */
export type Site = "company" | "nirata";

const siteOf = (host: string): Site => (host.startsWith("nirata.") ? "nirata" : "company");

export const currentSite = createIsomorphicFn()
  .server((): Site => siteOf(getRequestHost({ xForwardedHost: true })))
  .client((): Site => siteOf(window.location.hostname));

/** Both addresses can open every page, so search engines are told which address each page belongs to. */
export function canonicalUrl(pathname: string, site: Site) {
  const path = pathname.replace(/\/+$/, "");
  if (path === "/nirata" || (path === "" && site === "nirata")) return `${NIRATA_URL}/`;
  return `${COMPANY_URL}${path || "/"}`;
}
