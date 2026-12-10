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
      <span className="hidden text-sm text-muted-foreground sm:inline">{user.firstName}</span>
      <form action={logout}>
        <Button variant="outline" type="submit">Log out</Button>
      </form>
    </>
  );
}

export function HeaderAuthFallback() {
  return <div className="h-10 w-[84px] rounded-full bg-muted" aria-hidden />;
}
