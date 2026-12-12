"use client";

import Link from "next/link";

import PageHero from "../_components/PageHero/PageHero";
import Features2 from "../_components/Features2/Features2";

export default function AboutPage() {
  return (
    <>
      <PageHero
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "About Us" },
        ]}
        icon="/login/icons/user.svg"
        title="About FreshCart"
        subtitle="We&apos;re on a mission to make quality shopping simple, fast, and enjoyable for everyone."
        variant="green"
      />

      <div className="w-full bg-white py-16 font-[family-name:var(--font-exo)]">
        <div className="mx-auto w-full max-w-[1536px] px-4">
          {/* Mission */}
          <section className="flex flex-col items-center gap-6 max-w-3xl mx-auto text-center">
            <h2 className="text-[30px] font-bold leading-[36px] text-[#1e2939]">
              Our Mission
            </h2>
            <p className="text-[18px] font-medium leading-[28px] text-[#4a5565] max-w-2xl">
              FreshCart was born from a simple frustration: finding quality products online
              shouldn&apos;t be this hard. We believe everyone deserves access to authentic,
              well-made products at fair prices - delivered to their door with care.
            </p>
          </section>

          {/* Values */}
          <section className="mt-16">
            <div className="text-center mb-12">
              <h2 className="text-[30px] font-bold leading-[36px] text-[#1e2939]">
                Our Values
              </h2>
              <p className="mt-2 text-[16px] font-medium leading-[24px] text-[#6a7282]">
                These principles guide everything we do
              </p>
            </div>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { title: "Quality First", description: "Every product in our catalog is vetted for quality." },
                { title: "Customer Focused", description: "Your experience is our top priority." },
                { title: "Secure Shopping", description: "Your data and payments are protected." },
                { title: "Fast Delivery", description: "Nationwide shipping available." },
              ].map((value) => (
                <div
                  key={value.title}
                  className="flex flex-col items-center text-center rounded-[16px] border border-[#e5e7eb] bg-white p-6 shadow-[0px_1px_3px_0px_rgba(0,0,0,0.1),0px_1px_2px_-1px_rgba(0,0,0,0.1)] transition-all duration-300 hover:border-[#16a34a] hover:shadow-[0px_10px_15px_-3px_rgba(22,163,74,0.1)]"
                >
                  <div className="flex size-14 shrink-0 items-center justify-center rounded-[12px] bg-[#f0fdf4]">
                    <span className="text-[28px]">✓</span>
                  </div>
                  <h3 className="mt-4 text-[18px] font-bold leading-[24px] text-[#101828]">
                    {value.title}
                  </h3>
                  <p className="mt-2 text-[14px] font-medium leading-[20px] text-[#6a7282]">
                    {value.description}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* CTA */}
          <section className="mt-16 rounded-[16px] bg-[linear-gradient(135deg,#16a34a_0%,#15803d_100%)] p-8 sm:p-12 text-center">
            <h2 className="text-[30px] font-bold leading-[36px] text-white">
              Ready to Experience FreshCart?
            </h2>
            <p className="mt-4 text-[18px] font-medium leading-[28px] text-white/90 max-w-2xl mx-auto">
              Join thousands of satisfied customers who trust us for their daily needs.
            </p>
            <Link
              href="/products"
              className="mt-8 inline-flex h-[52px] items-center justify-center gap-2 rounded-[12px] bg-white px-8 py-3 text-[18px] font-semibold leading-[28px] text-[#16a34a] shadow-[0px_10px_15px_-3px_rgba(0,0,0,0.1),0px_4px_6px_-4px_rgba(0,0,0,0.1)] transition-all duration-200 hover:bg-[#f9fafb]"
            >
              Start Shopping
            </Link>
          </section>
        </div>
      </div>

      <Features2 />
    </>
  );
}