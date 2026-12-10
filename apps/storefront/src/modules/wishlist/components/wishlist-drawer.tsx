"use client"

import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from "@headlessui/react"
import { XMark } from "@medusajs/icons"
import Image from "next/image"
import { useParams } from "next/navigation"
import { useState, useTransition } from "react"

import { addToCart } from "@lib/data/cart"
import type { WishlistItem } from "@lib/wishlist/items"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import PlaceholderImage from "@modules/common/icons/placeholder-image"
import { useWishlist } from "@modules/wishlist/context"

const LINK = "text-lush-clay underline underline-offset-2 hover:text-lush-ink"

function Row({ item, onNavigate }: { item: WishlistItem; onNavigate: () => void }) {
  const { remove } = useWishlist()
  const { countryCode } = useParams<{ countryCode: string }>()
  const [pending, startTransition] = useTransition()
  const [status, setStatus] = useState<"idle" | "added" | "error">("idle")
  const href = `/products/${item.handle}`

  const add = (variantId: string) =>
    startTransition(async () => {
      try {
        await addToCart({ variantId, quantity: 1, countryCode })
        setStatus("added")
      } catch {
        setStatus("error")
      }
    })

  return (
    <li className="flex gap-x-4 py-5" data-testid="wishlist-item">
      <LocalizedClientLink href={href} onClick={onNavigate} tabIndex={-1} aria-hidden className="shrink-0">
        <div className="relative h-28 w-[84px] overflow-hidden bg-lush-cotton/35">
          {item.thumbnail ? (
            <Image src={item.thumbnail} alt="" fill sizes="84px" className="object-cover" />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center text-lush-umber">
              <PlaceholderImage size={20} />
            </div>
          )}
        </div>
      </LocalizedClientLink>

      <div className="flex min-w-0 flex-1 flex-col">
        <LocalizedClientLink href={href} onClick={onNavigate} className="text-sm text-lush-ink hover:underline">
          {item.title}
        </LocalizedClientLink>
        {item.subtitle && <p className="mt-0.5 text-sm text-lush-umber">{item.subtitle}</p>}

        <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 pt-3 text-sm">
          {item.variantId ? (
            <button
              type="button"
              onClick={() => add(item.variantId!)}
              disabled={pending}
              className="flex h-9 items-center rounded-full bg-lush-ink px-4 text-white transition-colors hover:bg-lush-clay disabled:cursor-wait disabled:opacity-80"
            >
              {pending ? "Adding…" : status === "added" ? "Added to bag" : status === "error" ? "Couldn't add" : "Add to bag"}
            </button>
          ) : (
            <LocalizedClientLink
              href={href}
              onClick={onNavigate}
              className="flex h-9 items-center rounded-full border border-lush-ink px-4 text-lush-ink transition-colors hover:bg-lush-ink hover:text-white"
            >
              Choose options
            </LocalizedClientLink>
          )}
          <button
            type="button"
            onClick={() => remove(item.id)}
            className="text-lush-umber underline underline-offset-2 hover:text-lush-ink"
            aria-label={`Remove ${item.title} from wishlist`}
          >
            Remove
          </button>
        </div>
        <span className="sr-only" aria-live="polite">
          {status === "added" ? `${item.title} added to bag` : status === "error" ? "Couldn't add to bag" : ""}
        </span>
      </div>
    </li>
  )
}

/**
 * Right-hand wishlist drawer: the saved list, or an empty state, with a note
 * on where the list is kept and a Continue shopping button.
 */
export default function WishlistDrawer() {
  const { items, isOpen, close, signedIn } = useWishlist()

  return (
    <Dialog open={isOpen} onClose={close} className="relative z-[70]">
      <DialogBackdrop
        transition
        className="fixed inset-0 bg-lush-ink/30 backdrop-blur-[2px] transition-opacity duration-300 ease-out data-[closed]:opacity-0 motion-reduce:transition-none"
      />
      <DialogPanel
        transition
        className="fixed inset-y-0 right-0 flex w-full max-w-md flex-col bg-white shadow-2xl transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] data-[closed]:translate-x-full motion-reduce:transition-none"
        data-testid="wishlist-drawer"
      >
        <div className="border-b border-lush-sand px-6 pb-4 pt-5">
          <div className="flex items-center justify-between">
            <DialogTitle className="text-xl text-lush-ink">My Wishlist</DialogTitle>
            <button
              type="button"
              onClick={close}
              aria-label="Close wishlist"
              className="-mr-2 flex h-10 w-10 items-center justify-center rounded-full text-lush-ink hover:bg-lush-cotton/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-lush-ink"
            >
              <XMark />
            </button>
          </div>
          <p className="mt-1 text-sm text-lush-umber">
            {signedIn ? (
              "Saved to your account, on every device you sign in on."
            ) : (
              <>
                Saved on this device only.{" "}
                <LocalizedClientLink href="/account" onClick={close} className={LINK}>
                  Log in
                </LocalizedClientLink>{" "}
                or{" "}
                <LocalizedClientLink href="/account" onClick={close} className={LINK}>
                  create an account
                </LocalizedClientLink>{" "}
                to keep it.
              </>
            )}
          </p>
        </div>

        {items.length ? (
          <ul className="flex-1 divide-y divide-lush-sand overflow-y-auto px-6">
            {items.map((item) => (
              <Row key={item.id} item={item} onNavigate={close} />
            ))}
          </ul>
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
            <p className="text-lush-ink">Your wishlist is empty.</p>
            <p className="mt-1 text-sm text-lush-umber">
              Tap the heart on any candle to save it for later.
            </p>
          </div>
        )}

        <div className="border-t border-lush-sand p-6">
          <LocalizedClientLink
            href="/store"
            onClick={close}
            className="flex h-12 w-full items-center justify-center rounded-full bg-lush-ink text-sm uppercase tracking-[0.12em] text-white transition-colors hover:bg-lush-clay"
          >
            Continue shopping
          </LocalizedClientLink>
        </div>
      </DialogPanel>
    </Dialog>
  )
}
