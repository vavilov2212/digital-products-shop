import { NextResponse } from 'next/server';
import {keystoneContext} from "context";

export async function GET(request: Request) {
    try {
      const newCart = await keystoneContext.sudo().query.Cart.createOne({
          data: {
              products: { create: [] },
              sum: '0.00',
          },
          query: `id`,
      });

      return NextResponse.json({ success: true, data: { cartId: newCart.id }});
    } catch (error) {
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
