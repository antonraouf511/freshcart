"use client";

import { notify } from "@/lib/notifications";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { X, MapPin, Phone, Building, Check } from "lucide-react";

import Features2 from "../../_components/Features2/Features2";
import { api } from "@/lib/api/services";
import { getApiErrorMessage } from "@/lib/api/client";
import type { AddressData } from "@/lib/api/types";

const addAddressButtonClass =
  "flex h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-[12px] bg-[#16a34a] px-5 py-2.5 text-[16px] font-semibold leading-[24px] text-white shadow-[0px_10px_15px_-3px_rgba(22,163,74,0.25),0px_4px_6px_-4px_rgba(22,163,74,0.25)] transition-colors duration-200 hover:bg-[#15803d]";

const addressCardClass =
  "w-full max-w-[584px] rounded-[16px] border border-[#f3f4f6] bg-white p-[21px] shadow-[0px_1px_3px_0px_rgba(0,0,0,0.1),0px_1px_2px_-1px_rgba(0,0,0,0.1)]";

const actionIconButtonClass =
  "flex size-9 cursor-pointer items-center justify-center rounded-[8px] bg-[#f3f4f6] transition-colors duration-200 hover:bg-[#e5e7eb]";

const modalOverlayClass =
  "fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4";

const modalContentClass =
  "relative w-full max-w-[480px] rounded-[16px] bg-white p-6 font-[family-name:var(--font-exo)] shadow-2xl";

const inputClass =
  "h-[50px] w-full rounded-[12px] border border-[#e5e7eb] bg-white px-[17px] text-[16px] font-medium leading-[21px] text-[#364153] transition-colors duration-200 placeholder:text-[rgba(54,65,83,0.5)] focus:border-[#16a34a] focus:outline-none";

const labelClass =
  "block mb-1.5 text-[14px] font-medium leading-[20px] text-[#364153]";

const submitButtonClass =
  "flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-[12px] bg-[#16a34a] px-6 py-3 text-[16px] font-semibold leading-[24px] text-white shadow-[0px_10px_15px_-3px_rgba(22,163,74,0.25),0px_4px_6px_-4px_rgba(22,163,74,0.25)] transition-colors duration-200 hover:bg-[#15803d] disabled:cursor-not-allowed disabled:opacity-70";

const cancelButtonClass =
  "flex h-11 w-full items-center justify-center gap-2 rounded-[12px] border border-[#e5e7eb] bg-white px-6 py-2 text-[14px] font-semibold text-[#364153] transition-colors duration-200 hover:border-[#16a34a] hover:text-[#16a34a]";

interface Address {
  id: string;
  name: string;
  city: string;
  details: string;
  phone: string;
}

