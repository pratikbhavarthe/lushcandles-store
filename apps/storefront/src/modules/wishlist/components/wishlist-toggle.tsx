"use client"

import { clx } from "@modules/common/components/ui"
import type { WishlistItem } from "@lib/wishlist/items"
import { useWishlist } from "@modules/wishlist/context"
import HeartIcon from "./heart-icon"

type WishlistToggleProps = {
  item: WishlistItem
  className?: string
  /** "icon" for product cards, "button" for the product page. */
  variant?: "icon" | "button"
}

/** Saves or unsaves a product. The pressed state is announced to screen readers. */
export default function WishlistToggle({ item, className, variant = "icon" }: WishlistToggleProps) {
  const { has, toggle } = useWishlist()
  const saved = has(item.id)

  if (variant === "button") {
    return (
      <button
        type="button"
        onClick={() => toggle(item)}
        aria-pressed={saved}
        className={clx(
          "flex h-11 w-full items-center justify-center gap-x-2 rounded-full border border-lush-ink/30 text-sm text-lush-ink transition-colors hover:border-lush-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lush-ink",
          className
        )}
        data-testid="wishlist-toggle"
      >
        <HeartIcon filled={saved} className="h-4 w-4" />
        {saved ? "Saved to wishlist" : "Save to wishlist"}
      </button>
    )
  }

  return (
    <button
      type="button"
      onClick={() => toggle(item)}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${item.title} from wishlist` : `Save ${item.title} to wishlist`}
      className={clx(
        "flex h-9 w-9 items-center justify-center rounded-full bg-white/85 text-lush-ink backdrop-blur-sm transition-colors hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-lush-ink",
        className
      )}
      data-testid="wishlist-toggle"
    >
      <HeartIcon filled={saved} className="h-[18px] w-[18px]" />
    </button>
  )
}
