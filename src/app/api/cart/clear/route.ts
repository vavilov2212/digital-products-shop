import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { keystoneContext } from "context";

export async function POST() {
    const cartId = cookies().get('cartId')?.value;

    if (!cartId) {
        return NextResponse.json({ success: false, message: 'Cart Id is not found' }, { status: 400 });
    }

    try {
        const cartProducts = await keystoneContext.sudo().query.CartProduct.findMany({
            where: { cart: { id: { equals: cartId } } },
            query: 'id',
        });

        for (const product of cartProducts) {
            await keystoneContext.sudo().query.CartProduct.deleteOne({
                where: { id: product.id },
            });
        }

        await keystoneContext.sudo().query.Cart.updateOne({
            where: { id: cartId },
            data: { sum: '0.00' },
        });

        return NextResponse.json({ success: true, message: 'Cart cleared' });
    } catch (error) {
        return NextResponse.json({ success: false, message: 'Failed to clear cart' }, { status: 500 });
    }
}
