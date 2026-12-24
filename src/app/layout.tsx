import type { Metadata } from "next";
import { StorefrontProvider } from "@/components/storefront/StorefrontProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: "MAYDO | Technology That Moves With You",
  description: "Discover premium electronics and everyday technology accessories from MAYDO.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>
        <StorefrontProvider>{children}</StorefrontProvider>
      </body>
    </html>
  );
}
