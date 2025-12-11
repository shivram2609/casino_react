// src/components/SessionWrapper.tsx
"use client"; // This ensures it's a Client Component

import { SessionProvider } from "next-auth/react";
import { usePathname } from "next/navigation";
import Navbar from "./Navbar";
import Footer from "./Footer";
import AdminFooter from "./AdminFooter";

export default function SessionWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  // Define routes where we want to hide the footer
  const HIDE_FOOTER_ROUTES = ["/admin"];

  // Check if current path starts with any of the hide footer routes
  const shouldHideFooter = HIDE_FOOTER_ROUTES.some(route =>
    pathname?.startsWith(route)
  );

  return (
    <SessionProvider refetchInterval={0}>
      <Navbar />
      {children}
      {shouldHideFooter ? <AdminFooter /> : <Footer />}
    </SessionProvider>
  );
}
