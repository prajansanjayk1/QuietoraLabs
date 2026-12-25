import { createFileRoute, redirect } from "@tanstack/react-router";

/** The app was called Quietora Focus before it became Nirata. Old links keep working. */
export const Route = createFileRoute("/products/quietora-focus")({
  beforeLoad: ({ location }) => {
    throw redirect({ to: "/products/nirata", hash: location.hash, statusCode: 301 });
  },
});
