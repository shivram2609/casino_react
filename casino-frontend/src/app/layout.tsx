import "bootstrap/dist/css/bootstrap.min.css";
import SessionWrapper from "@/components/SessionWrapper";
import '@/app/globals.css';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
      <title>Lobby - Betstream Casino</title>
      </head>
      <body>
        <SessionWrapper>{children}</SessionWrapper>
        <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/js/bootstrap.bundle.min.js" defer></script>
      </body>
    </html>
  );
}
