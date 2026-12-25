import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, ProductStatus } from "../src/generated/prisma/client";

const databaseUrl = process.env.DIRECT_URL || process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("Set DIRECT_URL or DATABASE_URL before seeding.");
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: databaseUrl }),
});

function chooseVerifiedStoreAsset(
  name: string,
  brandName: string,
  categoryName: string,
): string {
  const normalizedName = name.toLowerCase();
  const normalizedBrand = brandName.toLowerCase();
  const normalizedCategory = categoryName.toLowerCase();

  if (normalizedBrand === "apple" && normalizedCategory.includes("phone")) {
    return "/gadgets/iphone18promax.svg";
  }
  if (normalizedName.includes("iphone") || normalizedName.includes("earpods")) {
    return "/gadgets/iphone18promax.svg";
  }
  if (normalizedCategory.includes("smartwatch") || normalizedName.includes("smart watch")) {
    return "/gadgets/clockwatch.svg";
  }
  if (
    normalizedCategory.includes("headphone") ||
    normalizedCategory.includes("earbud") ||
    normalizedName.includes("headset")
  ) {
    return normalizedBrand === "jbl" || normalizedName.includes("headphone")
      ? "/gadgets/jblhearphones.svg"
      : "/gadgets/oraimoearpods.svg";
  }
  if (normalizedCategory.includes("speaker")) {
    return "/gadgets/bt3.svg";
  }
  if (normalizedCategory.includes("gimbal") || normalizedName.includes("camera")) {
    return "/gadgets/drone.svg";
  }
  if (normalizedCategory.includes("computer") || normalizedName.includes("laptop")) {
    return "/gadgets/hplaptop.svg";
  }
  if (normalizedCategory.includes("charg") || normalizedCategory.includes("cable")) {
    return "/gadgets/allgadgets.svg";
  }
  if (normalizedCategory.includes("creator") || normalizedName.includes("microphone")) {
    return "/gadgets/projectors.svg";
  }
  return "/gadgets/allgadgets.svg";
}

