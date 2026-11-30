"use client"

import { usePathname } from "next/navigation"
import { Navbar } from "./Navbar"
import { Footer } from "./Footer"
import LoadingScreen from "@/components/animations/LoadingScreen"
import { CartDrawer } from "@/components/commerce/CartDrawer"
import { QuoteDock } from "@/components/funnel/QuoteDock"

// Pages with their own form don't get the dock.
const NO_DOCK_ROUTES = ["/contact", "/checkout"]

export function ConditionalShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const isAdmin = pathname?.startsWith("/admin") ?? false
  const showDock = !NO_DOCK_ROUTES.some((route) => pathname?.startsWith(route))

  if (isAdmin) {
    // Admin panel handles its own layout and chrome.
    return <>{children}</>
  }

  return (
    <>
      <LoadingScreen />
      <Navbar />
      <main className="flex-1 pt-20 lg:pt-24">{children}</main>
      <Footer />
      {showDock && (
        <>
          {/* Room at the bottom so the dock never covers the footer's last line */}
          <div className="h-32 lg:h-24 bg-[#ebe4d6]" aria-hidden="true" />
          <QuoteDock />
        </>
      )}
      <CartDrawer />
    </>
  )
}
