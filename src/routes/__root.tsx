import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { NirataFooter } from "@/components/nirata/NirataFooter";
import { QMark } from "@/components/site/Logo";
import { Button } from "@/components/ui/button";
import { COMPANY_URL, NIRATA_URL, canonicalUrl, currentSite } from "@/lib/site-host";
import { organizationLd, websiteLd } from "@/lib/seo";

function NotFoundComponent() {
  return (
    <section className="relative overflow-hidden bg-hero">
      <div className="pointer-events-none absolute inset-0 dot-grid opacity-40" />
      <div className="container-q relative grid min-h-[70vh] items-center gap-10 py-20 md:grid-cols-2">
        <div>
          <p className="eyebrow text-ocean">Error 404</p>
          <h1 className="mt-4 text-5xl font-semibold leading-tight text-navy md:text-6xl">
            This page went quiet.
          </h1>
          <p className="mt-4 max-w-md text-lg text-muted-foreground">
            The link may be outdated, or the page never existed. Everything we're building is still
            a click away.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link to="/">Back to home</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to="/products">See our products</Link>
            </Button>
          </div>
        </div>
        <div className="relative mx-auto grid h-72 w-72 place-items-center">
          <div className="absolute inset-0 rounded-full border border-dashed border-ocean/30 animate-q-spin" />
          <QMark className="h-40 w-40 opacity-90" />
        </div>
      </div>
    </section>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error("[Runtime Error]", error);
  const router = useRouter();

  return (
    <div className="flex min-h-[60vh] items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-2xl font-semibold text-navy">This page didn't load</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try again or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Button
            onClick={() => {
              router.invalidate();
              reset();
            }}
          >
            Try again
          </Button>
          <Button asChild variant="outline">
            <a href="/">Go home</a>
          </Button>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  beforeLoad: () => ({ site: currentSite() }),
  head: ({ matches }) => {
    const site = currentSite();
    const canonical = canonicalUrl(matches.at(-1)?.pathname ?? "/", site);
    // A missing page gets no canonical address and stays out of search.
    const missing =
      matches.at(-1)?.routeId === "__root__" || matches.some((m) => m.status === "notFound");
    return {
      meta: [
        { charSet: "utf-8" },
        { name: "viewport", content: "width=device-width, initial-scale=1" },
        { title: "Quietora Labs" },
        {
          name: "description",
          content:
            "Quietora Labs is an independent software product studio in India building focus, learning and wellbeing technology.",
        },
        { name: "theme-color", content: "#0C2441" },
        // The name under the icon when the site is added to a home screen.
        {
          name: "apple-mobile-web-app-title",
          content: canonical.startsWith(NIRATA_URL) ? "Nirata" : "Quietora Labs",
        },
        {
          name: "robots",
          content: missing ? "noindex" : "index, follow, max-image-preview:large, max-snippet:-1",
        },
        { name: "author", content: "Quietora Labs" },
        { property: "og:site_name", content: "Quietora Labs" },
        { property: "og:type", content: "website" },
        ...(missing ? [] : [{ property: "og:url", content: canonical }]),
        { property: "og:locale", content: "en_IN" },
        { name: "twitter:card", content: "summary_large_image" },
        organizationLd,
        // Google reads the site name from the home page of each address only.
        ...(!missing && canonical === `${COMPANY_URL}/` ? [websiteLd("company")] : []),
        ...(!missing && canonical === `${NIRATA_URL}/` ? [websiteLd("nirata")] : []),
      ],
      links: [
        ...(missing ? [] : [{ rel: "canonical", href: canonical }]),
        { rel: "stylesheet", href: appCss },
        // Google shows one icon per address, and does not list SVG as a format it takes.
        ...(canonical.startsWith(NIRATA_URL)
          ? [
              { rel: "icon", href: "/nirata-icon.png", type: "image/png", sizes: "192x192" },
              { rel: "apple-touch-icon", href: "/nirata-touch-icon.png" },
              { rel: "manifest", href: "/nirata.webmanifest" },
            ]
          : [
              { rel: "icon", href: "/favicon.png", type: "image/png", sizes: "192x192" },
              { rel: "apple-touch-icon", href: "/touch-icon.png" },
              { rel: "manifest", href: "/site.webmanifest" },
            ]),
        { rel: "preconnect", href: "https://fonts.googleapis.com" },
        { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
        {
          rel: "stylesheet",
          href: "https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap",
        },
      ],
    };
  },
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  const { site } = Route.useRouteContext();
  const nirata = useRouterState({
    select: (s) =>
      /^\/(nirata|products\/nirata|waitlist|download|guides(\/[^/]+)?)\/?$/.test(
        s.location.pathname,
      ),
  });
  // The admin pages have their own frame.
  const admin = useRouterState({ select: (s) => /^\/admin\/?$/.test(s.location.pathname) });
  return (
    <html
      lang="en-IN"
      data-site={site === "nirata" || nirata ? "nirata" : undefined}
      suppressHydrationWarning
    >
      <head>
        <HeadContent />
      </head>
      <body suppressHydrationWarning>
        {!admin && <SiteHeader />}
        <main id="main">{children}</main>
        {admin ? null : site === "nirata" || nirata ? <NirataFooter /> : <SiteFooter />}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  return (
    <QueryClientProvider client={queryClient}>
      <Outlet />
    </QueryClientProvider>
  );
}