const catalogue = [
  ["Apple iPhone 18 Pro Max 256GB Burgundy", "Apple", "Mobile phones", "291900", "https://cdn.cart.ke/01a2882a-d08a-79e0-a13f-ab24637c83a8/hd_thumb_jpeg/01a28f56-0b73-7a7c-bcff-a8f917cf9b2a.jpg?v=1797701236"],
  ["Apple iPhone 18 Pro 256GB Burgundy", "Apple", "Mobile phones", "257900", "https://cdn.cart.ke/01a2882a-d08a-79e0-a13f-ab24637c83a8/hd_thumb_jpeg/01a28f60-0497-7742-9d97-2d9bfde9a09d.jpg?v=1797701818"],
  ["Apple iPhone 17 Pro Max 256GB Cosmic Orange", "Apple", "Mobile phones", "293900", "https://cdn.cart.ke/01a2882a-d08a-79e0-a13f-ab24637c83a8/hd_thumb_jpeg/01a28f6b-1a95-79cc-9eba-7f08ee44aef4.jpg?v=1797702492"],
  ["Apple iPhone 17 Pro 256GB Deep Blue", "Apple", "Mobile phones", "226900", "https://cdn.cart.ke/01a2882a-d08a-79e0-a13f-ab24637c83a8/hd_thumb_jpeg/01a28f6e-a70f-773f-48f2070635b2.jpg?v=1797702725"],
  ["Apple iPhone 16 Pro Max 256GB", "Apple", "Mobile phones", "215900", "https://cdn.cart.ke/01a2882a-d08a-79e0-a13f-ab24637c83a8/hd_thumb_jpeg/01a28f7c-a0b8-75fa-be3a-ce99832866fd.jpg?v=1797703640"],
  ["Apple iPhone 16 128GB", "Apple", "Mobile phones", "151200", "https://cdn.cart.ke/01a2882a-d08a-79e0-a13f-ab24637c83a8/hd_thumb_jpeg/01a28f80-59e0-7a1a-9e96-f4b4d0e1a.jpg?v=1797703885"],
  ["Apple iPhone XR 128GB", "Apple", "Used smartphones", "31000", "https://cdn.cart.ke/catalog/e597447f-130c-49a6-bd2a-b236e265184f/0-thumb.jpeg?v=1784719750"],
  ["Apple iPhone 11 128GB", "Apple", "Used smartphones", "38000", "https://cdn.cart.ke/catalog/a5b3078f-6e4c-4f87-a939-5084816f871e/0-thumb.jpeg?v=1784719750"],
  ["Apple iPhone 12 64GB", "Apple", "Used smartphones", "36000", "https://cdn.cart.ke/catalog/70e7b158-055b-4785-ab98-73f79cc9b1f2/0-thumb.jpeg?v=1784719750"],
  ["Apple iPhone 13 128GB", "Apple", "Used smartphones", "64500", "https://cdn.cart.ke/catalog/c8ab39d8-ddf9-400e-a3b2-2ca086906452/0-thumb.jpeg?v=1784719750"],
  ["Apple iPhone 13 Pro 256GB", "Apple", "Used smartphones", "83000", "https://cdn.cart.ke/catalog/c8ab39d8-ddf9-400e-a3b2-2ca086906452/0-thumb.jpeg?v=1784719750"],
  ["YESIDO Wireless Charger DS28 Black", "Yesido", "Mobile accessories", "2875", "https://cdn.cart.ke/01a2882a-d08a-79e0-a13f-ab24637c83a8/hd_thumb_jpeg/01a2a300-0320-7dc1-8452-d7ade9e86ad0.jpg?v=1798031030"],
  ["YESIDO GaN Charger YC98 Black", "Yesido", "Chargers and cables", "2645", "https://cdn.cart.ke/01a2882a-d08a-79e0-a13f-ab24637c83a8/hd_thumb_jpeg/01a301-3269-7101-a13c-5e799f170634.jpg?v=1798031117"],
  ["YESIDO Super Fast Car Charger 50W Y64", "Yesido", "Chargers and cables", "1446", "https://cdn.cart.ke/01a2882a-d08a-79e0-a13f-ab24637c83a8/hd_thumb_jpeg/01a2a309-41b6-7e3e-afe3-c8861a981b2b.jpg?v=1798031735"],
  ["YESIDO Gimbal Stabilizer SF32 Pro", "Yesido", "Gimbals and camera accessories", "19820", "https://cdn.cart.ke/01a2882a-d08a-79e0-a13f-ab24637c83a8/hd_thumb_jpeg/01a2a30d-81f7-7531-9c33-f5c9f8f52829.jpg?v=1798031919"],
  ["YESIDO Keyboard Case KB34D", "Yesido", "Mobile accessories", "7704", "https://cdn.cart.ke/01a2882a-d08a-79e0-a13f-ab24637c83a8/hd_thumb_jpeg/01a2a313-33d1-7c3c-aab2-c7a2972f69c6.jpg?v=1798032984"],
  ["YESIDO 8-in-1 USB Docking Station HB27", "Yesido", "Computers and laptops", "12792", "https://cdn.cart.ke/01a2882a-d08a-79e0-a13f-ab24637c83a8/hd_thumb_jpeg/01a2a317-706b-7b08-a7965a222.jpg?v=1798032562"],
  ["YESIDO 65W Laptop Adapter CG11K", "Yesido", "Chargers and cables", "9342", "https://cdn.cart.ke/01a2882a-d08a-79e0-a13f-ab24637c83a8/hd_thumb_jpeg/01a2a32c-7246-bd43-9811-0ca5d7.jpg?v=1798093945"],
  ["HOCO Y42 Ultra Smart Watch", "Hoco", "Smartwatches", "10047", "https://cdn.cart.ke/01a2882a-d08a-79e0-a13f-ab24637c83a8/hd_thumb_jpeg/01a29545-e927-7273-a63c-19eb8c85f175.jpg?v=1797800840"],
  ["HOCO Y30 Smart Watch Sports Gold", "Hoco", "Smartwatches", "10047", "https://cdn.cart.ke/01a2882a-d08a-79e0-a13f-ab24637c83a8/hd_thumb_jpeg/01a2954b-88f2-7962-ab52-f1311bfebdc6.jpg?v=1797801093"],
  ["HOCO Y43 AMOLED Smart Watch Silver", "Hoco", "Smartwatches", "12792", "https://cdn.cart.ke/01a2882a-d08a-79e0-a13f-ab24637c83a8/hd_thumb_jpeg/01a29554-f250-7431-b40b-a7ad.jpg?v=1797801703"],
  ["JBL Charge 6 Speaker Red", "JBL", "Speakers", "33777", "https://cdn.cart.ke/01a2882a-d08a-79e0-a13f-ab24637c83a8/hd_thumb_jpeg/01a294c5-85dd-73d3-98b3-4cdf9b6007ad.jpg?v=1797792304"],
  ["JBL Flip 7 Speaker Black", "JBL", "Speakers", "24520", "https://cdn.cart.ke/01a2882a-d08a-79e0-a13f-ab24637c83a8/hd_thumb_jpeg/01a294d2-87a7-7f3f-b91e-1a6e099.jpg?v=1797793156"],
  ["JBL Tune 530BT Headphones Black", "JBL", "Headphones and headsets", "8796", "https://cdn.cart.ke/01a2882a-d08a-79e0-a13f-ab24637c83a8/hd_thumb_jpeg/01a294d6-85b4-7218-bed1-045657215b42.jpg?v=1797793418"],
  ["JBL Tune770 Bluetooth Headphones Black", "JBL", "Headphones and headsets", "14804", "https://cdn.cart.ke/01a2882a-d08a-79e0-a13f-ab24637c83a8/hd_thumb_jpeg/01a294da-f3ff-7244-939d-9ac9938eae77.jpg?v=1797793708"],
  ["JBL Boombox 4 Speaker Black", "JBL", "Speakers", "110571", "https://cdn.cart.ke/01a2882a-d08a-79e0-a13f-ab24637c83a8/hd_thumb_jpeg/01a294df-00b9-742b-88f5-d1e7f3817faf.jpg?v=1797793973"],
  ["Lenyes Smart Watch Nova Black", "Lenyes", "Smartwatches", "15667", "https://cdn.cart.ke/01a2882a-d08a-79e0-a13f-ab24637c83a8/hd_thumb_jpeg/01a29996-d865-7afb-ac8d-3ea597a12da8.jpg?v=1797873136"],
  ["Lenyes Wireless Headset Air 99", "Lenyes", "Wireless earbuds", "3593", "https://cdn.cart.ke/01a2882a-d08a-79e0-a13f-ab24637c83a8/hd_thumb_jpeg/01a2990a-528d-76ca-9935-7880d28c4e93.jpg?v=1797863992"],
  ["Lenyes Lavalier Microphone LM210", "Lenyes", "Creator equipment", "9917", "https://cdn.cart.ke/01a2882a-d08a-79e0-a13f-ab24637c83a8/hd_thumb_jpeg/01a299bb-9805-7283-9271-7580.jpg?v=1797875550"],
  ["Apple EarPods USB-C", "Apple", "Apple accessories", "4154", "https://cdn.cart.ke/01a2882a-d08a-79e0-a13f-ab24637c83a8/hd_thumb_jpeg/01a294c7-eae8-75fe-8825-583ce599660b.jpg?v=1797792461"],
  ["Apple 20W USB-C Power Adapter", "Apple", "Apple accessories", "5199", "https://cdn.cart.ke/01a2882a-d08a-79e0-a13f-ab24637c83a8/hd_thumb_jpeg/01a29487-e523-7706-a5e7-8a1ff4e9e1cb.jpg?v=1797788266"],
] as const;

