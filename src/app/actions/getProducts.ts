import { keystoneContext } from 'context';
import {
    ALLOWED_CATEGORIES, CATEGORY_ID_SERVICES, CATEGORY_ID_SOFTWARE,
    CLIENT_ID,
    EXCLUDE_IDS_FROM_CATEGORY_153,
    GIFTERY_API_URL,
    MOVE_IDS_TO_CATEGORY_82
} from "@/constants";
import { getCategories } from "@/app/actions";
import { ICategory, IProduct } from "@/stores/products-store";
import { generateSig } from "@/utils";

const CMD = 'getProducts';
const SECRET_KEY = process.env.GIFTERY_SECRET_KEY;
const DATA = '[]';

function filterProducts(products: any[]) {
    return products.filter((product) => {
        return (
            product.number_of_uses > 0 &&
            product.categories.some((category: number) => ALLOWED_CATEGORIES.includes(category)) &&
            Array.isArray(product.faces) && product.faces.length > 0
        );
    });
}

function getFirstNonZeroFace(faces: number[]): string {
    return String(faces.find(face => face > 0) || 0);
}

async function getOrCreateCurrency(currencyCode: string, currencyName: string) {
    const existingCurrency = await keystoneContext.sudo().query.Currency.findMany({
        where: { code: { equals: currencyCode } },
        query: 'id name code',
    });

    if (existingCurrency.length > 0) {
        return existingCurrency[0];
    }

    return await keystoneContext.sudo().db.Currency.createOne({
        data: {
            name: currencyName,
            code: currencyCode,
        },
    });
}


async function getGifteryProducts() {

    if (!SECRET_KEY) {
        throw new Error('GIFTERY_SECRET_KEY is not defined');
    }

    const sig = generateSig(CMD, DATA, SECRET_KEY);
    const url = `${GIFTERY_API_URL}?cmd=${CMD}&id=${CLIENT_ID}&in=json&out=json&data=%5B%5D&sig=${sig}`;

    const response = await fetch(url, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
        },
        cache: 'no-store',
    });

    if (!response.ok) {
        throw new Error('Failed to fetch products');
    }

    const data = await response.json();
    if (data.status === 'ok' && Array.isArray(data.data)) {
        return filterProducts(data.data);
    }

    throw new Error('No products found in Giftery API');
}

export async function syncProductsWithGiftery() {

    await getCategories();

    const ksCategories = await keystoneContext.query.Category.findMany({
        query: 'id name categoryId',
        orderBy: { categoryId: 'asc' },
    }) as ICategory[];

    const ksCategoriesMap = new Map(ksCategories.map((cat) => [cat.categoryId, cat]));

    const gifteryProducts = await getGifteryProducts();

    const rubCurrency = await getOrCreateCurrency('RUB', 'Ruble');

    const gifteryProductMap = new Map(gifteryProducts.map((product) => [product.id, product]));

    const keystoneProducts = await keystoneContext.sudo().query.Product.findMany({
        orderBy: { productId: 'asc' },
        query: `
      id
      productId
      label
      description
      price
      imageUrl
      currency {
        id
        code
        name
      }
    `,
    }) as IProduct[];

    const productsToCreate = [];
    const productsToUpdate: Array<{ where: { id: string }; data: Record<string, any> }> = [];
    const productsToDelete: string[] = [];

    const excludeFromCategory153 = new Set(EXCLUDE_IDS_FROM_CATEGORY_153);
    const moveToCategory82 = new Set(MOVE_IDS_TO_CATEGORY_82);

    const category82Id = ksCategoriesMap.get(CATEGORY_ID_SERVICES)?.id;

    keystoneProducts.forEach((product) => {
        const gifteryProduct = gifteryProductMap.get(product.productId);

        if (!gifteryProduct) {
            productsToDelete.push(product.id);
        } else {
            let filteredCategories = gifteryProduct.categories
                .filter((cat: number) => ALLOWED_CATEGORIES.includes(cat))
                .map((cat: number) => ({ id: ksCategoriesMap.get(String(cat))?.id }))
                .filter((category: ICategory) => category.id);

            if (excludeFromCategory153.has(gifteryProduct.id)) {
                filteredCategories = filteredCategories.filter(
                    (category: ICategory) => category.id !== ksCategoriesMap.get(CATEGORY_ID_SOFTWARE)?.id
                );
            }

            if (moveToCategory82.has(gifteryProduct.id) && category82Id) {
                filteredCategories.push({ id: category82Id });
            }


            productsToUpdate.push({
                where: { id: product.id },
                data: {
                    label: gifteryProduct.title,
                    description: gifteryProduct.brief,
                    price: getFirstNonZeroFace(gifteryProduct.faces),
                    imageUrl: gifteryProduct.main_image.medium,
                    currency: { connect: { id: rubCurrency.id } },
                    category: {
                        set: filteredCategories.map((category: ICategory) => ({ id: category.id }))
                    },
                },
            });

            gifteryProductMap.delete(product.productId);
        }
    });


    productsToCreate.push(...(await Promise.all(Array.from(gifteryProductMap.values()).map(async (product) => {
        const filteredCategories = product.categories
            .filter((cat: number) => {
                if (cat === 153 && excludeFromCategory153.has(product.id)) {
                    return false;
                }
                return ALLOWED_CATEGORIES.includes(cat);
            })
            .map((cat: number) => ({ id: ksCategoriesMap.get(String(cat))?.id }))
            .filter((category: ICategory) => category.id);

        if (moveToCategory82.has(product.id) && category82Id) {
            filteredCategories.push({ id: category82Id });
        }

        return {
            label: product.title,
            description: product.brief,
            price: getFirstNonZeroFace(product.faces),
            imageUrl: product.main_image.medium,
            productId: product.id,
            currency: { connect: { id: rubCurrency.id } },
            category: {
                connect: filteredCategories.map((category: ICategory) => ({ id: category.id }))
            },
        };
    }))));

    if (productsToCreate.length > 0) {
        await keystoneContext.sudo().db.Product.createMany({
            data: productsToCreate,
        });
    }

    if (productsToUpdate.length > 0) {
        await keystoneContext.sudo().db.Product.updateMany({
            data: productsToUpdate,
        });
    }

    if (productsToDelete.length > 0) {
        await keystoneContext.sudo().db.Product.deleteMany({
            where: productsToDelete.map((id) => ({ id })),
        });
    }
}

// Pure DB read: the Giftery sync is NOT called here — pages are statically
// cached (ISR), so external APIs must stay off the render path (Guardrail 4,
// tech-debt #9). Sync runs on demand via POST /api/sync-giftery.
export async function getProducts() {
    return await keystoneContext.sudo().query.Product.findMany({
        orderBy: { productId: 'asc' },
        query: `
      id
      productId
      label
      description
      price
      imageUrl
      currency {
        id
        code
        name
      }
    `,
    }) as IProduct[];
}
