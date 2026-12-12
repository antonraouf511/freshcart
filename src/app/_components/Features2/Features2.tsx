import FeatureItem from "../FeatureItem/FeatureItem";

type Feature = {
  title: string;
  description: string;
  icon: string;
};

const features: Feature[] = [
  {
    title: "Fast Delivery",
    description: "Nationwide shipping available",
    icon: "/features2/icons/shipping.svg",
  },
  {
    title: "Easy Returns",
    description: "14-day return policy",
    icon: "/features2/icons/returns.svg",
  },
  {
    title: "Secure Payment",
    description: "100% secure checkout",
    icon: "/features2/icons/secure-payment.svg",
  },
  {
    title: "24/7 Support",
    description: "Contact us anytime",
    icon: "/features2/icons/support.svg",
  },
];

export default function Features2({ mobileColumns = 1 }: { mobileColumns?: 1 | 2 }) {
  return (
    <section
      aria-label="Shopping benefits"
      className="w-full border-y border-[#dcfce7] bg-[#f0fdf4] px-4 py-[24px] font-[family-name:var(--font-exo)] sm:px-6 lg:px-8 2xl:px-0"
    >
      <div className={`mx-auto grid w-full max-w-[1504px] gap-[24px] lg:grid-cols-4 ${mobileColumns === 2 ? "grid-cols-2" : "grid-cols-1"}`}>
        {features.map((feature) => (
          <FeatureItem
            key={feature.title}
            title={feature.title}
            description={feature.description}
            icon={feature.icon}
          />
        ))}
      </div>
    </section>
  );
}
