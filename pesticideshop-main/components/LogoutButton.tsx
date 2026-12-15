"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface LogoutButtonProps {
  className?: string;
  label?: string;
}

export default function LogoutButton({ className, label = "Logout" }: LogoutButtonProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleLogout() {
    setLoading(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // cookie is cleared server-side on success; redirect regardless
    }
    router.push("/");
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={loading}
      className={
        className ??
        "inline-flex items-center gap-2 rounded-full border-[1.5px] border-stone-300 bg-white px-5 py-2.5 text-sm font-semibold text-stone-700 transition hover:border-red-300 hover:text-red-600 disabled:opacity-60"
      }
    >
      {loading ? "Logging out..." : label}
    </button>
  );
}