async function main() {
  await prisma.$transaction(
    async (transaction) => {
      await transaction.inventoryLocation.upsert({
      where: { code: "MAIN-NAIROBI" },
      create: { code: "MAIN-NAIROBI", name: "Main Store - Kilimani", county: "Nairobi", isActive: true },
      update: { name: "Main Store - Kilimani", county: "Nairobi", isActive: true },
    });
    const location = await transaction.inventoryLocation.findUniqueOrThrow({
      where: { code: "MAIN-NAIROBI" },
    });

    for (const categoryName of [
      "Mobile phones",
      "New smartphones",
      "Used smartphones",
      "Mobile accessories",
      "Apple accessories",
      "Headphones and headsets",
      "Wireless earbuds",
      "Speakers",
      "Smartwatches",
      "Computers and laptops",
      "Tablets and e-readers",
      "Chargers and cables",
      "Creator equipment",
      "Gimbals and camera accessories",
    ]) {
      const slug = categoryName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
      await transaction.category.upsert({
        where: { slug },
        create: { slug, name: categoryName, isActive: true },
        update: { name: categoryName, isActive: true },
      });
    }

    for (const [name, brandName, categoryName, price, imageUrl] of catalogue) {
      void imageUrl;
      const verifiedImageUrl = chooseVerifiedStoreAsset(name, brandName, categoryName);
      const brandSlug = brandName.toLowerCase().replace(/[^a-z0-9]+/g, "-");
      const productSlug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
      const sku = `MAY-${productSlug.slice(0, 32).toUpperCase()}`;
      const categorySlug = categoryName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

      const brand = await transaction.brand.upsert({
        where: { slug: brandSlug },
        create: { slug: brandSlug, name: brandName, isActive: true },
        update: { name: brandName, isActive: true },
      });
      const category = await transaction.category.findUniqueOrThrow({ where: { slug: categorySlug } });

      const product = await transaction.product.upsert({
        where: { slug: productSlug },
        create: {
          slug: productSlug,
          name,
          description: `Verified Maydo Kenya catalogue listing: ${name}.`,
          status: ProductStatus.PUBLISHED,
          brandId: brand.id,
        },
        update: {
          name,
          description: `Verified Maydo Kenya catalogue listing: ${name}.`,
          status: ProductStatus.PUBLISHED,
          brandId: brand.id,
        },
      });

      await transaction.productCategory.upsert({
        where: { productId_categoryId: { productId: product.id, categoryId: category.id } },
        create: { productId: product.id, categoryId: category.id },
        update: {},
      });

      const variant = await transaction.productVariant.upsert({
        where: { sku },
        create: {
          productId: product.id,
          sku,
          name: "Standard",
          price,
          currency: "KES",
          isActive: true,
        },
        update: { name: "Standard", price, currency: "KES", isActive: true },
      });

      await transaction.productImage.upsert({
        where: { provider_publicId: { provider: "maydo-draft", publicId: `${productSlug}-primary` } },
        create: {
          productId: product.id,
          variantId: variant.id,
          provider: "maydo-draft",
          publicId: `${productSlug}-primary`,
          secureUrl: verifiedImageUrl,
          altText: name,
          isPrimary: true,
          position: 0,
        },
        update: { secureUrl: verifiedImageUrl, altText: name, variantId: variant.id, isPrimary: true, position: 0 },
      });

      await transaction.inventoryBalance.upsert({
        where: {
          variantId_locationId: {
            variantId: variant.id,
            locationId: location.id,
          },
        },
        create: {
          variantId: variant.id,
          locationId: location.id,
          onHandQuantity: 0,
          reservedQuantity: 0,
          reorderLevel: 5,
          stockConfirmed: false,
        },
        update: { reorderLevel: 5 },
      });
    }

    await transaction.storeSetting.upsert({
      where: { key: "store.business" },
      create: {
        key: "store.business",
        value: {
          name: "Maydo Kenya",
          address: "Adlife Plaza, Mezzanine Floor, Kilimani, Nairobi, Kenya",
          openingHours: {
            mondaySaturday: "9:30 AM to 9:00 PM",
            sunday: "9:30 AM to 8:00 PM",
          },
          deliveryScope: "Countrywide across Kenya",
          currency: "KES",
          mapsUrl: "https://maps.app.goo.gl/kiy5M5fPdmtqGWUs7",
          instagramUrl: "https://instagram.com/maydokenya",
          facebookUrl: "https://www.facebook.com/share",
          mpesaPaybill: "516600",
          mpesaAccount: "958556",
          whatsappNumber: "254717582998",
          whatsappDefaultGreeting: "Hello MAYDO, I would like assistance with your products.",
        },
      },
      update: {},
    });
  },
    { maxWait: 15_000, timeout: 120_000 },
  );
}

void main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
