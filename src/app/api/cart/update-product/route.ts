import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { keystoneContext } from "context";

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { productId, quantity } = body;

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
                    product {
                        id
                        label
                        price
                    }
                    amount
                }
            `,
        });

        if (!cart) {
            return NextResponse.json({ success: false, message: 'Cart not found' }, { status: 404 });
        }

        const existingProduct = cart.products.find((item: any) => item.product.id === productId);

        let product = null;
        if (!existingProduct) {
            product = await keystoneContext.query.Product.findOne({
                where: { id: productId },
                query: 'id price',
            });

            if (!product) {
                return NextResponse.json({ success: false, message: 'Product not found' }, { status: 404 });
            }
        }

        let updatedSum = parseFloat(cart.sum);

        if (existingProduct) {
            const newAmount = existingProduct.amount + quantity;

            await keystoneContext.sudo().query.CartProduct.updateOne({
                where: { id: existingProduct.id },
                data: { amount: newAmount },
            });

            updatedSum += (quantity * parseFloat(existingProduct.product.price));
        } else {
            await keystoneContext.sudo().query.CartProduct.createOne({
                data: {
                    product: { connect: { id: productId } },
                    amount: quantity,
                    price: product?.price,
                    cart: { connect: { id: cartId } },
                },
            });
            updatedSum += (quantity * parseFloat(product?.price));
        }

        await keystoneContext.sudo().query.Cart.updateOne({
            where: { id: cartId },
            data: { sum: updatedSum.toFixed(2) },
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        return NextResponse.json({ success: false, message: 'Internal server error' }, { status: 500 });
    }
}
