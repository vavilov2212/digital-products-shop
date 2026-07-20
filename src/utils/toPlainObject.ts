// Keystone/Prisma query results carry prototypes and lazy fields that React
// refuses to serialize across the server/client boundary ("Only plain objects
// can be passed to Client Components"). JSON round-trip strips them.
// Note: drops undefined fields and stringifies Dates.
export function toPlainObject<T>(value: T): T {
  return JSON.parse(JSON.stringify(value));
}
