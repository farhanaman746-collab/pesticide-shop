"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CATEGORIES, SHOP_ADDRESS, SHOP_EMAIL, SHOP_HOURS, SHOP_PHONE, waLink } from "@/data/products";

function WhatsAppIcon({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="#fff" aria-hidden="true">
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21c5.46 0 9.9-4.45 9.9-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2m0 18.03a8.1 8.1 0 0 1-4.13-1.13l-.3-.18-3.12.82.83-3.04-.19-.3a8.1 8.1 0 0 1-1.24-4.29c0-4.47 3.64-8.11 8.16-8.11 2.16 0 4.2.84 5.73 2.37a8.05 8.05 0 0 1 2.37 5.74c0 4.48-3.64 8.12-8.11 8.12m4.45-6.08c-.24-.12-1.44-.71-1.66-.79-.22-.08-.39-.12-.55.12-.16.25-.63.79-.77.96-.14.16-.29.18-.53.06-.25-.12-1.03-.38-1.96-1.21-.72-.65-1.21-1.44-1.35-1.69-.14-.24-.01-.38.11-.5.11-.11.25-.29.37-.43.12-.15.16-.24.25-.41.08-.16.04-.31-.02-.43-.06-.12-.55-1.32-.75-1.8-.2-.48-.4-.42-.55-.43h-.47c-.16 0-.43.06-.65.29-.22.24-.86.85-.86 2.07 0 1.22.89 2.4 1.01 2.56.12.16 1.75 2.68 4.25 3.76.59.26 1.05.41 1.41.52.6.19 1.13.16 1.56.1.48-.07 1.44-.59 1.64-1.16.2-.57.2-1.05.14-1.16-.06-.1-.22-.16-.46-.28" />
    </svg>
  );
}

export default function Footer() {
  const pathname = usePathname() ?? "";
  const year = useSyncExternalStore(
    () => () => {},
    () => new Date().getFullYear(),
    () => 2026
  );
  if (pathname.startsWith("/dashboard")) return null;
  const mainCategories = CATEGORIES.slice(0, 4);

  return (
    <>
      <footer id="contact" className="mt-8 bg-forest-900 px-4 pb-6 pt-12 text-[#bcd3c3] sm:px-6">
        <div className="mx-auto grid w-full max-w-6xl gap-8 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <h4 className="mb-3 font-display text-lg text-white">Kisan Agro</h4>
            <p className="text-[0.92rem]">Protecting crops, supporting farmers. Your trusted herbicide shop.</p>
            <p className="mt-3 text-[0.85rem] text-[#8fb29a]">🕗 {SHOP_HOURS}</p>
          </div>

          <div>
            <h4 className="mb-3 font-display text-lg text-white">Contact</h4>
            <ul className="space-y-2 text-[0.92rem]">
              <li>
                <a href={`tel:${SHOP_PHONE.replace(/[^0-9+]/g, "")}`} className="transition hover:text-white">
                  📞 {SHOP_PHONE}
                </a>
              </li>
              <li>
                <a href={`mailto:${SHOP_EMAIL}`} className="transition hover:text-white">
                  ✉️ {SHOP_EMAIL}
                </a>
              </li>
              <li>📍 {SHOP_ADDRESS}</li>
            </ul>
          </div>

          <div>
            <h4 className="mb-3 font-display text-lg text-white">Links</h4>
            <ul className="space-y-2 text-[0.92rem]">
              <li><Link href="/" className="transition hover:text-white">Home</Link></li>
              <li><Link href="/products" className="transition hover:text-white">Products</Link></li>
              <li><Link href="/categories" className="transition hover:text-white">Categories</Link></li>
              <li><Link href="/#about" className="transition hover:text-white">About</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-3 font-display text-lg text-white">Categories</h4>
            <ul className="space-y-2 text-[0.92rem]">
              {mainCategories.map((c) => (
                <li key={c.slug}>
                  <Link href={`/products?category=${c.slug}`} className="transition hover:text-white">
                    {c.emoji} {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mx-auto mt-8 w-full max-w-6xl border-t border-white/10 pt-4 text-center text-[0.82rem]">
          © {year} Kisan Agro. All rights reserved.
        </div>
      </footer>

      <a
        className="fixed bottom-5 right-5 z-[60] grid h-[58px] w-[58px] place-items-center rounded-full bg-[#25d366] shadow-[0_8px_20px_rgba(0,0,0,0.25)] transition hover:scale-110"
        href={waLink()}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
      >
        <WhatsAppIcon />
      </a>
    </>
  );
}
