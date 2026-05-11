export default function ReportPreviewLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <style>{`
        body > header, body > footer { display: none !important; }
        main { min-height: auto !important; }
        /* Next.js dev mode overlay (error/warning indicator at bottom-left) */
        nextjs-portal,
        [data-nextjs-toast],
        [data-nextjs-dialog-overlay],
        [data-nextjs-dialog],
        [data-nextjs-build-watcher],
        #__next-build-watcher,
        .nextjs-toast-errors-parent,
        .__next-dev-overlay-error-indicator { display: none !important; }
        /* Sonner toast container */
        [data-sonner-toaster] { display: none !important; }
      `}</style>
      {children}
    </>
  );
}
