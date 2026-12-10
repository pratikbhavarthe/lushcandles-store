/**
 * A saved product. Only what the drawer needs to show and link to it, so the
 * list fits in localStorage and in customer metadata. Prices are left out on
 * purpose: they change, and the product page always shows the current one.
 */
export type WishlistItem = {
  id: string
  handle: string
  title: string
  thumbnail: string | null
  subtitle: string | null
  /** Set for single-variant products, so the drawer can add to the bag. */
  variantId: string | null
}

/** Upper bound so the list stays small in storage and customer metadata. */
export const WISHLIST_LIMIT = 100

const str = (value: unknown) => (typeof value === "string" && value.trim() ? value : null)

/** Reads untrusted storage or metadata into valid items, dropping anything malformed. */
export function parseWishlist(value: unknown): WishlistItem[] {
  if (!Array.isArray(value)) return []
  const seen = new Set<string>()
  const items: WishlistItem[] = []
  for (const raw of value) {
    if (!raw || typeof raw !== "object") continue
    const r = raw as Record<string, unknown>
    const id = str(r.id)
    const handle = str(r.handle)
    const title = str(r.title)
    if (!id || !handle || !title || seen.has(id)) continue
    seen.add(id)
    items.push({
      id,
      handle,
      title,
      thumbnail: str(r.thumbnail),
      subtitle: str(r.subtitle),
      variantId: str(r.variantId),
    })
    if (items.length === WISHLIST_LIMIT) break
  }
  return items
}

/** Adds the item to the front, or removes it if it is already saved. */
export function toggleWishlistItem(items: WishlistItem[], item: WishlistItem): WishlistItem[] {
  return items.some((i) => i.id === item.id)
    ? items.filter((i) => i.id !== item.id)
    : [item, ...items].slice(0, WISHLIST_LIMIT)
}

/**
 * Combines the account's list with one saved on this device before signing
 * in. Account items keep their order; device-only items follow.
 */
export function mergeWishlists(account: WishlistItem[], device: WishlistItem[]): WishlistItem[] {
  return parseWishlist([...account, ...device])
}

export const sameWishlist = (a: WishlistItem[], b: WishlistItem[]) =>
  a.length === b.length && a.every((item, i) => item.id === b[i].id)
