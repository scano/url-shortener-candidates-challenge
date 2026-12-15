import { Check, Copy } from "lucide-react";
import { useEffect, useState } from "react";

export function CopyButton({ url }: { url: string }) {
  const [feedback, setFeedback] = useState<"copied" | "failed" | null>(null);

  useEffect(() => {
    if (!feedback) return;
    const timer = setTimeout(() => setFeedback(null), feedback === "copied" ? 2000 : 5000);
    return () => clearTimeout(timer);
  }, [feedback]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setFeedback("copied");
    } catch {
      setFeedback("failed");
    }
  }

  return (
    <div className="relative shrink-0">
      <button
        type="button"
        onClick={copy}
        aria-label={"Copy " + url}
        title="Copy short link"
        className="flex size-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 shadow-xs transition-colors hover:border-brand hover:text-brand"
      >
        {feedback === "copied" ? (
          <Check size={17} className="text-brand" aria-hidden />
        ) : (
          <Copy size={17} aria-hidden />
        )}
      </button>
      <span
        role="status"
        className="absolute right-0 bottom-full z-10 mb-1 w-max max-w-48 rounded-md bg-slate-900 px-3 py-2 text-xs text-white empty:hidden"
      >
        {feedback === "copied" && "Copied"}
        {feedback === "failed" && "Clipboard unavailable. Select and copy the link manually."}
      </span>
    </div>
  );
}
