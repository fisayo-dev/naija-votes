"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";

export function VotedToast() {
  const params = useSearchParams();
  const router = useRouter();
  useEffect(() => {
    if (params.get("voted") !== "1") return;
    toast.success("Your vote is in. Thanks for taking part.");
    router.replace(window.location.pathname, { scroll: false });
  }, [params, router]);
  return null;
}
