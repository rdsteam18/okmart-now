import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/shell/placeholder-page";

export const metadata: Metadata = {
  title: "Sign In — OKmart Now",
  robots: { index: false, follow: false },
};

export default function LoginPage() {
  return (
    <PlaceholderPage
      title="Sign In"
      description="Unified customer authentication foundation (Google, mobile OTP, email)."
      plannedPhase="Planned in B3.6"
    />
  );
}
