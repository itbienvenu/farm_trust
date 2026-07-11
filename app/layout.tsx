import type { Metadata } from "next";
import "./globals.css";
import { LanguageProvider } from "@/lib/i18n-context";

export const metadata: Metadata = {
  title: "Farm Trust",
  description: "Financial profile and credit access for Rwandan smallholder farmers",
  viewport: "width=device-width, initial-scale=1, maximum-scale=1",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <LanguageProvider>
          <div className="mx-auto min-h-screen max-w-[420px] bg-cream shadow-xl">
            {children}
          </div>
        </LanguageProvider>
      </body>
    </html>
  );
}
