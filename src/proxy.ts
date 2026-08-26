import { type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

export function proxy(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  matcher: [
    // DIMENSION 04 is a standalone, front-end-only experience with no
    // login/database of its own — it must stay reachable without auth and
    // without depending on the CRM's Supabase config, so it's excluded
    // from this middleware entirely rather than added to PUBLIC_PATHS
    // (which would still construct a Supabase client on every request).
    "/((?!_next/static|_next/image|favicon.ico|dimension-04|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
