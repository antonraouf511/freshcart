import Image from "next/image";
import Link from "next/link";

import { cn } from "@/lib/utils";
import FooterColumn, { type FooterLink } from "../FooterColumn/FooterColumn";

type FooterColumnData = {
  title: string;
  links: FooterLink[];
};

type ContactItem = {
  label: string;
  icon: string;
  href?: string;
};

type SocialLink = {
  label: string;
  href: string;
  icon: string;
};

type PaymentMethod = {
  label: string;
  icon: string;
};

const columns: FooterColumnData[] = [
  {
    title: "Shop",
    links: [
      { label: "All Products", href: "/products" },
      { label: "Categories", href: "/categories" },
      { label: "Brands", href: "/brands" },
      { label: "Electronics", href: "/products" },
      { label: "Men's Fashion", href: "/products" },
      { label: "Women's Fashion", href: "/products" },
    ],
  },
  {
    title: "Account",
    links: [
      { label: "My Account", href: "/profile" },
      { label: "Order History", href: "/orders" },
      { label: "Wishlist", href: "/wishlist" },
      { label: "Shopping Cart", href: "/cart" },
      { label: "Sign In", href: "/login" },
      { label: "Create Account", href: "/signup" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "Contact Us", href: "/contact" },
      { label: "Help Center", href: "/help" },
      { label: "Shipping Info", href: "/shipping" },
      { label: "Returns & Refunds", href: "/returns" },
      { label: "Track Order", href: "/track-order" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy Policy", href: "/privacy" },
      { label: "Terms of Service", href: "/terms" },
      { label: "Cookie Policy", href: "/cookies" },
    ],
  },
];

const contactItems: ContactItem[] = [
  {
    label: "+1 (800) 123-4567",
    icon: "/footer/icons/phone.svg",
    href: "tel:+18001234567",
  },
  {
    label: "support@freshcart.com",
    icon: "/footer/icons/email.svg",
    href: "mailto:support@freshcart.com",
  },
  {
    label: "123 Commerce Street, New York, NY 10001",
    icon: "/footer/icons/location.svg",
  },
];

const socialLinks: SocialLink[] = [
  {
    label: "Facebook",
    href: "https://www.facebook.com",
    icon: "/footer/icons/facebook.svg",
  },
  {
    label: "X (Twitter)",
    href: "https://x.com",
    icon: "/footer/icons/twitter.svg",
  },
  {
    label: "Instagram",
    href: "https://www.instagram.com",
    icon: "/footer/icons/instagram.svg",
  },
  {
    label: "YouTube",
    href: "https://www.youtube.com",
    icon: "/footer/icons/youtube.svg",
  },
];

const paymentMethods: PaymentMethod[] = [
  { label: "Visa", icon: "/footer/icons/payment-card.svg" },
  { label: "Mastercard", icon: "/footer/icons/payment-card.svg" },
  { label: "PayPal", icon: "/footer/icons/payment-card.svg" },
];

const contactBase =
  "flex items-center gap-[12px] text-[14px] font-medium leading-[20px] text-[#99a1af]";
const contactLink = "transition-colors duration-200 hover:text-white";

export default function Footer() {
  return (
    <footer className="w-full bg-[#101828] pt-12 font-(family-name:--font-exo)">
      <div className="mx-auto w-full max-w-376 px-4 sm:px-6 lg:px-4 2xl:px-0">
        <div className="flex flex-col gap-8 lg:flex-row lg:gap-12">
          {/* Brand */}
          <div className="w-full lg:w-[299px] lg:shrink-0 xl:w-[469.33px]">
            <Link
              href="/"
              className="inline-flex items-start rounded-[8px] bg-white px-4 py-2"
            >
              <Image
                src="/footer/icons/logo.svg"
                alt="FreshCart"
                width={166}
                height={32}
                unoptimized
                className="block h-8 w-[165.16px]"
              />
            </Link>

            <p className="mt-[29.75px] max-w-107.75 text-[14px] font-medium leading-[22.75px] text-[#99a1af]">
              FreshCart is your one-stop destination for quality products. From
              fashion to electronics, we bring you the best brands at
              competitive prices with a seamless shopping experience.
            </p>

            <address className="mt-[24.5px] flex flex-col gap-3 not-italic">
              {contactItems.map((item) => {
                const content = (
                  <>
                    <Image
                      src={item.icon}
                      alt=""
                      width={18}
                      height={14}
                      unoptimized
                      className="block h-3.5 w-[17.5px] shrink-0"
                    />
                    <span>{item.label}</span>
                  </>
                );

                return item.href ? (
                  <a
                    key={item.label}
                    href={item.href}
                    className={cn(contactBase, contactLink)}
                  >
                    {content}
                  </a>
                ) : (
                  <div key={item.label} className={contactBase}>
                    {content}
                  </div>
                );
              })}
            </address>

            <ul className="mt-6 flex items-center gap-3">
              {socialLinks.map((social) => (
                <li key={social.label}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    className="flex size-10 items-center justify-center rounded-full bg-[#1e2939] transition-colors duration-200 hover:bg-[#263244]"
                  >
                    <Image
                      src={social.icon}
                      alt=""
                      width={20}
                      height={16}
                      unoptimized
                      className="block h-4 w-5"
                    />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Link columns */}
          <div className="grid grid-cols-1 gap-x-8 gap-y-8 sm:grid-cols-2 md:grid-cols-4 lg:flex-1 lg:gap-x-12 lg:gap-y-0">
            {columns.map((column) => (
              <FooterColumn
                key={column.title}
                title={column.title}
                links={column.links}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="mt-12 w-full border-t border-[#1e2939]">
        <div className="mx-auto flex w-full max-w-376 flex-col items-center px-4 pt-6 pb-6 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-4 2xl:px-0">
          <p className="text-center text-[14px] font-medium leading-5 text-[#6a7282] sm:text-left">
            © 2026 FreshCart. All rights reserved.
          </p>

          <ul className="flex flex-wrap items-center gap-4">
            {paymentMethods.map((method) => (
              <li
                key={method.label}
                className="flex items-center gap-2"
              >
                <Image
                  src={method.icon}
                  alt=""
                  width={18}
                  height={14}
                  unoptimized
                  className="block h-3.5 w-[17.5px] shrink-0"
                />
                <span className="text-[14px] font-medium leading-5 text-[#6a7282]">
                  {method.label}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
