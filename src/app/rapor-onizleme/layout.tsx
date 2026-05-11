export default function ReportPreviewLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <style>{`
        body > header, body > footer { display: none !important; }
        main { min-height: auto !important; }
      `}</style>
      {children}
    </>
  );
}
