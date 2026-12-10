import type { Metadata, Viewport } from "next";
import "./globals.css";
import Nav from "@/components/Nav";
import { DataProvider } from "@/lib/store";

export const metadata: Metadata = { title: "Bancos", description: "Todas tus cuentas en un solo lugar", manifest: "/manifest.webmanifest" };
export const viewport: Viewport = { themeColor: "#0f172a", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>
        <DataProvider>
          <Nav />
          <main>{children}</main>
        </DataProvider>
      </body>
    </html>
  );
}
