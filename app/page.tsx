"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useFarmStore } from "@/store/farm-store";

export default function RootPage() {
  const router = useRouter();
  const onboardingComplete = useFarmStore((s) => s.onboardingComplete);

  useEffect(() => {
    if (onboardingComplete) {
      router.replace("/home");
    } else {
      router.replace("/onboarding");
    }
  }, [onboardingComplete, router]);

  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-forest/20 border-t-forest" />
    </div>
  );
}
