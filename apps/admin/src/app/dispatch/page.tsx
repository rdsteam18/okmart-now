import { Tracker } from "@/components/control/dispatch";
export const metadata = {
  referrer: "no-referrer" as const,
  robots: { index: false, follow: false },
};
export default function DeliveryPage() {
  return <Tracker />;
}
