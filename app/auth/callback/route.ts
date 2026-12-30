import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

/** Where the confirmation email lands. */
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL("/", request.url));
  }
  // The code only works in the browser that signed up. The email is confirmed either way,
  // for example when the link opens in Safari but the app is on the home screen.
  return NextResponse.redirect(new URL("/login?from=email", request.url));
}
