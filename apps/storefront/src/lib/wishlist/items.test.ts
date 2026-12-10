import { describe, expect, it } from "vitest"

import { WISHLIST_LIMIT, mergeWishlists, parseWishlist, sameWishlist, toggleWishlistItem, type WishlistItem } from "./items"

const item = (id: string, extra: Partial<WishlistItem> = {}): WishlistItem => ({
  id,
  handle: `h-${id}`,
  title: `T ${id}`,
  thumbnail: null,
  subtitle: null,
  variantId: null,
  ...extra,
})

describe("parseWishlist", () => {
  it("returns [] for anything that is not an array", () => {
    expect(parseWishlist(null)).toEqual([])
    expect(parseWishlist("[]")).toEqual([])
    expect(parseWishlist({ id: "a" })).toEqual([])
  })

  it("drops malformed entries and duplicates, and normalises optional fields", () => {
    const parsed = parseWishlist([
      { id: "a", handle: "a", title: "A", thumbnail: "", variantId: 5 },
      { id: "a", handle: "a", title: "A again" },
      { id: "b", handle: "b" },
      "junk",
      null,
    ])
    expect(parsed).toEqual([
      { id: "a", handle: "a", title: "A", thumbnail: null, subtitle: null, variantId: null },
    ])
  })

  it("caps the list at the limit", () => {
    const many = Array.from({ length: WISHLIST_LIMIT + 5 }, (_, i) => item(String(i)))
    expect(parseWishlist(many)).toHaveLength(WISHLIST_LIMIT)
  })
})

describe("toggleWishlistItem", () => {
  it("adds new items to the front and removes saved ones", () => {
    const added = toggleWishlistItem([item("a")], item("b"))
    expect(added.map((i) => i.id)).toEqual(["b", "a"])
    expect(toggleWishlistItem(added, item("a")).map((i) => i.id)).toEqual(["b"])
  })
})

describe("mergeWishlists", () => {
  it("keeps account order, appends device-only items and removes duplicates", () => {
    const merged = mergeWishlists([item("a"), item("b")], [item("b"), item("c")])
    expect(merged.map((i) => i.id)).toEqual(["a", "b", "c"])
  })
})

describe("sameWishlist", () => {
  it("compares ids in order", () => {
    expect(sameWishlist([item("a"), item("b")], [item("a"), item("b")])).toBe(true)
    expect(sameWishlist([item("a"), item("b")], [item("b"), item("a")])).toBe(false)
  })
})
