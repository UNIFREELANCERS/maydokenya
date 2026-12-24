import { products, type Product } from "@/data/products";

export type CollectionCardData = {
  label: string;
  href: string;
  image: string;
};

export type CollectionPageData =
  | {
      kind: "catalog";
      title: string;
      eyebrow: string;
      description: string;
      image: string;
      category: Product["category"];
      productType?: Product["type"];
    }
  | {
      kind: "directory";
      title: string;
      eyebrow: string;
      description: string;
      image: string;
      items: CollectionCardData[];
    }
  | {
      kind: "image";
      title: string;
      eyebrow: string;
      description: string;
      image: string;
      availabilityMessage: string;
      browseHref: string;
      browseLabel: string;
    };

export type NavigationLinkData = {
  label: string;
  href: string;
};

export type NavigationItemData = NavigationLinkData & {
  children?: NavigationLinkData[];
};

const collectionHref = (slug: string) => `/collections/${slug}`;

const brandAssets = [
  { slug: "apple", label: "Apple", image: "/gadgets/iphone18promax.svg", group: "phones" },
  { slug: "samsung", label: "Samsung", image: "/gadgets/samsungphones.svg", group: "phones" },
  { slug: "redmi", label: "Redmi", image: "/gadgets/redmiphone.svg", group: "phones" },
  { slug: "hp", label: "HP", image: "/gadgets/hplaptop.svg", group: "computers" },
  { slug: "jbl", label: "JBL", image: "/gadgets/jblhearphones.svg", group: "audio" },
  { slug: "oraimo", label: "Oraimo", image: "/gadgets/oraimoearpods.svg", group: "audio" },
] as const;

const computerCollections = [
  { slug: "macbook-laptops", label: "MacBook laptops", image: "/gadgets/macbooklaptops.svg" },
  { slug: "hp-laptops", label: "HP laptops", image: "/gadgets/hplaptop.svg" },
  { slug: "desktop-computers", label: "Desktop computers", image: "/gadgets/desktop.svg" },
] as const;

const tabletCollections = [
  { slug: "tablets", label: "Tablets", image: "/gadgets/allgadgets.svg" },
  { slug: "e-readers", label: "E-Readers", image: "/gadgets/allgadgets.svg" },
] as const;

const audioCollectionOptions: {
  type: Product["type"];
  slug: string;
  label: string;
  image: string;
  description: string;
}[] = [
  {
    type: "Headphones",
    slug: "headphones",
    label: "Headphones",
    image: "/gadgets/jblhearphones.svg",
    description: "Explore headphones for music, calls and everyday listening.",
  },
  {
    type: "Earbuds",
    slug: "wireless-earbuds",
    label: "Wireless earbuds",
    image: "/gadgets/oraimoearpods.svg",
    description: "Browse compact wireless earbuds and listening essentials.",
  },
  {
    type: "Speaker",
    slug: "speakers",
    label: "Speakers",
    image: "/gadgets/bt3.svg",
    description: "Find portable speakers for music at home and on the go.",
  },
];

const availableAudioCollections = audioCollectionOptions.filter((option) =>
  products.some((product) => product.category === "Audio" && product.type === option.type),
);

const brandPages: Record<string, CollectionPageData> = {
  apple: {
    kind: "image",
    title: "Apple",
    eyebrow: "Shop by brand",
    description: "Explore Apple device imagery from the MAYDO collection.",
    image: "/gadgets/iphone18promax.svg",
    availabilityMessage: "Product listings for this collection are being prepared. Contact us for current availability.",
    browseHref: collectionHref("mobile-phones"),
    browseLabel: "Browse mobile phones",
  },
  samsung: {
    kind: "image",
    title: "Samsung",
    eyebrow: "Shop by brand",
    description: "Explore Samsung phone imagery from the MAYDO device collection.",
    image: "/gadgets/samsungphones.svg",
    availabilityMessage: "Product listings for this collection are being prepared. Contact us for current availability.",
    browseHref: collectionHref("mobile-phones"),
    browseLabel: "Browse mobile phones",
  },
  redmi: {
    kind: "image",
    title: "Redmi",
    eyebrow: "Shop by brand",
    description: "Explore Redmi phone imagery from the MAYDO device collection.",
    image: "/gadgets/redmiphone.svg",
    availabilityMessage: "Product listings for this collection are being prepared. Contact us for current availability.",
    browseHref: collectionHref("mobile-phones"),
    browseLabel: "Browse mobile phones",
  },
  hp: {
    kind: "image",
    title: "HP",
    eyebrow: "Shop by brand",
    description: "Explore HP computer imagery from the MAYDO device collection.",
    image: "/gadgets/hplaptop.svg",
    availabilityMessage: "Product listings for this collection are being prepared. Contact us for current availability.",
    browseHref: collectionHref("computers"),
    browseLabel: "Browse computers",
  },
  jbl: {
    kind: "image",
    title: "JBL",
    eyebrow: "Shop by brand",
    description: "Explore JBL audio imagery from the MAYDO collection.",
    image: "/gadgets/jblhearphones.svg",
    availabilityMessage: "Product listings for this collection are being prepared. Contact us for current availability.",
    browseHref: collectionHref("audio-music"),
    browseLabel: "Browse Audio & Music",
  },
  oraimo: {
    kind: "image",
    title: "Oraimo",
    eyebrow: "Shop by brand",
    description: "Explore Oraimo audio imagery from the MAYDO collection.",
    image: "/gadgets/oraimoearpods.svg",
    availabilityMessage: "Product listings for this collection are being prepared. Contact us for current availability.",
    browseHref: collectionHref("audio-music"),
    browseLabel: "Browse Audio & Music",
  },
};

