import type { Metadata } from "next";
import "./globals.css";
import { DevLinkProvider } from "@/webflow/DevLinkProvider";
import { DevLinkFontTags } from "@/webflow/webflow_modules/DevLinkFontTags";
import { GlobalStyles } from "@/webflow/GlobalStyles";
import { ProfileBinder } from "@/app/components/ProfileBinder";

export const metadata: Metadata = {
  title: {
    default: "Vital Voyager - Premium Medical Briefs",
    template: "%s | Vital Voyager",
  },
  description: "Secure travel dossier and comprehensive global medical briefs.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <DevLinkFontTags />
      </head>
      <body className="antialiased">
        <DevLinkProvider>
          <GlobalStyles />
          <ProfileBinder />
          {/* Add here any Navbar or Header you want to be present on all pages */}
          {children}
          {/* Add here any Footer you want to be present on all pages */}
        </DevLinkProvider>
      </body>
    </html>
  );
}
