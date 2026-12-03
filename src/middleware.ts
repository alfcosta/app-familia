import { type NextRequest, NextResponse } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

const PUBLIC_ROUTES = ["/login"];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const { supabase, user, supabaseResponse } = await updateSession(request);

  const isPublicRoute = PUBLIC_ROUTES.some((route) =>
    pathname.startsWith(route)
  );

  // Usuário não autenticado tentando acessar rota protegida
  if (!user && !isPublicRoute) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.searchParams.set("reason", "session_expired");
    return NextResponse.redirect(loginUrl);
  }

  // Usuário autenticado: verificar perfil e direcionar corretamente
  if (user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    const targetHome = profile?.role === "admin" ? "/admin" : "/app";

    if (pathname === "/" || isPublicRoute) {
      const homeUrl = request.nextUrl.clone();
      homeUrl.pathname = targetHome;
      homeUrl.search = "";
      return NextResponse.redirect(homeUrl);
    }

    if (pathname.startsWith("/admin") && profile?.role !== "admin") {
      const appUrl = request.nextUrl.clone();
      appUrl.pathname = "/app";
      return NextResponse.redirect(appUrl);
    }

    if (pathname.startsWith("/app") && profile?.role === "admin") {
      const adminUrl = request.nextUrl.clone();
      adminUrl.pathname = "/admin";
      return NextResponse.redirect(adminUrl);
    }
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|manifest.json|icons/.*|api/cron/.*).*)",
  ],
};
