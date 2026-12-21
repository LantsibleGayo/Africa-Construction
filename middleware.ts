import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function middleware(req: NextRequest) {
  const res = NextResponse.next({ request: req });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return res;

  const sb = createServerClient(url, key, {
    cookies: {
      getAll: () => req.cookies.getAll(),
      setAll: (cs) =>
        cs.forEach(({ name, value, options }) =>
          res.cookies.set(name, value, options)
        ),
    },
  });

  let user: { email?: string } | null = null;
  try {
    const { data } = await sb.auth.getUser();
    user = data.user;
  } catch {
    // Supabase injoignable : on laisse la requête suivre, les actions/pages géreront l'erreur.
    user = null;
  }

  const isAdminArea = req.nextUrl.pathname.startsWith("/console-x7k2");
  const isLogin = req.nextUrl.pathname === "/console-x7k2/login";

  const isAdmin = !!user?.email && user.email.toLowerCase() === process.env.ADMIN_EMAIL?.toLowerCase();

  if (isAdminArea && !isLogin && !isAdmin) {
    const login = req.nextUrl.clone();
    login.pathname = "/console-x7k2/login";
    login.search = "";
    return NextResponse.redirect(login);
  }
  if (isLogin && isAdmin) {
    const dash = req.nextUrl.clone();
    dash.pathname = "/console-x7k2";
    return NextResponse.redirect(dash);
  }
  if (isAdminArea) res.headers.set("X-Robots-Tag", "noindex, nofollow");
  return res;
}

export const config = { matcher: ["/console-x7k2/:path*"] };
