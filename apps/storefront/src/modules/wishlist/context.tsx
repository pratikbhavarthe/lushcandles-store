"use client"

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react"

import { getAccountWishlist, saveAccountWishlist } from "@lib/data/wishlist"
import {
  mergeWishlists,
  parseWishlist,
  sameWishlist,
  toggleWishlistItem,
  type WishlistItem,
} from "@lib/wishlist/items"
import WishlistDrawer from "./components/wishlist-drawer"

const STORAGE_KEY = "lush:wishlist"

type WishlistContextValue = {
  items: WishlistItem[]
  has: (id: string) => boolean
  toggle: (item: WishlistItem) => void
  remove: (id: string) => void
  /** True once the server confirmed a signed-in customer the list syncs to. */
  signedIn: boolean
  isOpen: boolean
  open: () => void
  close: () => void
}

const WishlistContext = createContext<WishlistContextValue | null>(null)

const readDevice = (): WishlistItem[] => {
  try {
    return parseWishlist(JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "[]"))
  } catch {
    return []
  }
}

const writeDevice = (items: WishlistItem[]) => {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  } catch {
    // Private mode or storage full: the list still works for this visit.
  }
}

/**
 * Holds the wishlist for the whole storefront. Guests keep it in this
 * browser; for a signed-in customer it is merged with their account copy on
 * load and every change is saved back to the account.
 */
export function WishlistProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<WishlistItem[]>([])
  const [signedIn, setSignedIn] = useState(false)
  const [isOpen, setIsOpen] = useState(false)
  const signedInRef = useRef(false)
  // Mirrors `items` so commits can compute the next list and persist it
  // outside the state updater (which React may run twice in development).
  const itemsRef = useRef<WishlistItem[]>([])
  const show = useCallback((next: WishlistItem[]) => {
    itemsRef.current = next
    setItems(next)
  }, [])

  useEffect(() => {
    let cancelled = false

    // Show this device's list first, then fold in the account's copy once
    // the server says who is signed in.
    const load = async () => {
      await Promise.resolve()
      if (cancelled) return
      const device = readDevice()
      show(device)
      const account = await getAccountWishlist().catch(() => null)
      if (cancelled || account === null) return
      const merged = mergeWishlists(account, device)
      signedInRef.current = true
      setSignedIn(true)
      show(merged)
      writeDevice(merged)
      if (!sameWishlist(merged, account)) void saveAccountWishlist(merged)
    }
    void load()

    // Keep other tabs in step.
    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) show(readDevice())
    }
    window.addEventListener("storage", onStorage)
    return () => {
      cancelled = true
      window.removeEventListener("storage", onStorage)
    }
  }, [show])

  const commit = useCallback(
    (update: (current: WishlistItem[]) => WishlistItem[]) => {
      const next = update(itemsRef.current)
      show(next)
      writeDevice(next)
      if (signedInRef.current) void saveAccountWishlist(next)
    },
    [show]
  )

  const value = useMemo<WishlistContextValue>(
    () => ({
      items,
      has: (id) => items.some((item) => item.id === id),
      toggle: (item) => commit((current) => toggleWishlistItem(current, item)),
      remove: (id) => commit((current) => current.filter((item) => item.id !== id)),
      signedIn,
      isOpen,
      open: () => setIsOpen(true),
      close: () => setIsOpen(false),
    }),
    [items, signedIn, isOpen, commit]
  )

  return (
    <WishlistContext.Provider value={value}>
      {children}
      <WishlistDrawer />
    </WishlistContext.Provider>
  )
}

export function useWishlist() {
  const context = useContext(WishlistContext)
  if (!context) throw new Error("useWishlist must be used inside WishlistProvider")
  return context
}