const audioPages = availableAudioCollections.reduce<Record<string, CollectionPageData>>((pages, option) => {
  pages[option.slug] = {
    kind: "catalog",
    title: option.label,
    eyebrow: "Audio & Music",
    description: option.description,
    image: option.image,
    category: "Audio",
    productType: option.type,
  };
  return pages;
}, {});

const brandDirectoryItems = brandAssets.map(({ slug, label, image }) => ({
  label,
  href: collectionHref(slug),
  image,
}));

const computerDirectoryItems = computerCollections.map(({ slug, label, image }) => ({
  label,
  href: collectionHref(slug),
  image,
}));

const tabletDirectoryItems = tabletCollections.map(({ slug, label, image }) => ({
  label,
  href: collectionHref(slug),
  image,
}));

const phoneBrandLinks: NavigationLinkData[] = [
  { label: "iPhone", href: collectionHref("iphone") },
  { label: "Samsung phones", href: collectionHref("samsung-phones") },
  { label: "Redmi phones", href: collectionHref("redmi-phones") },
];

export const navigationItems: NavigationItemData[] = [
  { label: "Home", href: "/" },
  {
    label: "Shop By Brand",
    href: collectionHref("brands"),
    children: brandAssets.map(({ slug, label }) => ({ label, href: collectionHref(slug) })),
  },
  {
    label: "Mobile phones",
    href: collectionHref("mobile-phones"),
    children: phoneBrandLinks,
  },
  {
    label: "Computers",
    href: collectionHref("computers"),
    children: computerCollections.map(({ slug, label }) => ({ label, href: collectionHref(slug) })),
  },
  {
    label: "Audio & Music",
    href: collectionHref("audio-music"),
    children: availableAudioCollections.map(({ slug, label }) => ({ label, href: collectionHref(slug) })),
  },
  {
    label: "Tablets & E-Readers",
    href: collectionHref("tablets-e-readers"),
    children: tabletCollections.map(({ slug, label }) => ({ label, href: collectionHref(slug) })),
  },
  { label: "Contacts", href: "/contact" },
];

export const collectionPages: Record<string, CollectionPageData> = {
  brands: {
    kind: "directory",
    title: "Shop By Brand",
    eyebrow: "MAYDO brands",
    description: "Explore the brands represented in our product catalog and device imagery.",
    image: "/gadgets/allgadgets.svg",
    items: brandDirectoryItems,
  },
  "mobile-phones": {
    kind: "catalog",
    title: "Mobile phones",
    eyebrow: "Phones & tablets",
    description: "Browse mobile phones currently listed in the MAYDO catalog.",
    image: "/gadgets/redmiphone.svg",
    category: "Gadgets",
    productType: "Phone",
  },
  iphone: brandPages.apple,
  "samsung-phones": brandPages.samsung,
  "redmi-phones": brandPages.redmi,
  computers: {
    kind: "directory",
    title: "Computers",
    eyebrow: "Computing",
    description: "Explore the computer collections represented in our product imagery.",
    image: "/gadgets/desktop.svg",
    items: computerDirectoryItems,
  },
  "macbook-laptops": {
    kind: "image",
    title: "MacBook laptops",
    eyebrow: "Computers",
    description: "Explore MacBook laptop imagery from the MAYDO device collection.",
    image: "/gadgets/macbooklaptops.svg",
    availabilityMessage: "Product listings for this collection are being prepared. Contact us for current availability.",
    browseHref: "/contact",
    browseLabel: "Contact MAYDO",
  },
  "hp-laptops": brandPages.hp,
  "desktop-computers": {
    kind: "image",
    title: "Desktop computers",
    eyebrow: "Computers",
    description: "Explore desktop computer imagery from the MAYDO device collection.",
    image: "/gadgets/desktop.svg",
    availabilityMessage: "Product listings for this collection are being prepared. Contact us for current availability.",
    browseHref: "/contact",
    browseLabel: "Contact MAYDO",
  },
  "audio-music": {
    kind: "catalog",
    title: "Audio & Music",
    eyebrow: "Sound for every day",
    description: "Browse headphones, earbuds and speakers currently listed in the MAYDO audio catalog.",
    image: "/gadgets/jblhearphones.svg",
    category: "Audio",
  },
  ...audioPages,
  "tablets-e-readers": {
    kind: "directory",
    title: "Tablets & E-Readers",
    eyebrow: "Connected reading",
    description: "Explore the tablet and e-reader collections as product listings are prepared.",
    image: "/gadgets/allgadgets.svg",
    items: tabletDirectoryItems,
  },
  tablets: {
    kind: "image",
    title: "Tablets",
    eyebrow: "Tablets & E-Readers",
    description: "Explore the tablet collection.",
    image: "/gadgets/allgadgets.svg",
    availabilityMessage: "Tablet product listings and dedicated tablet imagery are not available yet. Contact us for current availability.",
    browseHref: "/contact",
    browseLabel: "Contact MAYDO",
  },
  "e-readers": {
    kind: "image",
    title: "E-Readers",
    eyebrow: "Tablets & E-Readers",
    description: "Explore the e-reader collection.",
    image: "/gadgets/allgadgets.svg",
    availabilityMessage: "E-reader product listings and dedicated e-reader imagery are not available yet. Contact us for current availability.",
    browseHref: "/contact",
    browseLabel: "Contact MAYDO",
  },
  ...brandPages,
};
