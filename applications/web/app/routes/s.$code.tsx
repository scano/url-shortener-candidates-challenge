import { redirect } from "react-router";
import type { Route } from "./+types/s.$code";
import { links } from "../server/links-repository.server";

export async function loader({ params }: Route.LoaderArgs) {
  const { code } = params;

  const url = await links.recordClick(code);

  if (!url) {
    throw new Response("Not Found", { status: 404 });
  }

  return redirect(url, {
    status: 302,
    headers: { "Cache-Control": "no-store" },
  });
}
