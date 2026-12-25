import Link from "next/link";
import { notFound } from "next/navigation";
import { getPrismaClient } from "@/server/db/prisma";
import { SiteHeader } from "@/components/layout/SiteHeader";

export const instant = false;

export default async function CheckoutConfirmationPage({
  searchParams,
}: {
  searchParams: Promise<{ reference?: string; status?: string }>;
}) {
  const { reference, status } = await searchParams;
  if (!reference) notFound();

  const prisma = getPrismaClient();
  const payment = await prisma.payment.findFirst({
    where: { providerReference: reference },
    include: { order: true },
  });
  if (!payment) notFound();

  const succeeded = payment.status === "SUCCEEDED";
  const failed = status === "failed" || payment.status === "FAILED";

  return (
    <>
      <SiteHeader />
      <main className="storefront-page">
        <div className="container">
          <section className="checkout-confirmation">
            <p className="eyebrow">Payment status</p>
            <h1>{succeeded ? "Payment confirmed" : failed ? "Payment not completed" : "Payment pending"}</h1>
            <p>
              {succeeded
                ? `Order ${payment.order.number} has been confirmed and payment was successfully recorded.`
                : failed
                  ? `Payment for order ${payment.order.number} was not successful. No stock has been released.`
                  : `Order ${payment.order.number} is awaiting Paystack verification. Do not consider it paid until this status changes.`}
            </p>
            <dl>
              <div><dt>Reference</dt><dd>{reference}</dd></div>
              <div><dt>Amount</dt><dd>KES {payment.amount.toFixed(2)}</dd></div>
              <div><dt>Payment status</dt><dd>{payment.status.toLowerCase().replaceAll("_", " ")}</dd></div>
            </dl>
            <Link className="button button-primary" href="/account/orders">View my orders</Link>
          </section>
        </div>
      </main>
    </>
  );
}
