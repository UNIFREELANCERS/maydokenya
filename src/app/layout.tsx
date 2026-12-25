import type { Metadata } from "next";
import { StorefrontProvider } from "@/components/storefront/StorefrontProvider";
import { WhatsAppFloat } from "@/components/storefront/WhatsAppFloat";
import "./globals.css";

export const metadata: Metadata = {
  title: "Maydo Kenya | Electronics and Accessories",
  description:
    "Shop verified electronics and accessories from Maydo Kenya, Adlife Plaza, Kilimani, Nairobi. Countrywide delivery and WhatsApp support.",
  openGraph: {
    title: "Maydo Kenya",
    description: "Electronics and accessories with countrywide delivery across Kenya.",
    type: "website",
    url: "https://maydokenya.vercel.app",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <StorefrontProvider>{children}</StorefrontProvider>
        <WhatsAppFloat />
      </body>
    </html>
  );
}
