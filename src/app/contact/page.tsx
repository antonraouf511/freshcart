"use client";

import { notify } from "@/lib/notifications";
import Image from "next/image";
import { useState, type FormEvent } from "react";

import PageHero from "../_components/PageHero/PageHero";
import Features2 from "../_components/Features2/Features2";

const inputClass =
  "h-[52px] w-full rounded-[12px] border-2 border-[#e5e7eb] bg-white pl-[50px] pr-[18px] text-[16px] font-medium leading-[21px] text-[#364153] transition-colors duration-200 placeholder:text-[rgba(54,65,83,0.5)] focus:border-[#16a34a] focus:ring-2 focus:ring-[#dcfce7] focus:outline-none";

const labelClass =
  "text-[14px] font-semibold leading-[20px] text-[#364153]";

const primaryButtonClass =
  "flex h-[52px] w-full cursor-pointer items-center justify-center rounded-[12px] bg-[#16a34a] px-4 py-3 text-[18px] font-semibold leading-[28px] text-white shadow-[0px_10px_15px_-3px_rgba(0,0,0,0.1),0px_4px_6px_-4px_rgba(0,0,0,0.1)] transition-all duration-200 hover:bg-[#15803d] disabled:cursor-not-allowed disabled:opacity-70";

const contactItems = [
  {
    icon: "/footer/icons/phone.svg",
    title: "Call Us",
    value: "+1 (800) 123-4567",
    href: "tel:+18001234567",
  },
  {
    icon: "/footer/icons/email.svg",
    title: "Email Us",
    value: "support@freshcart.com",
    href: "mailto:support@freshcart.com",
  },
  {
    icon: "/footer/icons/location.svg",
    title: "Visit Us",
    value: "123 Commerce Street, New York, NY 10001",
    href: "",
  },
];

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "error">("idle");
  const [error, setError] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    if (!name.trim() || !isValidEmail || !subject.trim() || !message.trim()) {
      setStatus("error");
      setError("Please fill in all required fields.");
      return;
    }

    setError("");
    setStatus("sending");

    try {
      // No backend endpoint for contact form submission exists.
      // In a real implementation, this would call an API.
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setStatus("idle");
      notify.info("The contact form is unavailable. Please use the contact details above.");
    } catch {
      setStatus("error");
      notify.error("Could not send your message. Please try again.");
    }
  };

  return (
    <>
      <PageHero
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Contact Us" },
        ]}
        icon="/login/icons/reset-padlock.svg"
        title="Contact Us"
        subtitle="We&apos;d love to hear from you. Use the contact information below to reach us."
      />

      <div className="w-full bg-[#f9fafb] py-12 font-[family-name:var(--font-exo)]">
        <div className="mx-auto w-full max-w-[1536px] px-4">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_1.2fr]">
            {/* Contact Info */}
            <div className="flex flex-col gap-6">
              <div className="flex flex-col gap-6">
                {contactItems.map((item) => (
                  <a
                    key={item.title}
                    href={item.href}
                    className="flex items-start gap-4 rounded-[16px] border border-[#e5e7eb] bg-white p-6 shadow-[0px_1px_3px_0px_rgba(0,0,0,0.1),0px_1px_2px_-1px_rgba(0,0,0,0.1)] transition-all duration-300 hover:border-[#16a34a] hover:shadow-[0px_10px_15px_-3px_rgba(22,163,74,0.1)]"
                  >
                    <div className="flex size-12 shrink-0 items-center justify-center rounded-[12px] bg-[#f0fdf4]">
                      <Image
                        src={item.icon}
                        alt=""
                        width={24}
                        height={24}
                        unoptimized
                        className="h-6 w-6"
                      />
                    </div>
                    <div>
                      <h3 className="text-[16px] font-bold leading-[24px] text-[#101828]">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-[14px] font-medium leading-[20px] text-[#6a7282]">
                        {item.value}
                      </p>
                    </div>
                  </a>
                ))}
              </div>
            </div>

            {/* Contact Form */}
            <div className="flex flex-col gap-6 rounded-[16px] border border-[#e5e7eb] bg-white p-6 shadow-[0px_1px_3px_0px_rgba(0,0,0,0.1),0px_1px_2px_-1px_rgba(0,0,0,0.1)]">
              <h2 className="text-[24px] font-bold leading-[32px] text-[#101828]">
                Send Us a Message
              </h2>
              <p className="text-[16px] font-medium leading-[24px] text-[#6a7282]">
                Fill out the form below. Note: Form submission is not connected to a backend endpoint.
              </p>

              <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                <div className="flex flex-col gap-2">
                  <label htmlFor="name" className={labelClass}>
                    Full Name <span className="text-[#fb2c36]">*</span>
                  </label>
                  <div className="relative">
                    <Image
                      src="/login/icons/login-email.svg"
                      alt=""
                      width={20}
                      height={16}
                      unoptimized
                      className="pointer-events-none absolute top-1/2 left-4 block h-4 w-5 -translate-y-1/2"
                    />
                    <input
                      id="name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      placeholder="Enter your full name"
                      className={inputClass}
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <label htmlFor="email" className={labelClass}>
                    Email Address <span className="text-[#fb2c36]">*</span>
                  </label>
                  <div className="relative">
                    <Image
                      src="/login/icons/login-email.svg"
                      alt=""
                      width={20}
                      height={16}
                      unoptimized
                      className="pointer-events-none absolute top-1/2 left-4 block h-4 w-5 -translate-y-1/2"
                    />
                    <input
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      placeholder="Enter your email address"
                      className={inputClass}
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <label htmlFor="subject" className={labelClass}>
                    Subject <span className="text-[#fb2c36]">*</span>
                  </label>
                  <div className="relative">
                    <Image
                      src="/login/icons/login-lock.svg"
                      alt=""
                      width={20}
                      height={17}
                      unoptimized
                      className="pointer-events-none absolute top-1/2 left-4 block h-[17px] w-5 -translate-y-1/2"
                    />
                    <input
                      id="subject"
                      name="subject"
                      type="text"
                      value={subject}
                      onChange={(event) => setSubject(event.target.value)}
                      placeholder="What&apos;s this about?"
                      className={inputClass}
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <label htmlFor="message" className={labelClass}>
                    Message <span className="text-[#fb2c36]">*</span>
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    value={message}
                    onChange={(event) => setMessage(event.target.value)}
                    placeholder="Tell us how we can help..."
                    rows={5}
                    className="w-full resize-none rounded-[12px] border-2 border-[#e5e7eb] bg-white px-4 py-3 text-[16px] font-medium leading-[21px] text-[#364153] transition-colors duration-200 placeholder:text-[rgba(54,65,83,0.5)] focus:border-[#16a34a] focus:ring-2 focus:ring-[#dcfce7] focus:outline-none"
                  />
                </div>

                {error && status === "error" ? (
                  <p className="text-[12px] font-medium leading-[16px] text-[#dc2626]">
                    {error}
                  </p>
                ) : null}

                {status === "sending" ? (
                  <button
                    type="submit"
                    disabled
                    className={primaryButtonClass}
                  >
                    Sending...
                  </button>
                ) : (
                  <button
                    type="submit"
                    className={primaryButtonClass}
                  >
                    Send Message
                  </button>
                )}
              </form>
            </div>
          </div>
        </div>
      </div>

      <Features2 />
    </>
  );
}
