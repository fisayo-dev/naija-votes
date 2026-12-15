"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, Close as X } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/configs/site";

/**
 * `children` is extra rows from the server (the "Log in" link when signed out).
 * Rows are styled by the container so server-rendered links match the nav links.
 */
export function MobileNav({ children }: { children?: React.ReactNode }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="md:hidden">
      <Button variant="ghost" size="icon" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        {open ? <X className="size-5" /> : <Menu className="size-5" />}
      </Button>
      <nav
        data-open={open}
        inert={!open}
        onClick={(e) => {
          if ((e.target as HTMLElement).closest("a")) setOpen(false);
        }}
        className="fixed inset-x-0 top-[72px] z-40 border-b bg-background px-5 pb-4 pt-1 [&_a]:block [&_a]:border-b [&_a]:py-3.5 [&_a]:text-base [&_a]:font-medium [&_a]:tracking-tight [&>*:last-child]:border-0 transition-[opacity,transform] duration-200 ease-[var(--ease-out)] data-[open=false]:pointer-events-none data-[open=false]:-translate-y-2 data-[open=false]:opacity-0"
      >
        {siteConfig.nav.map((item) => (
          <Link key={item.href} href={item.href}>
            {item.label}
          </Link>
        ))}
        {children}
      </nav>
    </div>
  );
}
