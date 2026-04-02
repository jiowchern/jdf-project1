"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useTranslation } from "@/contexts/TranslationContext";
import LanguageSwitcher from "@/components/LanguageSwitcher";

type User = { id: string; email: string; role: "admin" | "customer" } | null;

export default function Navbar() {
  const router = useRouter();
  const { t } = useTranslation();
  const [user, setUser] = useState<User>(null);

  useEffect(() => {
    fetch("/api/auth/session")
      .then((res) => res.json())
      .then((data) => setUser(data.user));
  }, []);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    router.push("/");
    router.refresh();
  }

  return (
    <nav className="bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center gap-6">
            <Link href="/" className="text-xl font-bold text-blue-600">
              {t("{TEXT_9}", "MVP Shop")}
            </Link>
            <Link
              href="/products"
              className="text-gray-600 hover:text-gray-900"
            >
              {t("{TEXT_4}", "Products")}
            </Link>
            {user && user.role === "customer" && (
              <Link
                href="/orders"
                className="text-gray-600 hover:text-gray-900"
              >
                {t("{TEXT_5}", "My Orders")}
              </Link>
            )}
          </div>
          <div className="flex items-center gap-4">
            <LanguageSwitcher />
            {user ? (
              <>
                <span className="text-sm text-gray-600">{user.email}</span>
                <button
                  onClick={handleLogout}
                  className="text-sm text-red-600 hover:text-red-800"
                >
                  {t("{TEXT_8}", "Logout")}
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="text-sm text-gray-600 hover:text-gray-900"
                >
                  {t("{TEXT_6}", "Login")}
                </Link>
                <Link
                  href="/register"
                  className="bg-blue-600 text-white text-sm px-4 py-2 rounded hover:bg-blue-700"
                >
                  {t("{TEXT_7}", "Register")}
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
