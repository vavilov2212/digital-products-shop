import { NextRequest, NextResponse } from 'next/server';
import { keystoneContext } from "context";
import { ICartItem } from "@/stores/cart-store";
import { cookies } from "next/headers";

export async function GET(req: NextRequest) {
    try {
        const cartId = cookies().get('cartId')?.value;

        if (!cartId) {
            return NextResponse.json({ success: false, message: 'Cart Id is not found' }, { status: 400 });
        }

        const cart = await keystoneContext.sudo().query.Cart.findOne({
            where: { id: cartId },
            query: `
          id
          sum
          products {
            product { id label image { url } currency { code } }
            price
            amount
            createdAt
          }
        `,
        });

        if (!cart) {
            return NextResponse.json({ success: false, message: 'Cart not found' }, { status: 404 });
        }

        const sortedProducts = cart.products.sort((a: ICartItem, b: ICartItem) => {
            return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        });

        return NextResponse.json({ success: true, cart: { ...cart, products: sortedProducts } });
    } catch {
        return NextResponse.json({ success: false, message: 'Internal server error' }, { status: 500 });
    }
}
