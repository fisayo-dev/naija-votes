import Link from "next/link";
import { Suspense } from "react";
import { Logo } from "@/components/layout/logo";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { MobileNav } from "@/components/layout/mobile-nav";
import { HeaderAuth, HeaderAuthFallback, MobileNavAuth } from "@/components/layout/header-auth";
import { siteConfig } from "@/configs/site";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-transparent bg-background/85 backdrop-blur-md supports-[backdrop-filter]:bg-background/70">
      <div className="container-page flex h-[72px] items-center justify-between gap-4">
        <Logo />
        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {siteConfig.nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-full px-4 py-2 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="flex shrink-0 items-center gap-1">
          <ThemeToggle />
          <Suspense fallback={<HeaderAuthFallback />}>
            <HeaderAuth />
          </Suspense>
          <MobileNav>
            <Suspense fallback={null}>
              <MobileNavAuth />
            </Suspense>
          </MobileNav>
        </div>
      </div>
    </header>
  );
}
