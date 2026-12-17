"use client"; // Error screens must run in the browser (React rule)

// The last safety net: shown only if the MAIN layout (app/layout.tsx)
// itself crashes. It replaces the whole page, so it brings its own
// <html> and <body>, and plain inline styles (the site's CSS may be missing).
import { useEffect } from "react";

type Props = {
  error: unknown;
  retry: () => void;
};

export default function GlobalError({ error, retry }: Props) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="en">
      <body style={{ margin: 0, fontFamily: "system-ui, sans-serif", background: "#E8E2D0", color: "#1c1a16" }}>
        <main style={{ minHeight: "100svh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 24, textAlign: "center" }}>
          <h1 style={{ fontSize: 32, fontWeight: 400, margin: 0 }}>Something went wrong</h1>
          <p style={{ marginTop: 12, maxWidth: 420 }}>
            Sorry, the website couldn&apos;t load. Please try again in a moment.
          </p>
          <button
            type="button"
            onClick={() => retry()}
            style={{ marginTop: 24, padding: "10px 20px", border: 0, borderRadius: 4, background: "#1c1a16", color: "#fff", fontSize: 16, cursor: "pointer" }}
          >
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
