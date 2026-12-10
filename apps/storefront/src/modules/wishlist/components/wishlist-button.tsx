"use client"

import { clx } from "@modules/common/components/ui"
import { useWishlist } from "@modules/wishlist/context"
import HeartIcon from "./heart-icon"

/** Navbar trigger: "Wishlist (n)" from 1440px up, a heart with a count below that. */
export default function WishlistButton({ className }: { className?: string }) {
  const { items, open, isOpen } = useWishlist()
  const count = items.length

  return (
    <button
      type="button"
      onClick={open}
      aria-haspopup="dialog"
      aria-expanded={isOpen}
      aria-label={`Wishlist, ${count} ${count === 1 ? "item" : "items"}`}
      className={clx("flex items-center gap-x-1.5 whitespace-nowrap", className)}
      data-testid="nav-wishlist-button"
    >
      <HeartIcon filled={count > 0} className="h-4 w-4" />
      <span className="hidden large:inline">Wishlist ({count})</span>
      <span className="tabular-nums large:hidden">{count}</span>
    </button>
  )
}
