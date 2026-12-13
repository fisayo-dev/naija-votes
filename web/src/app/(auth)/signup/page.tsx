import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthForm } from "@/components/auth/auth-form";

export const metadata: Metadata = { title: "Sign up", robots: { index: false } };

async function Form({ searchParams }: { searchParams: PageProps<"/signup">["searchParams"] }) {
  const { next } = await searchParams;
  return <AuthForm mode="signup" next={typeof next === "string" ? next : undefined} />;
}

export default function Page(props: PageProps<"/signup">) {
  return (
    <Suspense fallback={<AuthForm mode="signup" />}>
      <Form searchParams={props.searchParams} />
    </Suspense>
  );
}
