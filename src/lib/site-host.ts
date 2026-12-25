import { createIsomorphicFn } from "@tanstack/react-start";
import { getRequestHost } from "@tanstack/react-start/server";

/** One deployment serves both addresses. The host name decides which home page to show. */
export type Site = "company" | "nirata";

const siteOf = (host: string): Site => (host.startsWith("nirata.") ? "nirata" : "company");

export const currentSite = createIsomorphicFn()
  .server((): Site => siteOf(getRequestHost({ xForwardedHost: true })))
  .client((): Site => siteOf(window.location.hostname));
