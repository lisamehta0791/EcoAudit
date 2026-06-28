import "./globals.css";
import AppShell from "@/components/AppShell";

export const metadata = {
  title: "EcoAudit — Community Waste Logger",
  description:
    "Log disposed waste with verified GPS location. A community waste auditing tool.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        {/* Leaflet's CSS, loaded from CDN so map tiles render correctly */}
        <link
          rel="stylesheet"
          href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
          integrity="sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY="
          crossOrigin=""
        />
      </head>
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
