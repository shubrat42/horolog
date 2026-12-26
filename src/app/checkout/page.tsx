import type { Metadata } from "next";
import CheckoutClient from "@/components/cart/CheckoutClient";

export const metadata: Metadata = {
  title: "Bag & Checkout",
  description:
    "Review your HOROLOG bag and place a demo order. Front-end demonstration only — no payment is taken.",
  robots: { index: false, follow: false },
};

export default function CheckoutPage() {
  return <CheckoutClient />;
}
