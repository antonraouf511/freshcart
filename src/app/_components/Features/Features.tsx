import type { ReactNode } from "react";

type Feature = {
  title: string;
  description: string;
  iconBg: string;
  icon: ReactNode;
};

const features: Feature[] = [
  {
    title: "Fast Delivery",
    description: "Nationwide shipping available",
    iconBg: "bg-[#fef2f2]",
    icon: (
      <svg
        aria-hidden="true"
        preserveAspectRatio="none"
        overflow="visible"
        className="block"
        width="25"
        height="20"
        viewBox="0 0 25 20"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <g>
          <path
            d="M1.25 3.75C1.25 2.37109 2.37109 1.25 3.75 1.25H15C16.3789 1.25 17.5 2.37109 17.5 3.75V5H19.4805C20.1445 5 20.7812 5.26172 21.25 5.73047L23.0195 7.5C23.4883 7.96875 23.75 8.60547 23.75 9.26953V15C23.75 16.3789 22.6289 17.5 21.25 17.5H21.1211C20.7148 18.9414 19.3867 20 17.8125 20C16.2383 20 14.9141 18.9414 14.5039 17.5H10.4961C10.0898 18.9414 8.76172 20 7.1875 20C5.61328 20 4.28906 18.9414 3.87891 17.5H3.75C2.37109 17.5 1.25 16.3789 1.25 15V3.75ZM21.25 11.25V9.26953L19.4805 7.5H17.5V11.25H21.25ZM8.75 16.5625C8.75 16.1481 8.58538 15.7507 8.29235 15.4576C7.99933 15.1646 7.6019 15 7.1875 15C6.7731 15 6.37567 15.1646 6.08265 15.4576C5.78962 15.7507 5.625 16.1481 5.625 16.5625C5.625 16.9769 5.78962 17.3743 6.08265 17.6674C6.37567 17.9604 6.7731 18.125 7.1875 18.125C7.6019 18.125 7.99933 17.9604 8.29235 17.6674C8.58538 17.3743 8.75 16.9769 8.75 16.5625ZM17.8125 18.125C18.2269 18.125 18.6243 17.9604 18.9174 17.6674C19.2104 17.3743 19.375 16.9769 19.375 16.5625C19.375 16.1481 19.2104 15.7507 18.9174 15.4576C18.6243 15.1646 18.2269 15 17.8125 15C17.3981 15 17.0007 15.1646 16.7076 15.4576C16.4146 15.7507 16.25 16.1481 16.25 16.5625C16.25 16.9769 16.4146 17.3743 16.7076 17.6674C17.0007 17.9604 17.3981 18.125 17.8125 18.125Z"
            fill="#2B7FFF"
          />
        </g>
      </svg>
    ),
  },
  {
    title: "Secure Payment",
    description: "100% secure transactions",
    iconBg: "bg-[#ecfdf5]",
    icon: (
      <svg
        aria-hidden="true"
        preserveAspectRatio="none"
        overflow="visible"
        className="block"
        width="25"
        height="20"
        viewBox="0 0 25 20"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <g>
          <path
            d="M12.5 0C12.6797 0 12.8594 0.0390625 13.0234 0.113281L20.3828 3.23438C21.2422 3.59766 21.8828 4.44531 21.8789 5.46875C21.8594 9.34375 20.2656 16.4336 13.5352 19.6562C12.8828 19.9688 12.125 19.9688 11.4727 19.6562C4.73828 16.4336 3.14844 9.34375 3.12891 5.46875C3.125 4.44531 3.76563 3.59766 4.625 3.23438L11.9805 0.113281C12.1445 0.0390625 12.3203 0 12.5 0ZM12.5 2.60938V17.3789C17.8906 14.7695 19.3398 8.98828 19.375 5.52734L12.5 2.61328V2.60938Z"
            fill="#00BC7D"
          />
        </g>
      </svg>
    ),
  },
  {
    title: "Easy Returns",
    description: "14-day return policy",
    iconBg: "bg-[#f3f4f6]",
    icon: (
      <svg
        aria-hidden="true"
        preserveAspectRatio="none"
        overflow="visible"
        className="block"
        width="25"
        height="20"
        viewBox="0 0 25 20"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <g>
          <path
            d="M12.5 2.5C10.2812 2.5 8.28516 3.46484 6.91016 5H8.75C9.44141 5 10 5.55859 10 6.25C10 6.94141 9.44141 7.5 8.75 7.5H3.75C3.05859 7.5 2.5 6.94141 2.5 6.25V1.25C2.5 0.558594 3.05859 0 3.75 0C4.44141 0 5 0.558594 5 1.25V3.38672C6.83203 1.3125 9.51172 0 12.5 0C18.0234 0 22.5 4.47656 22.5 10C22.5 15.5234 18.0234 20 12.5 20C9.10156 20 6.09766 18.3047 4.29297 15.7148C3.89844 15.1484 4.03516 14.3711 4.60156 13.9727C5.16797 13.5742 5.94531 13.7148 6.34375 14.2812C7.70312 16.2266 9.95312 17.4961 12.5 17.4961C16.6406 17.4961 20 14.1367 20 9.99609C20 5.85547 16.6406 2.5 12.5 2.5Z"
            fill="#FF6900"
          />
        </g>
      </svg>
    ),
  },
  {
    title: "24/7 Support",
    description: "Dedicated support team",
    iconBg: "bg-[#f9fafb]",
    icon: (
      <svg
        aria-hidden="true"
        preserveAspectRatio="none"
        overflow="visible"
        className="block"
        width="25"
        height="20.0039"
        viewBox="0 0 25 20.0039"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <g>
          <path
            d="M12.5 2.5C9.41406 2.5 6.84766 4.73828 6.33984 7.68359C6.70313 7.56641 7.09375 7.5 7.5 7.5H8.125C9.16016 7.5 10 8.33984 10 9.375V13.125C10 14.1602 9.16016 15 8.125 15H7.5C5.42969 15 3.75 13.3203 3.75 11.25V8.75C3.75 3.91797 7.66797 0 12.5 0C17.332 0 21.25 3.91797 21.25 8.75V15.3164C21.25 17.9062 19.1484 20.0039 16.5586 20.0039L13.125 20H11.875C10.8398 20 10 19.1602 10 18.125C10 17.0898 10.8398 16.25 11.875 16.25H13.125C14.1602 16.25 15 17.0898 15 18.125H16.5625C18.1172 18.125 19.375 16.8672 19.375 15.3125V14.4961C18.8242 14.8164 18.1836 14.9961 17.5 14.9961H16.875C15.8398 14.9961 15 14.1562 15 13.1211V9.37109C15 8.33594 15.8398 7.49609 16.875 7.49609H17.5C17.9062 7.49609 18.293 7.55859 18.6602 7.67969C18.1523 4.73828 15.5898 2.49609 12.5 2.49609V2.5Z"
            fill="#AD46FF"
          />
        </g>
      </svg>
    ),
  },
];

export default function Features() {
  return (
    <section className="bg-[#f9fafb] py-[32px]">
      <div className="mx-auto w-full max-w-[1472px] px-4 sm:px-6 lg:px-0">
        <div className="grid grid-cols-1 gap-[16px] sm:grid-cols-2 lg:grid-cols-4">
          {features.map(({ title, description, iconBg, icon }) => (
            <div
              key={title}
              className="flex min-w-0 items-center gap-[16px] overflow-hidden rounded-[12px] bg-white p-[16px] shadow-sm transition-shadow duration-300 hover:shadow-md"
            >
              <span
                className={`flex size-[48px] shrink-0 items-center justify-center rounded-full ${iconBg}`}
              >
                {icon}
              </span>

              <div className="min-w-0">
                <h3 className="font-[family-name:var(--font-exo)] text-[14px] font-semibold leading-[20px] whitespace-nowrap text-[#1e2939]">
                  {title}
                </h3>
                <p className="font-[family-name:var(--font-exo)] text-[12px] font-medium leading-[16px] whitespace-nowrap text-[#6a7282]">
                  {description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
