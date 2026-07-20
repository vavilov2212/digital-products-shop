export function createSafeMarkup(description: string) {
    if (!description) return { __html: '' };
    return { __html: description };
}