import { NextResponse } from 'next/server';
import { SUPPLIER_CLIENT_ID, SUPPLIER_API_URL } from "@/constants";
import { keystoneContext } from "../../../../context";
import { generateSig } from "@/utils";

const CMD = 'makeOrder';

export async function POST(request: Request) {
    try {
        const SECRET_KEY = process.env.SUPPLIER_SECRET_KEY;

        if (!SECRET_KEY) {
            return NextResponse.json({ error: 'Secret key is missing' }, { status: 400 });
        }

        const requestBody = await request.json();
        const { product_id, face, email_to } = requestBody;

        const data = {
            product_id,
            face,
            email_to,
            from: 'Digital Products Shop'
        };

        const dataString = JSON.stringify(data);
        const sig = generateSig(CMD, dataString, SECRET_KEY);

        const url = `${SUPPLIER_API_URL}?cmd=${CMD}&id=${SUPPLIER_CLIENT_ID}&in=json&out=json&data=${encodeURIComponent(dataString)}&sig=${sig}`;

        const supplierResponse = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data),
        });

        const result = await supplierResponse.json();

        if (supplierResponse.ok && result.status === 'ok') {
            await keystoneContext.sudo().db.Order.createOne({
                data: {
                    productId: String(product_id),
                    email: email_to,
                    price: String(face),
                    status: 'success',
                },
            });

            return NextResponse.json(result);
        } else {
            await keystoneContext.sudo().db.Order.createOne({
                data: {
                    productId: String(product_id),
                    email: email_to,
                    price: String(face),
                    status: 'failed',
                },
            });

            return NextResponse.json({ error: 'Failed to make order' }, { status: 500 });
        }
    } catch (error) {
        console.error('Error making order:', error);
        const requestBody = await request.json();
        await keystoneContext.sudo().db.Order.createOne({
            data: {
                productId: String(requestBody.product_id),
                email: requestBody.email_to,
                price: String(requestBody.face),
                status: 'failed',
            },
        });

        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
