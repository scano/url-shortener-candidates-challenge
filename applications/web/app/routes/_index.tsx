import { Globe } from "lucide-react";
import { data } from "react-router";
import { RecentLinks } from "../components/RecentLinks";
import { ShortenForm } from "../components/ShortenForm";
import type { Route } from "./+types/_index";
import {
  buildShortUrl,
  parseDestination,
  shortenUrl,
} from "@url-shortener/engine";
import { retryAfterSeconds } from "../creation-limit.server";
import { links } from "../links.server";

type ActionSuccess = { success: true; shortenedUrl: string };
type ActionError = { success: false; error: string };
type ActionResult = ActionSuccess | ActionError;

export const headers: Route.HeadersFunction = ({ actionHeaders }) => {
  const headers = new Headers();
  const retryAfter = actionHeaders.get("Retry-After");
  if (retryAfter) headers.set("Retry-After", retryAfter);
  return headers;
};

export async function loader() {
  const { recentLinks, totalLinks, totalClicks } = await links.overview(50);
  return {
    totalLinks,
    totalClicks,
    recentLinks: recentLinks.map((link) => ({
      ...link,
      shortenedUrl: buildShortUrl(link.code),
    })),
  };
}

export async function action({ request }: Route.ActionArgs) {
  const wait = retryAfterSeconds();
  if (wait) {
    return data<ActionResult>(
      {
        success: false,
        error: `Too many attempts. Try again in ${wait} ${wait === 1 ? "second" : "seconds"}.`,
      },
      { status: 429, headers: { "Retry-After": String(wait) } },
    );
  }

  const form = await request.formData().catch(() => null);
  const destination = parseDestination(form?.get("url"));
  if (!destination.success) {
    return data<ActionResult>(destination, { status: 400 });
  }

  const shortCode = await shortenUrl(destination.url, links);
  if (shortCode === null) {
    return data<ActionResult>(
      {
        success: false,
        error: "Could not create a unique short link. Please try again.",
      },
      { status: 503 },
    );
  }

  return data<ActionResult>({
    success: true,
    shortenedUrl: buildShortUrl(shortCode),
  });
}

export function meta() {
  return [
    { title: "Shortlink · URL shortener" },
    {
      name: "description",
      content: "Shorten a URL and track clicks on the shared link list.",
    },
  ];
}

export default function Index({ loaderData }: Route.ComponentProps) {
  return (
    <>
      <header className="border-b border-slate-200 bg-white">
        <div className="workspace flex h-18 items-center justify-between">
          <div className="flex items-center gap-2.5 text-xl font-bold tracking-tight">
            <img src="/mark.svg" width="34" height="34" alt="" />
            Shortlink
          </div>
          <span className="flex items-center gap-2 text-xs font-medium text-slate-600 sm:text-sm">
            <Globe size={16} aria-hidden /> Public workspace
          </span>
        </div>
      </header>
      <main className="workspace py-10 sm:py-16">
        <ShortenForm />
        <RecentLinks {...loaderData} />
      </main>
    </>
  );
}
