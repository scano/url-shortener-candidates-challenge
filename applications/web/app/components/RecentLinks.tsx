import {
  ArrowUpRight,
  Link2,
  MousePointerClick,
  RefreshCw,
} from "lucide-react";
import { useRevalidator } from "react-router";
import type { Route } from "../routes/+types/_index";
import { useFormatters } from "../hooks/useFormatters";
import { CopyButton } from "./CopyButton";

type Overview = Route.ComponentProps["loaderData"];
type RecentLink = Overview["recentLinks"][number];

function LinkRow({ link }: { link: RecentLink }) {
  const { formatDate, formatDateTime, formatNumber } = useFormatters();
  const { shortenedUrl, destination, createdAt, clicks, lastClickedAt } = link;
  return (
    <tr className="grid grid-cols-[1fr_auto] items-center gap-x-3 px-4 py-4 first:rounded-t-2xl last:rounded-b-2xl hover:bg-slate-50 md:table-row">
      <td className="min-w-0 md:py-4 md:pl-5">
        <a
          className="inline-flex max-w-full items-center gap-1 break-all font-medium text-brand hover:underline"
          href={shortenedUrl}
          target="_blank"
          rel="noreferrer"
        >
          {shortenedUrl.replace(/^https?:\/\//, "")}
          <ArrowUpRight size={15} className="shrink-0" aria-hidden />
        </a>
      </td>
      <td className="min-w-0 text-slate-600 md:px-4">
        <details className="group">
          <summary
            className="cursor-pointer list-none truncate text-xs hover:text-brand group-open:whitespace-normal group-open:break-all md:text-sm"
            title={destination}
          >
            {destination}
          </summary>
        </details>
      </td>
      <td className="mt-2 text-xs text-slate-500 md:mt-0 md:text-sm">
        <time
          dateTime={createdAt.toISOString()}
          title={formatDateTime(createdAt)}
        >
          {formatDate(createdAt)}
        </time>
      </td>
      <td
        className="mt-2 text-right text-xs font-medium tabular-nums md:mt-0 md:text-sm"
        title={
          lastClickedAt
            ? "Last click " + formatDateTime(lastClickedAt)
            : undefined
        }
      >
        {formatNumber(clicks)}
        <span className="md:sr-only">
          {clicks === 1 ? " click" : " clicks"}
        </span>
      </td>
      <td className="col-start-2 row-start-1 row-span-2 justify-self-end md:pr-4">
        <div className="flex justify-end">
          <CopyButton url={shortenedUrl} />
        </div>
      </td>
    </tr>
  );
}

export function RecentLinks({
  recentLinks,
  totalLinks,
  totalClicks,
}: Overview) {
  const { formatNumber } = useFormatters();
  const { state, revalidate } = useRevalidator();
  const refreshing = state === "loading";

  return (
    <section className="mt-12" aria-labelledby="recent-links">
      <div className="mb-4 flex flex-wrap items-center gap-x-5 gap-y-2">
        <h2
          id="recent-links"
          className="mr-auto text-xl font-semibold tracking-tight"
        >
          Recent links
        </h2>
        <div
          role="status"
          className="order-last flex w-full items-center gap-5 text-sm text-slate-600 sm:order-none sm:w-auto"
        >
          <span className="flex items-center gap-2">
            <Link2 size={16} aria-hidden />
            {formatNumber(totalLinks)}{" "}
            {totalLinks === 1 ? "link" : "links"}
          </span>
          <span className="flex items-center gap-2">
            <MousePointerClick size={16} aria-hidden />
            {formatNumber(totalClicks)}{" "}
            {totalClicks === 1 ? "click" : "clicks"}
          </span>
        </div>
        <button
          type="button"
          onClick={() => revalidate()}
          disabled={refreshing}
          aria-label="Refresh statistics"
          title="Refresh statistics"
          className="icon-button disabled:cursor-wait"
        >
          <RefreshCw
            size={17}
            aria-hidden
            className={refreshing ? "motion-safe:animate-spin" : ""}
          />
        </button>
      </div>
      <div className="rounded-2xl border border-slate-200 bg-white shadow-xs">
        {recentLinks.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-14 text-center">
            <Link2
              className="mb-4 size-12 -rotate-45 rounded-2xl bg-indigo-50 p-3 text-brand"
              aria-hidden
            />
            <h3 className="font-semibold">No links yet</h3>
            <p className="mt-1 text-sm text-slate-600">
              Shorten your first URL to start tracking clicks.
            </p>
          </div>
        ) : (
          <table
            aria-labelledby="recent-links"
            className="block w-full table-fixed text-left text-sm md:table"
          >
            <thead className="sr-only text-xs text-slate-500 md:not-sr-only">
              <tr className="border-b border-slate-200">
                <th scope="col" className="w-[36%] py-4 pl-5 font-medium">
                  Short link
                </th>
                <th scope="col" className="px-4 font-medium">
                  Destination
                </th>
                <th scope="col" className="w-28 font-medium">
                  Created
                </th>
                <th scope="col" className="w-16 text-right font-medium">
                  Clicks
                </th>
                <th scope="col" className="w-20">
                  <span className="sr-only">Copy</span>
                </th>
              </tr>
            </thead>
            <tbody className="block divide-y divide-slate-100 md:table-row-group">
              {recentLinks.map((link) => (
                <LinkRow key={link.code} link={link} />
              ))}
            </tbody>
          </table>
        )}
      </div>
      {totalLinks > recentLinks.length && (
        <p className="mt-3 text-sm text-slate-600">
          Showing the latest {formatNumber(recentLinks.length)} links. Totals include all
          links.
        </p>
      )}
    </section>
  );
}
