import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { keystoneContext } from "context";

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { productId } = body;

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
                    id
                    amount
                    product {
                        id
                        price
                    }
                }
            `,
        });

        if (!cart) {
            return NextResponse.json({ success: false, message: 'Cart not found' }, { status: 404 });
        }

        const cartProduct = cart.products.find((item: any) => item.product.id === productId);

        if (!cartProduct) {
            return NextResponse.json({ success: false, message: 'Product not found in cart' }, { status: 404 });
        }


        const productPrice = parseFloat(cartProduct.product.price) * cartProduct.amount;

        await keystoneContext.sudo().query.CartProduct.deleteOne({
            where: { id: cartProduct.id },
        });

        const updatedCart = await keystoneContext.sudo().query.Cart.findOne({
            where: { id: cartId },
            query: `
                products {
                    id
                }
            `,
        });

        const newTotalSum = updatedCart.products.length === 0 ? 0.00 : parseFloat(cart.sum) - productPrice;

        await keystoneContext.sudo().query.Cart.updateOne({
            where: { id: cartId },
            data: { sum: newTotalSum.toFixed(2) },
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        return NextResponse.json({ success: false, message: 'Internal server error' }, { status: 500 });
    }
}
