import {
  ArrowRight,
  CircleAlert,
  CircleCheck,
  Link2,
  LoaderCircle,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useFetcher } from "react-router";
import { CopyButton } from "./CopyButton";
import type { action } from "../routes/_index";

export function ShortenForm() {
  const fetcher = useFetcher<typeof action>();
  const input = useRef<HTMLInputElement>(null);
  const [editing, setEditing] = useState(false);
  const pending = fetcher.state !== "idle";
  const result = pending || editing ? undefined : fetcher.data;
  const error = result?.success === false ? result.error : undefined;

  useEffect(() => {
    if (!result || !input.current) return;
    if (result.success) input.current.value = "";
    else input.current.focus();
  }, [result]);

  return (
    <fetcher.Form method="post" noValidate onSubmit={() => setEditing(false)}>
      <h1 className="mb-5 text-3xl font-semibold tracking-tight sm:text-4xl">
        <label htmlFor="url">Shorten a URL</label>
      </h1>
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="flex min-w-0 flex-1 items-center gap-3 rounded-xl border border-slate-300 bg-white px-4 shadow-xs focus-within:ring-2 focus-within:ring-brand">
          <Link2 size={21} className="shrink-0 text-slate-500" aria-hidden />
          <input
            ref={input}
            id="url"
            name="url"
            type="url"
            autoComplete="url"
            required
            readOnly={pending}
            onChange={() => setEditing(true)}
            aria-invalid={!!error}
            aria-describedby={error ? "url-error privacy" : "privacy"}
            placeholder="https://example.com/long-url"
            className="h-14 min-w-0 flex-1 placeholder:text-slate-500 focus-visible:outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={pending}
          className="group flex h-14 items-center justify-center gap-3 rounded-xl bg-brand px-7 font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 disabled:cursor-wait disabled:opacity-75 sm:h-auto"
        >
          {pending ? (
            <>
              Shortening{" "}
              <LoaderCircle
                size={18}
                className="motion-safe:animate-spin"
                aria-hidden
              />
            </>
          ) : (
            <>
              Shorten{" "}
              <ArrowRight
                size={19}
                className="transition-transform motion-safe:group-hover:translate-x-1"
                aria-hidden
              />
            </>
          )}
        </button>
      </div>
      {error && (
        <p
          id="url-error"
          role="alert"
          className="mt-3 flex items-center gap-2 text-sm text-red-700"
        >
          <CircleAlert size={16} className="shrink-0" aria-hidden /> {error}
        </p>
      )}
      <p id="privacy" className="mt-3 text-xs text-slate-600 sm:text-sm">
        Anyone can see these links. Avoid private URLs.
      </p>
      <div role="status">
        {result?.success && (
          <div className="mt-5 flex items-center gap-3 rounded-xl border border-indigo-100 bg-indigo-50 py-2 pl-4 pr-2 text-sm font-medium text-brand">
            <CircleCheck size={18} className="shrink-0" aria-hidden />
            <a
              href={result.shortenedUrl}
              target="_blank"
              rel="noreferrer"
              className="min-w-0 flex-1 select-all break-all hover:underline"
            >
              {result.shortenedUrl}
            </a>
            <CopyButton key={result.shortenedUrl} url={result.shortenedUrl} />
          </div>
        )}
      </div>
    </fetcher.Form>
  );
}
