import {keystoneContext} from 'context';
import {ALLOWED_CATEGORIES, SUPPLIER_CLIENT_ID, SUPPLIER_API_URL} from '@/constants';
import {generateSig} from "@/utils";
import type {ICategory} from '@/stores/products-store';

interface SupplierCategory {
    id: string;
    title: string;
    products_count: number;
}

async function getSupplierCategories(): Promise<SupplierCategory[]> {
    const CMD = 'getCategories';
    const DATA = '[]';
    const SECRET_KEY = process.env.SUPPLIER_SECRET_KEY;

    if (!SECRET_KEY) {
        throw new Error('SUPPLIER_SECRET_KEY is not defined');
    }

    const sig = generateSig(CMD, DATA, SECRET_KEY);
    const url = `${SUPPLIER_API_URL}?cmd=${CMD}&id=${SUPPLIER_CLIENT_ID}&in=json&out=json&data=%5B%5D&sig=${sig}`;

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
        return data.data.filter((category: SupplierCategory) =>
            ALLOWED_CATEGORIES.includes(Number(category.id))
        );
    }

    throw new Error('No categories found in supplier API');
}

export async function getCategories() {
    const supplierCategories = await getSupplierCategories();

    const existingCategories = await keystoneContext.sudo().query.Category.findMany({
        query: 'id name categoryId',
        orderBy: { categoryId: 'asc' },
    }) as ICategory[];

    const existingCategoriesMap = new Map(existingCategories.map(cat => [cat.categoryId, cat]));

    const supplierCategoryIds = supplierCategories.map(cat => cat.id);

    const categoriesToCreate: Array<{ name: string, categoryId: string }> = [];
    const categoriesToUpdate: Array<{ where: { id: string }; data: { name: string } }> = [];

    supplierCategories.forEach((category) => {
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

    const categoriesToDelete = existingCategories.filter(category => !supplierCategoryIds.includes(category.categoryId));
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
