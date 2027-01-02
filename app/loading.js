// Route-level loading UI. The message stays invisible for the first
// 400ms (CSS animation delay), so quick pages never flash it; it only
// appears when a page is genuinely slow to load.
export default function Loading() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-24 text-center">
      <div className="delayed-loading inline-flex items-center gap-3 border bg-neutral-50 px-5 py-3 font-semibold" role="status" aria-live="polite">
        <span className="inline-block h-5 w-5 animate-spin rounded-full border-2 border-neutral-300 border-t-black" />
        Loading, please wait...
      </div>
    </div>
  );
}
