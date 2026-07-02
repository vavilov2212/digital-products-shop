import {NextFetchEvent, NextRequest, NextResponse} from "next/server";
import {CustomMiddleware} from "@/middlewares/chain";
import {i18nConfig} from "@/middlewares/internalizationMiddleware";

export function cartMiddleware(middleware: CustomMiddleware) {
    const locale = i18nConfig.defaultLocale;
    return async (request: NextRequest, event: NextFetchEvent) => {
      const response = NextResponse.next();
      const cartId = request.cookies.get("cartId");

      if (!cartId) {
        const data = await fetch(`${process.env.NEXTJS_URL}/api/cart/init`);
        const _response = await data.json();

          if (_response.data) {
              request.cookies.set("cartId", _response.data.cartId);
          }
      }

      return middleware(request, event, response, { locale });
    };
}
