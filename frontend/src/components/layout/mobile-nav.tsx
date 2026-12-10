"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, Close as X } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/configs/site";

export function MobileNav() {
  const [open, setOpen] = useState(false);

  return (
    <div className="md:hidden">
      <Button variant="ghost" size="icon" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        {open ? <X className="size-5" /> : <Menu className="size-5" />}
      </Button>
      <nav
        data-open={open}
        inert={!open}
        className="fixed inset-x-0 top-[72px] z-40 border-b bg-background px-5 pb-6 pt-2 transition-[opacity,transform] duration-200 ease-[var(--ease-out)] data-[open=false]:pointer-events-none data-[open=false]:-translate-y-2 data-[open=false]:opacity-0"
      >
        {siteConfig.nav.map((item) => (
          <Link key={item.href} href={item.href} onClick={() => setOpen(false)} className="block border-b py-4 text-2xl font-medium tracking-tight last:border-0">
            {item.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
