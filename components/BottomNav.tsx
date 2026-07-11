"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Sprout, Shield, MessageCircle, User } from "lucide-react";
import { useLanguage } from "@/lib/i18n-context";

const tabs = [
  { href: "/home", icon: Home, labelKey: "nav.home" },
  { href: "/farm", icon: Sprout, labelKey: "nav.farm" },
  { href: "/credit", icon: Shield, labelKey: "nav.credit" },
  { href: "/advisor", icon: MessageCircle, labelKey: "nav.advisor" },
  { href: "/profile", icon: User, labelKey: "nav.profile" },
];

export function BottomNav() {
  const pathname = usePathname();
  const { t } = useLanguage();

  return (
    <nav className="fixed bottom-0 left-1/2 z-50 w-full max-w-[420px] -translate-x-1/2 border-t border-forest/10 bg-white px-2 pb-safe">
      <div className="flex items-center justify-around py-2">
        {tabs.map(({ href, icon: Icon, labelKey }) => {
          const isActive = pathname === href || pathname.startsWith(href + "/");
          return (
            <Link
              key={href}
              href={href}
              className={`flex min-h-touch min-w-touch flex-col items-center justify-center gap-0.5 rounded-lg px-2 py-1 transition-colors ${
                isActive ? "text-forest" : "text-forest/50"
              }`}
            >
              <Icon size={22} strokeWidth={isActive ? 2.5 : 2} />
              <span className="text-[10px] font-medium">{t(labelKey)}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
