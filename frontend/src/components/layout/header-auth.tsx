import Link from "next/link";
import { getCurrentUser } from "@/lib/session";
import { logout } from "@/actions/auth";
import { Button } from "@/components/ui/button";

export async function HeaderAuth() {
  const user = await getCurrentUser().catch(() => null);
  if (!user) {
    return (
      <>
        <Button asChild variant="ghost" className="hidden sm:inline-flex">
          <Link href="/login">Log in</Link>
        </Button>
        <Button asChild>
          <Link href="/signup">Sign up</Link>
        </Button>
      </>
    );
  }
  return (
    <>
      <Link
        href="/profile"
        aria-label="Your profile"
        className="flex items-center gap-2 rounded-full px-2 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground sm:px-3"
      >
        <span className="flex size-7 items-center justify-center rounded-full bg-muted text-xs font-medium text-foreground">
          {user.firstName.charAt(0).toUpperCase()}
        </span>
        <span className="hidden sm:inline">{user.firstName}</span>
      </Link>
      <form action={logout}>
        <Button variant="outline" type="submit">Log out</Button>
      </form>
    </>
  );
}

export function HeaderAuthFallback() {
  return <div className="h-10 w-[84px] rounded-full bg-muted" aria-hidden />;
}
