import { Confirmation } from "@/components/checkout";
export const metadata = {
  title: "Order Confirmation",
  robots: { index: false, follow: false },
};
export default function Page() {
  return <Confirmation />;
}
