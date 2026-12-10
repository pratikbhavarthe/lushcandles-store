"use server"

import { retrieveCustomer, updateCustomer } from "@lib/data/customer"
import { parseWishlist, type WishlistItem } from "@lib/wishlist/items"

const METADATA_KEY = "wishlist"

/**
 * The signed-in customer's saved items, or null for a guest. Kept in the
 * customer's metadata, so it follows them across devices without a custom
 * backend module.
 */
export async function getAccountWishlist(): Promise<WishlistItem[] | null> {
  const customer = await retrieveCustomer().catch(() => null)
  if (!customer) return null
  return parseWishlist(customer.metadata?.[METADATA_KEY])
}

/** Saves the list to the signed-in customer. Returns false for a guest or on failure. */
export async function saveAccountWishlist(items: WishlistItem[]): Promise<boolean> {
  const customer = await retrieveCustomer().catch(() => null)
  if (!customer) return false
  try {
    await updateCustomer({
      metadata: { ...(customer.metadata ?? {}), [METADATA_KEY]: parseWishlist(items) },
    })
    return true
  } catch {
    return false
  }
}
