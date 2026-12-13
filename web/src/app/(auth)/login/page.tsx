import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthForm } from "@/components/auth/auth-form";

export const metadata: Metadata = { title: "Log in", robots: { index: false } };

async function Form({ searchParams }: { searchParams: PageProps<"/login">["searchParams"] }) {
  const { next } = await searchParams;
  return <AuthForm mode="login" next={typeof next === "string" ? next : undefined} />;
}

export default function Page(props: PageProps<"/login">) {
  return (
    <Suspense fallback={<AuthForm mode="login" />}>
      <Form searchParams={props.searchParams} />
    </Suspense>
  );
}
