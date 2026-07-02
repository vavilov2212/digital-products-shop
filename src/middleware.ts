import { internalizationMiddleware } from '@/middlewares';

export default internalizationMiddleware();

export const config = {
  matcher: '/((?!api|static|.*\\..*|_next|favicon.ico).*)',
};
