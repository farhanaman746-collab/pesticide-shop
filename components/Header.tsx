"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";
import { SHOP_HOURS, SHOP_PHONE } from "@/data/products";

interface AuthUserLike {
  id: string;
  name: string;
  email: string;
  role: "customer" | "admin";
}

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/products", label: "Products" },
  { href: "/categories", label: "Categories" },
  { href: "/#about", label: "About" },
  { href: "/#contact", label: "Contact" },
];

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  if (href.startsWith("/#")) return false;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function Header() {
  const { items } = useCart();
  const pathname = usePathname() ?? "/";
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState<AuthUserLike | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);
  const count = items.reduce((sum, i) => sum + i.quantity, 0);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/auth/me");
        const data = res.ok ? await res.json().catch(() => null) : null;
        if (!cancelled) setUser(data?.user ?? null);
      } catch {
        if (!cancelled) setUser(null);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // redirect anyway so the UI does not get stuck
    }
    setUser(null);
    setOpen(false);
    setLoggingOut(false);
    router.push("/");
    router.refresh();
  }

  const accountHref = user?.role === "admin" ? "/admin" : "/account";
  const accountLabel = user?.role === "admin" ? "Admin Panel" : "My Account";

  return (
    <>
      <div className="bg-forest-900 text-[0.85rem] text-[#cfe3d4]">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-2 sm:px-6">
          <span>📍 Your shop address here</span>
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>📞 {SHOP_PHONE} | {SHOP_HOURS}</span>
            {user?.role === "admin" && (
              <Link href="/admin" className="hidden font-medium text-brand-lime hover:underline sm:inline">
                Admin Panel
              </Link>
            )}
          </span>
        </div>
      </div>

      <header className="sticky top-0 z-50 border-b border-[#e3decb] bg-cream/90 backdrop-blur-md">
        <div className="relative mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5" onClick={() => setOpen(false)} aria-label="Kisan Agro — home">
            <span className="grid h-[42px] w-[42px] shrink-0 place-items-center rounded-xl bg-gradient-to-br from-forest-700 to-forest-500 shadow-[0_4px_12px_rgba(37,104,56,0.35)]">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 22V9" />
                <path d="M12 9C12 5 9 3 5 3c0 4 2 6 7 6z" />
                <path d="M12 13c0-3 2.5-5 7-5 0 4-2.5 6-7 5z" />
              </svg>
            </span>
            <span className="font-display text-[1.45rem] font-bold leading-none tracking-wide text-forest-800">
              Kisan Agro
              <small className="mt-0.5 block font-sans text-[0.62rem] font-medium uppercase tracking-[2px] text-stone-500">
                Herbicide Shop
              </small>
            </span>
          </Link>

          <nav aria-label="Main">
            <ul
              className={`${
                open ? "flex" : "hidden"
              } absolute left-0 right-0 top-full flex-col gap-1 border-b border-[#e3decb] bg-cream px-4 py-3 font-medium text-[0.95rem] shadow-lg lg:static lg:flex lg:flex-row lg:items-center lg:gap-7 lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none`}
            >
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={() => setOpen(false)}
                    aria-current={isActive(pathname, link.href) ? "page" : undefined}
                    className={`block rounded-lg px-3 py-2 transition hover:text-forest-500 lg:px-0 lg:py-0 ${
                      isActive(pathname, link.href) ? "font-semibold text-forest-700" : "text-stone-700"
                    }`}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
              <li className="lg:hidden">
                {user ? (
                  <>
                    <Link
                      href={accountHref}
                      onClick={() => setOpen(false)}
                      className="block rounded-lg px-3 py-2 text-stone-700 transition hover:text-forest-500"
                    >
                      {accountLabel}
                    </Link>
                    <button
                      type="button"
                      onClick={() => void handleLogout()}
                      disabled={loggingOut}
                      className="block w-full rounded-lg px-3 py-2 text-left text-stone-700 transition hover:text-red-600 disabled:opacity-60"
                    >
                      {loggingOut ? "Logging out..." : "Logout"}
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      href="/login"
                      onClick={() => setOpen(false)}
                      className="block rounded-lg px-3 py-2 text-stone-700 transition hover:text-forest-500"
                    >
                      Log In
                    </Link>
                    <Link
                      href="/signup"
                      onClick={() => setOpen(false)}
                      className="block rounded-lg px-3 py-2 text-stone-700 transition hover:text-forest-500"
                    >
                      Sign Up
                    </Link>
                  </>
                )}
              </li>
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/cart"
              className="relative grid h-11 w-11 place-items-center rounded-full border border-[#d9d3bb] bg-white text-lg transition hover:border-forest-500"
              aria-label={count > 0 ? `Cart, ${count} item${count > 1 ? "s" : ""}` : "Cart"}
            >
              🛒
              {count > 0 && (
                <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-forest-700 px-1 text-[0.68rem] font-bold text-white">
                  {count}
                </span>
              )}
            </Link>
            {user ? (
              <span className="hidden items-center gap-2 sm:flex">
                <Link
                  href={accountHref}
                  className="inline-flex items-center gap-1.5 rounded-full bg-forest-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-forest-800"
                >
                  👤 {accountLabel}
                </Link>
                <button
                  type="button"
                  onClick={() => void handleLogout()}
                  disabled={loggingOut}
                  className="inline-flex items-center rounded-full border-[1.5px] border-[#d9d3bb] bg-white px-4 py-2.5 text-sm font-semibold text-stone-700 transition hover:border-red-300 hover:text-red-600 disabled:opacity-60"
                >
                  {loggingOut ? "..." : "Logout"}
                </button>
              </span>
            ) : (
              <span className="hidden items-center gap-2 sm:flex">
                <Link
                  href="/login"
                  className="inline-flex items-center rounded-full px-3 py-2.5 text-sm font-semibold text-forest-800 transition hover:text-forest-500"
                >
                  Log In
                </Link>
                <Link
                  href="/signup"
                  className="inline-flex items-center rounded-full bg-forest-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-forest-800"
                >
                  Sign Up
                </Link>
              </span>
            )}
            <button
              type="button"
              className="grid h-11 w-11 place-items-center rounded-full border border-[#d9d3bb] bg-white text-xl text-forest-800 lg:hidden"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-label="Toggle menu"
            >
              {open ? "✕" : "☰"}
            </button>
          </div>
        </div>
      </header>
    </>
  );
}
