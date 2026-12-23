import { BagIcon, HeartIcon, MailIcon, TruckIcon } from "@/components/ui/Icons";

const reasons = [
  { icon: <TruckIcon />, title: "Delivery information", copy: "Clear delivery options and tracking for every order." },
  { icon: <BagIcon />, title: "Secure shopping", copy: "A carefully designed and protected checkout experience." },
  { icon: <MailIcon />, title: "Customer support", copy: "Helpful assistance before and after your purchase." },
  { icon: <HeartIcon />, title: "Product care", copy: "Quality-focused electronics selected for everyday use." },
];

export function WhyShopWithUs() {
  return (
    <section className="why-shop" aria-labelledby="why-heading">
      <div className="container">
        <div className="section-heading centered-heading"><div><p>The MAYDO standard</p><h2 id="why-heading">Why shop with us</h2></div></div>
        <div className="trust-grid">
          {reasons.map((reason) => (
            <article key={reason.title} className="trust-item"><span>{reason.icon}</span><div><h3>{reason.title}</h3><p>{reason.copy}</p></div></article>
          ))}
        </div>
      </div>
    </section>
  );
}
