import { auth } from "@/auth";

export default auth((request) => {
  if (!request.auth && request.nextUrl.pathname === "/") {
    return Response.redirect(new URL("/login", request.nextUrl.origin));
  }
});

export const config = { matcher: ["/((?!api|_next|registro|login).*)"] };