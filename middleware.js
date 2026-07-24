import { NextResponse } from 'next/server';

export function middleware(request) {
  const token = request.cookies.get('eduwatch_token')?.value;
  const { pathname } = request.nextUrl;

  const isProtected =
    pathname.startsWith('/dashboard') || pathname.startsWith('/teacher');

  if (isProtected && !token) {
    return NextResponse.redirect(new URL('/', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/dashboard/:path*', '/teacher/:path*'],
};
