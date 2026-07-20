// B2B supplier API connection. The endpoint and client id are intentionally
// env-driven so the partner isn't named anywhere in the sources.
export const SUPPLIER_API_URL = process.env.SUPPLIER_API_URL || '';
export const SUPPLIER_CLIENT_ID = process.env.SUPPLIER_CLIENT_ID || '';
export const ALLOWED_CATEGORIES = [148, 153, 82, 42, 44, 70, 79];
export const EXCLUDE_IDS_FROM_CATEGORY_153 = ['22839', '22603', '22840', '22221', '22182', '24378'];
export const MOVE_IDS_TO_CATEGORY_82 = ['22182', '24378'];
export const CATEGORY_ID_SERVICES = '82';
export const CATEGORY_ID_SOFTWARE = '153';