export default function ProfileAddressesPage() {
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formData, setFormData] = useState<AddressData>({
    name: "",
    details: "",
    phone: "",
    city: "",
  });

  const fetchAddresses = useCallback(async () => {
    // Yield before touching state so this can be called safely from effects.
    await Promise.resolve();

    setIsLoading(true);
    setError(null);
    try {
      const response = await api.addresses.getUserAddresses();
      const mappedAddresses: Address[] = response.data.map((addr) => ({
        id: addr._id,
        name: addr.name,
        city: addr.city,
        details: addr.details,
        phone: addr.phone,
      }));
      setAddresses(mappedAddresses);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Fetch the signed-in user's addresses on mount.
  useEffect(() => {
    const initialFetch = window.setTimeout(() => {
      void fetchAddresses();
    }, 0);

    return () => window.clearTimeout(initialFetch);
  }, [fetchAddresses]);

  const handleDelete = async (addressId: string) => {
    if (!window.confirm("Are you sure you want to delete this address?")) return;

    setDeletingId(addressId);
    setError(null);
    try {
      await api.addresses.remove(addressId);
      setAddresses((prev) => prev.filter((addr) => addr.id !== addressId));
      notify.success("Address removed successfully.");
    } catch (err) {
      notify.failure(err, "Could not remove this address. Please try again.");
    } finally {
      setDeletingId(null);
    }
  };

  const handleOpenModal = () => {
    setFormData({ name: "", details: "", phone: "", city: "" });
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  const handleInputChange = (field: keyof AddressData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (formError) setFormError(null);
  };

  const validateForm = (): boolean => {
    if (!formData.name.trim()) {
      setFormError("Name is required");
      return false;
    }
    if (!formData.city.trim()) {
      setFormError("City is required");
      return false;
    }
    if (!formData.details.trim()) {
      setFormError("Street address is required");
      return false;
    }
    if (!formData.phone.trim()) {
      setFormError("Phone number is required");
      return false;
    }
    // Egyptian phone number validation
    const phoneRegex = /^01[0-9]{9}$/;
    if (!phoneRegex.test(formData.phone.trim())) {
      setFormError("Please enter a valid Egyptian phone number (01xxxxxxxxx)");
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      notify.warning("Check your address details.");
      return;
    }

    setIsSubmitting(true);
    setFormError(null);

    try {
      await api.addresses.add({
        name: formData.name.trim(),
        details: formData.details.trim(),
        phone: formData.phone.trim(),
        city: formData.city.trim(),
      });
      handleCloseModal();
      notify.success("Address added successfully.");
      await fetchAddresses();
    } catch (err) {
      notify.failure(err, "Could not add this address. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex w-full flex-col font-[family-name:var(--font-exo)]">
      <div className="flex w-full flex-col items-center gap-8 bg-[rgba(249,250,251,0.5)] pb-8">
        {/* Hero */}
        <div className="w-full bg-[linear-gradient(173.935deg,#16a34a_0%,#22c55e_50%,#4ade80_100%)]">
          <div className="mx-auto flex w-full max-w-[1536px] flex-col items-start gap-6 px-4 py-12">
            <nav aria-label="Breadcrumb" className="flex items-center gap-2">
              <Link
                href="/"
                className="text-[14px] font-medium leading-[20px] text-white/70 transition-colors duration-200 hover:text-white"
              >
                Home
              </Link>
              <span className="text-[14px] font-medium leading-[20px] text-white/40">
                /
              </span>
              <span className="text-[14px] font-medium leading-[20px] text-white">
                My Account
              </span>
            </nav>

            <div className="flex w-full items-center gap-5">
              <div className="relative flex size-16 shrink-0 items-center justify-center rounded-[16px] bg-white/20 backdrop-blur-[4px] shadow-[0px_0px_0px_1px_rgba(255,255,255,0.3),0px_20px_25px_-5px_rgba(0,0,0,0.1),0px_8px_10px_-6px_rgba(0,0,0,0.1)]">
                <Image
                  src="/login/icons/user.svg"
                  alt=""
                  width={37.5}
                  height={30}
                  unoptimized
                  className="block h-[30px] w-[37.5px]"
                />
              </div>
              <div className="flex min-w-0 flex-col items-start gap-1">
                <h1 className="text-[30px] font-bold leading-[36px] tracking-[-0.75px] text-white">
                  My Account
                </h1>
                <p className="text-[16px] font-medium leading-[24px] text-white/80">
                  Manage your addresses and account settings
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="mx-auto w-full max-w-[1536px] px-4">
          <div className="flex w-full flex-col items-start gap-8 lg:flex-row">
            <aside className="w-full shrink-0 lg:w-[288px]">
              <nav className="flex w-full flex-col overflow-clip rounded-[16px] border border-[#f3f4f6] bg-white p-px shadow-[0px_1px_3px_0px_rgba(0,0,0,0.1),0px_1px_2px_-1px_rgba(0,0,0,0.1)]">
                <div className="border-b border-[#f3f4f6] p-4">
                  <h2 className="text-[16px] font-bold leading-[24px] text-[#101828]">
                    My Account
                  </h2>
                </div>
                <ul className="flex flex-col p-2">
                  <li>
                    <Link
                      href="/profile/addresses"
                      aria-current="page"
                      className="flex items-center gap-3 rounded-[12px] bg-[#f0fdf4] px-4 py-3 transition-colors duration-200"
                    >
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-[8px] bg-[#22c55e]">
                        <Image
                          src="/profile/icons/pin-active.svg"
                          alt=""
                          width={10.5}
                          height={14.08}
                          unoptimized
                          className="block h-[14.08px] w-[10.5px]"
                        />
                      </span>
                      <span className="flex-1 text-left text-[16px] font-medium leading-[24px] text-[#15803d]">
                        My Addresses
                      </span>
                      <Image
                        src="/profile/icons/chevron-active.svg"
                        alt=""
                        width={6}
                        height={10.5}
                        unoptimized
                        className="block h-[10.5px] w-[6px]"
                      />
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/profile"
                      className="flex items-center gap-3 rounded-[12px] px-4 py-3 transition-colors duration-200 hover:bg-[#f9fafb]"
                    >
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-[8px] bg-[#f3f4f6]">
                        <Image
                          src="/profile/icons/gear.svg"
                          alt=""
                          width={13.94}
                          height={14.88}
                          unoptimized
                          className="block h-[14.88px] w-[13.94px]"
                        />
                      </span>
                      <span className="flex-1 text-left text-[16px] font-medium leading-[24px] text-[#4a5565]">
                        Settings
                      </span>
                      <Image
                        src="/profile/icons/chevron.svg"
                        alt=""
                        width={6}
                        height={10.5}
                        unoptimized
                        className="block h-[10.5px] w-[6px]"
                      />
                    </Link>
                  </li>
                </ul>
              </nav>
            </aside>

            <main className="flex w-full min-w-0 flex-1 flex-col items-start gap-6">
              <div className="flex w-full items-center justify-between gap-6">
                <div className="flex flex-col items-start gap-1">
                  <h2 className="text-[20px] font-bold leading-[28px] text-[#101828]">
                    My Addresses
                  </h2>
                  <p className="text-[14px] font-medium leading-[20px] text-[#6a7282]">
                    Manage your saved delivery addresses
                  </p>
                </div>
                <button type="button" className={addAddressButtonClass} onClick={handleOpenModal}>
                  <Image
                    src="/profile/icons/add.svg"
                    alt=""
                    width={12.25}
                    height={12.25}
                    unoptimized
                    className="block size-[12.25px]"
                  />
                  Add Address
                </button>
              </div>

              {isLoading ? (
                <div className="flex items-center justify-center py-16">
                  <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#16a34a] border-t-transparent" />
                </div>
              ) : error ? (
                <div className="flex flex-col items-center gap-3 py-16">
                  <p className="text-[16px] font-medium text-[#dc2626]">{error}</p>
                  <button
                    type="button"
                    onClick={() => void fetchAddresses()}
                    className="cursor-pointer rounded-[8px] bg-[#16a34a] px-6 py-2 text-[14px] font-semibold text-white transition-colors duration-200 hover:bg-[#15803d]"
                  >
                    Retry
                  </button>
                </div>
              ) : addresses.length > 0 ? (
                <div className="flex w-full flex-col gap-6">
                  {addresses.map((address) => (
                    <div key={address.id} className={addressCardClass}>
                      <div className="flex w-full items-start justify-between gap-4">
                        <div className="flex min-w-0 flex-1 items-start gap-4">
                          <div className="flex size-11 shrink-0 items-center justify-center rounded-[12px] bg-[#f0fdf4]">
                            <Image
                              src="/profile/icons/address-pin.svg"
                              alt=""
                              width={22.5}
                              height={18}
                              unoptimized
                              className="block h-[18px] w-[22.5px]"
                            />
                          </div>
                          <div className="flex min-w-0 flex-1 flex-col items-start gap-1">
                            <h3 className="text-[18px] font-bold leading-[24px] text-[#101828]">
                              {address.city}
                            </h3>
                            <p className="w-full text-[14px] font-medium leading-[20px] text-[#4a5565]">
                              {address.details}
                            </p>
                            <div className="flex w-full flex-wrap items-center gap-x-4 gap-y-1 pt-[7.5px]">
                              <span className="flex items-center gap-1.5">
                                <Image
                                  src="/profile/icons/phone.svg"
                                  alt=""
                                  width={12}
                                  height={12}
                                  unoptimized
                                  className="block size-3"
                                />
                                <span className="text-[14px] font-medium leading-[20px] text-[#6a7282]">
                                  {address.phone}
                                </span>
                              </span>
                              <span className="flex items-center gap-1.5">
                                <Image
                                  src="/profile/icons/building.svg"
                                  alt=""
                                  width={13.5}
                                  height={12}
                                  unoptimized
                                  className="block h-3 w-[13.5px]"
                                />
                                <span className="text-[14px] font-medium leading-[20px] text-[#6a7282]">
                                  {address.name}
                                </span>
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          <button
                            type="button"
                            aria-label="Edit address"
                            className={actionIconButtonClass}
                            disabled
                          >
                            <Image
                              src="/profile/icons/edit.svg"
                              alt=""
                              width={14}
                              height={14}
                              unoptimized
                              className="block size-[14px] opacity-50"
                            />
                          </button>
                          <button
                            type="button"
                            aria-label="Delete address"
                            disabled={deletingId === address.id}
                            className={actionIconButtonClass}
                            onClick={() => handleDelete(address.id)}
                          >
                            {deletingId === address.id ? (
                              <div className="h-4 w-4 animate-spin rounded-full border-2 border-[#16a34a] border-t-transparent" />
                            ) : (
                              <Image
                                src="/profile/icons/delete.svg"
                                alt=""
                                width={12.25}
                                height={14.44}
                                unoptimized
                                className="block h-[14.44px] w-[12.25px]"
                              />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center rounded-[16px] border border-[#e5e7eb] bg-white px-6 py-16 text-center">
                  <span className="flex size-16 items-center justify-center rounded-full bg-[#fef2f2] text-[#ef4444]">
                    <Image
                      src="/profile/icons/pin.svg"
                      alt=""
                      width={24}
                      height={24}
                      unoptimized
                    />
                  </span>

                  <h2 className="mt-5 text-[20px] font-bold leading-7 text-[#101828]">
                    No addresses saved
                  </h2>
                  <p className="mt-2 max-w-[380px] text-[14px] font-medium leading-6 text-[#6a7282]">
                    Add a delivery address to speed up checkout.
                  </p>

                  <button
                    type="button"
                    className={addAddressButtonClass}
                    onClick={handleOpenModal}
                  >
                    <Image
                      src="/profile/icons/add.svg"
                      alt=""
                      width={12.25}
                      height={12.25}
                      unoptimized
                      className="block size-[12.25px]"
                    />
                    Add Address
                  </button>
                </div>
              )}
            </main>
          </div>
        </div>
      </div>

      {/* Add Address Modal */}
      {isModalOpen && (
        <div className={modalOverlayClass} onClick={handleCloseModal} role="dialog" aria-modal="true" aria-labelledby="add-address-title">
          <div className={modalContentClass} onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={handleCloseModal}
              aria-label="Close"
              className="absolute right-4 top-4 flex size-8 cursor-pointer items-center justify-center rounded-full text-[#6a7282] transition-colors hover:bg-[#f3f4f6] hover:text-[#101828] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16a34a]"
            >
              <X className="size-4" aria-hidden="true" />
            </button>

            <h2 id="add-address-title" className="mb-6 text-[20px] font-bold leading-7 text-[#101828]">
              Add New Address
            </h2>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              {formError && (
                <p className="text-[13px] font-medium text-[#dc2626]" role="alert">
                  {formError}
                </p>
              )}

              <div className="flex flex-col gap-1.5">
                <label htmlFor="address-name" className={labelClass}>
                  Address Name <span className="text-[#fb2c36]">*</span>
                </label>
                <input
                  id="address-name"
                  type="text"
                  value={formData.name}
                  onChange={(e) => handleInputChange("name", e.target.value)}
                  placeholder="e.g. Home, Work"
                  className={inputClass}
                  disabled={isSubmitting}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="address-city" className={labelClass}>
                  City <span className="text-[#fb2c36]">*</span>
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3 top-1/2 flex size-6 -translate-y-1/2 items-center justify-center rounded-[6px] bg-[#f3f4f6] text-[#6a7282]">
                    <MapPin className="size-3.5" aria-hidden="true" />
                  </span>
                  <input
                    id="address-city"
                    type="text"
                    value={formData.city}
                    onChange={(e) => handleInputChange("city", e.target.value)}
                    placeholder="e.g. Cairo, Alexandria, Giza"
                    className={`${inputClass} pl-12 pr-3`}
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="address-details" className={labelClass}>
                  Street Address <span className="text-[#fb2c36]">*</span>
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3 top-3 flex size-6 items-center justify-center rounded-[6px] bg-[#f3f4f6] text-[#6a7282]">
                    <Building className="size-3.5" aria-hidden="true" />
                  </span>
                  <textarea
                    id="address-details"
                    value={formData.details}
                    onChange={(e) => handleInputChange("details", e.target.value)}
                    placeholder="Street name, building number, floor, apartment..."
                    rows={4}
                    className={`w-full resize-none rounded-[8px] border bg-white py-3 pl-12 pr-3 text-[14px] font-medium text-[#364153] outline-none transition-colors placeholder:text-[#99a1af] focus:ring-2 focus:ring-[#16a34a]/15 ${inputClass}`}
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="address-phone" className={labelClass}>
                  Phone Number <span className="text-[#fb2c36]">*</span>
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3 top-1/2 flex size-6 -translate-y-1/2 items-center justify-center rounded-[6px] bg-[#f3f4f6] text-[#6a7282]">
                    <Phone className="size-3.5" aria-hidden="true" />
                  </span>
                  <input
                    id="address-phone"
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => handleInputChange("phone", e.target.value)}
                    placeholder="01xxxxxxxxx"
                    className={`${inputClass} pl-12 pr-32`}
                    disabled={isSubmitting}
                  />
                  <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-medium text-[#99a1af]">
                    Egyptian numbers only
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  disabled={isSubmitting}
                  className={cancelButtonClass}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={submitButtonClass}
                >
                  {isSubmitting ? (
                    <span className="flex items-center gap-2">
                      <span className="block size-5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                      Saving...
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <Check className="size-4" aria-hidden="true" />
                      Save Address
                    </span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <Features2 />
    </div>
  );
}