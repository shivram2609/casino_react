import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";

export async function middleware(req: NextRequest) {
  interface Session {
    user?: {
      is_superuser?: boolean;
    };
  }
  const session = (await getToken({ req, secret: process.env.NEXTAUTH_SECRET })) as Session;
  const isAdmin = session?.user?.is_superuser === true;
  // const isAccountant = session?.is_accountant === true;
  if (!session && (req.nextUrl.pathname.startsWith("/game") || req.nextUrl.pathname.startsWith("/pop_games"))) {
    const redirectUrl = `/login?redirect=${encodeURIComponent(req.nextUrl.pathname)}`;
    return NextResponse.redirect(new URL(redirectUrl, req.url));
  }
  if (req.nextUrl.pathname.startsWith("/admin") && !isAdmin) {
    const redirectUrl = `/`;
    return NextResponse.redirect(new URL(redirectUrl, req.url));
    return
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next|static|favicon.ico|robots.txt|api/|images/|public/|.*png$|.*jpg$|.*jpeg$|.*gif$|.*svg$|.*webp$|.*mp4$|.*webm$|.*ogg$).*)",
  ],
};
