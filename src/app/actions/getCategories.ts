import {keystoneContext} from 'context';
import {ALLOWED_CATEGORIES, CLIENT_ID, GIFTERY_API_URL} from '@/constants';
import {generateSig} from "@/utils";
import type {ICategory} from '@/stores/products-store';

interface GifteryCategory {
    id: string;
    title: string;
    products_count: number;
}

async function getGifteryCategories(): Promise<GifteryCategory[]> {
    const CMD = 'getCategories';
    const DATA = '[]';
    const SECRET_KEY = process.env.GIFTERY_SECRET_KEY;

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
        throw new Error('Failed to fetch categories');
    }

    const data = await response.json();
    if (data.status === 'ok' && Array.isArray(data.data)) {
        return data.data.filter((category: GifteryCategory) =>
            ALLOWED_CATEGORIES.includes(Number(category.id))
        );
    }

    throw new Error('No categories found in Giftery API');
}

export async function getCategories() {
    const gifteryCategories = await getGifteryCategories();

    const existingCategories = await keystoneContext.sudo().query.Category.findMany({
        query: 'id name categoryId',
        orderBy: { categoryId: 'asc' },
    }) as ICategory[];

    const existingCategoriesMap = new Map(existingCategories.map(cat => [cat.categoryId, cat]));

    const gifteryCategoryIds = gifteryCategories.map(cat => cat.id);

    const categoriesToCreate: Array<{ name: string, categoryId: string }> = [];
    const categoriesToUpdate: Array<{ where: { id: string }; data: { name: string } }> = [];

    gifteryCategories.forEach((category) => {
        const existingCategory = existingCategoriesMap.get(category.id);

        if (existingCategory) {
            categoriesToUpdate.push({
                where: { id: existingCategory.id },
                data: {
                    name: category.title,
                },
            });
        } else {
            categoriesToCreate.push({
                name: category.title,
                categoryId: category.id,
            });
        }
    });

    const categoriesToDelete = existingCategories.filter(category => !gifteryCategoryIds.includes(category.categoryId));
    if (categoriesToDelete.length > 0) {
        await keystoneContext.sudo().db.Category.deleteMany({
            where: categoriesToDelete.map(cat => ({ id: cat.id })),
        });
    }

    if (categoriesToCreate.length > 0) {
        await keystoneContext.sudo().db.Category.createMany({
            data: categoriesToCreate,
        });
    }

    if (categoriesToUpdate.length > 0) {
        await keystoneContext.sudo().db.Category.updateMany({
            data: categoriesToUpdate,
        });
    }
}
