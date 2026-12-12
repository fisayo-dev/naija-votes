import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <section className="container-page flex flex-1 flex-col items-center justify-center py-28">
      <h1 className="text-6xl font-extralight tracking-[-0.04em]">Not on the ballot.</h1>
      <p className="mt-5 text-lg text-muted-foreground">That page doesn&apos;t exist.</p>
      <Button asChild size="lg" className="mt-10">
        <Link href="/">Go home</Link>
      </Button>
    </section>
  );
}
