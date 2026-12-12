import Image from "next/image";
import ProductActions from "./ProductActions";
import ProductGallery from "./ProductGallery";

/**
 * ProductInfo is a Server Component: it owns the product data and renders the
 * static parts of the card. Interactivity lives in the two Client Components
 * below, which only receive serializable values.
 */
interface Product {
  category: string;
  brand: string;
  title: string;
  rating: number;
  reviews: number;
  /** Unit price in EGP. */
  price: number;
  description: string;
  /** Available stock, used as the maximum selectable quantity. */
  stock: number;
  images: string[];
}

export interface ProductInfoProps {
  category?: string;
  brand?: string;
  title?: string;
  rating?: number;
  reviews?: number;
  /** Unit price in EGP. */
  price?: number;
  description?: string;
  /** Available stock, used as the maximum selectable quantity. */
  stock?: number;
  images?: string[];
  /** Backend product id used by the cart and wishlist endpoints. */
  productId?: string;
}

export default function ProductInfo({
  category = "Women's Fashion",
  brand = "DeFacto",
  title = "Woman Shawl",
  rating = 4.8,
  reviews = 18,
  price = 149,
  description =
    "Material Polyester Blend Colour Name Multicolour Department Women",
  stock = 220,
  images = [
    "/product-info/images/woman-shawl-1.png",
    "/product-info/images/woman-shawl-main.png",
    "/product-info/images/woman-shawl-2.png",
    "/product-info/images/woman-shawl-main.png",
  ],
  productId,
}: ProductInfoProps) {
  const product: Product = {
    category,
    brand,
    title,
    rating,
    reviews,
    price,
    description,
    stock,
    images,
  };

  const stars = [
    "/product-info/icons/star-filled.svg",
    "/product-info/icons/star-filled.svg",
    "/product-info/icons/star-filled.svg",
    "/product-info/icons/star-filled.svg",
    "/product-info/icons/star-half.svg",
  ];

  const perks = [
    {
      icon: "/product-info/icons/truck.svg",
      title: "Fast Delivery",
      caption: "Nationwide shipping available",
    },
    {
      icon: "/product-info/icons/return.svg",
      title: "30 Days Return",
      caption: "Money back",
    },
    {
      icon: "/product-info/icons/shield.svg",
      title: "Secure Payment",
      caption: "100% Protected",
    },
  ];

  const cardShadow =
    "shadow-[0_1px_3px_0_rgba(0,0,0,0.1),0_1px_2px_-1px_rgba(0,0,0,0.1)]";

  const iconClass = "h-4 w-5 shrink-0";

  const formatPrice = (value: number) =>
    `${Number.isInteger(value) ? value : value.toFixed(2)} EGP`;

  return (
    <section className="py-6 w-full font-(family-name:--font-exo)">
      <div className="mx-auto w-full max-w-[1536px] px-4">
        <div className="flex w-full flex-col items-start gap-8 lg:flex-row">
          <ProductGallery images={product.images} title={product.title} />

          <div className="w-full min-w-0 lg:flex-1">
            <div
              className={`overflow-hidden rounded-[12px] bg-white lg:h-[776px] ${cardShadow}`}
            >
              <div className="p-6">
                <div className="flex flex-wrap items-start gap-2">
                  <div className="flex items-center rounded-full bg-[#f0fdf4] px-3 py-1.5">
                    <span className="text-[12px] leading-[16px] font-medium text-[#15803d]">
                      {product.category}
                    </span>
                  </div>
                  <div className="flex items-center rounded-full bg-[#f3f4f6] px-3 py-1.5">
                    <span className="text-[12px] leading-[16px] font-medium text-[#364153]">
                      {product.brand}
                    </span>
                  </div>
                </div>

                <h1 className="mt-4 text-[30px] leading-[36px] font-bold text-[#101828]">
                  {product.title}
                </h1>

                <div className="mt-3 flex items-center gap-3">
                  <div className="flex items-start pt-[3px] pb-[5px]">
                    {stars.map((star, index) => (
                      <Image
                        key={index}
                        src={star}
                        alt=""
                        width={20}
                        height={17}
                        unoptimized
                        className="h-4 w-5 shrink-0"
                      />
                    ))}
                  </div>
                  <span className="text-[14px] leading-[20px] font-medium text-[#4a5565]">
                    {product.rating} ({product.reviews} reviews)
                  </span>
                </div>

                <div className="mt-4 text-[30px] leading-[36px] font-bold text-[#101828]">
                  {formatPrice(product.price)}
                </div>

                <div className="mt-6 flex items-center">
                  <div className="flex items-center gap-1.5 rounded-full bg-[#f0fdf4] px-3 py-1.5">
                    <span className="size-2 shrink-0 rounded-full bg-[#00c950]" />
                    <span className="text-[14px] leading-[20px] font-medium text-[#008236]">
                      In Stock
                    </span>
                  </div>
                </div>

                <div className="mt-6 border-t border-[#f3f4f6] pt-5">
                  <p className="text-[16px] leading-[26px] font-medium text-[#4a5565]">
                    {product.description}
                  </p>
                </div>

                <ProductActions
                  productId={productId}
                  title={product.title}
                  price={product.price}
                  stock={product.stock}
                />

                <div className="mt-6 border-t border-[#f3f4f6] pt-6">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    {perks.map((perk) => (
                      <div
                        key={perk.title}
                        className="flex items-center gap-3"
                      >
                        <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#dcfce7]">
                          <Image
                            src={perk.icon}
                            alt=""
                            width={20}
                            height={16}
                            unoptimized
                            className={iconClass}
                          />
                        </div>
                        <div>
                          <h4 className="text-[14px] leading-[20px] font-medium text-[#101828]">
                            {perk.title}
                          </h4>
                          <p className="text-[12px] leading-[16px] font-medium text-[#6a7282]">
                            {perk.caption}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
