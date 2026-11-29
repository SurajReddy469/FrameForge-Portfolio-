import { Checkout } from "@/components/checkout";
export const metadata = {
  title: "Simulated Checkout",
  robots: { index: false, follow: false },
};
export default function Page() {
  return <Checkout />;
}
