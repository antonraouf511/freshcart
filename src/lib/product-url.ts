/**
 * Centralized product URL helpers.
 * Format: /products/{slug}-{id} where id is the 24-char MongoDB ObjectId.
 */

const OBJECT_ID_REGEX = /^[a-fA-F0-9]{24}$/;

export interface ProductUrlParts {
  slug: string;
  id: string;
}

/**
 * Build a product URL from slug and ObjectId.
 * Both are required for unique routing.
 */
export function buildProductUrl(slug: string, id: string): string {
  if (!slug || !id) {
    throw new Error("buildProductUrl requires both slug and id");
  }
  if (!OBJECT_ID_REGEX.test(id)) {
    throw new Error(`Invalid ObjectId: ${id}`);
  }
  return `/products/${slug}-${id}`;
}

/**
 * Parse a product URL into slug and ObjectId.
 * Returns null if the URL doesn't match the expected format.
 */
export function parseProductUrl(pathname: string): ProductUrlParts | null {
  // Expected: /products/{slug}-{id}
  const match = pathname.match(/^\/products\/([^/]+)-([a-fA-F0-9]{24})$/);
  if (!match) return null;
  const [, slug, id] = match;
  return { slug, id };
}

/**
 * Extract ObjectId from a product URL pathname.
 * Returns the ObjectId or null if invalid.
 */
export function extractProductId(pathname: string): string | null {
  const parsed = parseProductUrl(pathname);
  return parsed?.id ?? null;
}

/**
 * Extract slug from a product URL pathname.
 * Returns the slug or null if invalid.
 */
export function extractProductSlug(pathname: string): string | null {
  const parsed = parseProductUrl(pathname);
  return parsed?.slug ?? null;
}

/**
 * Validate that a string is a valid 24-char hex ObjectId.
 */
export function isValidObjectId(id: string): boolean {
  return OBJECT_ID_REGEX.test(id);
}

/**
 * Convert legacy product card data to include full URL parts.
 */
export function toProductUrlParts(product: {
  _id: string;
  slug?: string;
}): ProductUrlParts {
  return {
    slug: product.slug ?? product._id,
    id: product._id,
  };
}