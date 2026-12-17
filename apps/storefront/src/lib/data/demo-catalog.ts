import type {
  Brand,
  Category,
  MerchandisingCollection,
  Product,
  ProductDetailsInfo,
  ProductImage,
  ProductSaleType,
  ProductVariant,
  WeightedProductConfig,
} from "../catalog/types";
import type { HomepageConfig } from "../homepage/types";

export const DEMO_CATALOG_NOTICE = "DEMONSTRATION_DATA_ONLY";

export interface PopularSearchPreset {
  query: string;
  label: { en: string; hi: string };
}

/**
 * Explicitly configured starter search presets (not derived from analytics).
 */
export const DEMO_POPULAR_SEARCHES: PopularSearchPreset[] = [
  { query: "milk", label: { en: "Milk (Doodh)", hi: "दूध" } },
  { query: "tomato", label: { en: "Tomatoes (Tamatar)", hi: "टमाटर" } },
  { query: "atta", label: { en: "Wheat Atta", hi: "आटा" } },
  { query: "rice", label: { en: "Basmati Rice", hi: "बासमती चावल" } },
  { query: "sugar", label: { en: "Sugar (Chini)", hi: "चीनी" } },
  { query: "tea", label: { en: "Leaf Tea (Chai)", hi: "चाय पत्ती" } },
];

export const DEMO_CATEGORIES: Category[] = [
  {
    slug: "fruits-vegetables",
    name: { en: "Fruits & Vegetables", hi: "फल और सब्ज़ियाँ" },
    description: {
      en: "Daily kitchen vegetables, seasonal fruits, and fresh herbs.",
      hi: "दैनिक रसोई सब्ज़ियाँ, मौसमी फल और ताज़ा हर्ब्स।",
    },
    image: {
      src: "/images/demo/categories/fruits-vegetables.png",
      alt: { en: "Fruits and vegetables", hi: "फल और सब्ज़ियाँ" },
      width: 240,
      height: 240,
    },
    subcategories: [
      {
        slug: "fresh-vegetables",
        name: { en: "Fresh Vegetables", hi: "ताज़ा सब्ज़ियाँ" },
        parentSlug: "fruits-vegetables",
        order: 1,
      },
      {
        slug: "fresh-fruits",
        name: { en: "Fresh Fruits", hi: "ताज़ा फल" },
        parentSlug: "fruits-vegetables",
        order: 2,
      },
      {
        slug: "herbs-seasonings",
        name: { en: "Herbs & Seasonings", hi: "हर्ब्स और धनिया" },
        parentSlug: "fruits-vegetables",
        order: 3,
      },
    ],
    visible: true,
    order: 1,
  },
  {
    slug: "dairy-breakfast",
    name: { en: "Dairy & Breakfast", hi: "डेयरी और नाश्ता" },
    description: {
      en: "Fresh milk, curd, paneer, butter, and morning breakfast staples.",
      hi: "ताज़ा दूध, दही, पनीर, मक्खन और सुबह के नाश्ते की सामग्री।",
    },
    image: {
      src: "/images/demo/categories/dairy-breakfast.png",
      alt: { en: "Dairy and breakfast", hi: "डेयरी और नाश्ता" },
      width: 240,
      height: 240,
    },
    subcategories: [
      {
        slug: "milk-curd",
        name: { en: "Milk & Curd", hi: "दूध और दही" },
        parentSlug: "dairy-breakfast",
        order: 1,
      },
      {
        slug: "paneer-butter",
        name: { en: "Paneer & Butter", hi: "पनीर और मक्खन" },
        parentSlug: "dairy-breakfast",
        order: 2,
      },
      {
        slug: "breakfast-cereals",
        name: { en: "Breakfast & Oats", hi: "नाश्ता और ओट्स" },
        parentSlug: "dairy-breakfast",
        order: 3,
      },
    ],
    visible: true,
    order: 2,
  },
  {
    slug: "atta-rice-dal",
    name: { en: "Atta, Rice & Dal", hi: "आटा, चावल और दाल" },
    description: {
      en: "Whole wheat flour, aged basmati rice, pulses, and sugar.",
      hi: "गेहूँ का आटा, बासमती चावल, दालें और चीनी।",
    },
    image: {
      src: "/images/demo/categories/atta-rice-dal.png",
      alt: { en: "Atta, rice and dal", hi: "आटा, चावल और दाल" },
      width: 240,
      height: 240,
    },
    subcategories: [
      {
        slug: "atta-flour",
        name: { en: "Atta & Flours", hi: "आटा" },
        parentSlug: "atta-rice-dal",
        order: 1,
      },
      {
        slug: "rice-sugar",
        name: { en: "Rice & Sugar", hi: "चावल और चीनी" },
        parentSlug: "atta-rice-dal",
        order: 2,
      },
      {
        slug: "dal-pulses",
        name: { en: "Dal & Pulses", hi: "दाल और दलहन" },
        parentSlug: "atta-rice-dal",
        order: 3,
      },
    ],
    visible: true,
    order: 3,
  },
  {
    slug: "oil-ghee-masala",
    name: { en: "Oil, Ghee & Masala", hi: "तेल, घी और मसाले" },
    description: {
      en: "Cooking oils, cow ghee, whole spices, turmeric, and salt.",
      hi: "खाना पकाने का तेल, शुद्ध घी, साबुत मसाले और नमक।",
    },
    image: {
      src: "/images/demo/categories/oil-ghee-masala.png",
      alt: { en: "Oil, ghee and masala", hi: "तेल, घी और मसाले" },
      width: 240,
      height: 240,
    },
    subcategories: [
      {
        slug: "cooking-oil-ghee",
        name: { en: "Cooking Oil & Ghee", hi: "तेल और घी" },
        parentSlug: "oil-ghee-masala",
        order: 1,
      },
      {
        slug: "spices-salt",
        name: { en: "Spices & Salt", hi: "मसाले और नमक" },
        parentSlug: "oil-ghee-masala",
        order: 2,
      },
    ],
    visible: true,
    order: 4,
  },
  {
    slug: "snacks-biscuits",
    name: { en: "Snacks & Biscuits", hi: "नमकीन और बिस्कुट" },
    description: {
      en: "Potato chips, besan bhujia, roasted nuts, and biscuits.",
      hi: "चिप्स, बेसन भुजिया, मूंगफली और बिस्कुट।",
    },
    image: {
      src: "/images/demo/categories/snacks-biscuits.png",
      alt: { en: "Snacks and biscuits", hi: "नमकीन और बिस्कुट" },
      width: 240,
      height: 240,
    },
    subcategories: [
      {
        slug: "chips-namkeen",
        name: { en: "Chips & Namkeen", hi: "चिप्स और नमकीन" },
        parentSlug: "snacks-biscuits",
        order: 1,
      },
      {
        slug: "biscuits-crackers",
        name: { en: "Biscuits & Crackers", hi: "बिस्कुट और क्रैकर्स" },
        parentSlug: "snacks-biscuits",
        order: 2,
      },
    ],
    visible: true,
    order: 5,
  },
  {
    slug: "cold-drinks-juices",
    name: { en: "Cold Drinks & Juices", hi: "कोल्ड ड्रिंक्स और जूस" },
    description: {
      en: "Fruit juices, coconut water, and sparkling refreshments.",
      hi: "फ्रूट जूस, नारियल पानी और ठंडे पेय।",
    },
    image: {
      src: "/images/demo/categories/cold-drinks-juices.png",
      alt: { en: "Cold drinks and juices", hi: "कोल्ड ड्रिंक्स और जूस" },
      width: 240,
      height: 240,
    },
    subcategories: [
      {
        slug: "fruit-juices",
        name: {
          en: "Fruit Juices & Coconut Water",
          hi: "फ्रूट जूस और नारियल पानी",
        },
        parentSlug: "cold-drinks-juices",
        order: 1,
      },
      {
        slug: "sodas-refreshers",
        name: { en: "Sodas & Refreshers", hi: "सोडा और रिफ़्रेशर" },
        parentSlug: "cold-drinks-juices",
        order: 2,
      },
    ],
    visible: true,
    order: 6,
  },
  {
    slug: "tea-coffee",
    name: { en: "Tea & Coffee", hi: "चाय और कॉफ़ी" },
    description: {
      en: "Assam leaf tea, masala chai blends, green tea, and coffee.",
      hi: "असम चाय पत्ती, मसाला चाय, ग्रीन टी और कॉफ़ी।",
    },
    image: {
      src: "/images/demo/categories/tea-coffee.png",
      alt: { en: "Tea and coffee", hi: "चाय और कॉफ़ी" },
      width: 240,
      height: 240,
    },
    subcategories: [
      {
        slug: "tea-blends",
        name: { en: "Tea & Green Tea", hi: "चाय और ग्रीन टी" },
        parentSlug: "tea-coffee",
        order: 1,
      },
      {
        slug: "coffee",
        name: { en: "Instant Coffee", hi: "कॉफ़ी" },
        parentSlug: "tea-coffee",
        order: 2,
      },
    ],
    visible: true,
    order: 7,
  },
  {
    slug: "bakery",
    name: { en: "Bakery", hi: "बेकरी" },
    description: {
      en: "Sandwich breads, bakery pav, and crispy tea-time rusks.",
      hi: "सैंडविच ब्रेड, बेकरी पाव और क्रिस्पी रस्क।",
    },
    image: {
      src: "/images/demo/categories/bakery.png",
      alt: { en: "Bakery items", hi: "बेकरी उत्पाद" },
      width: 240,
      height: 240,
    },
    subcategories: [
      {
        slug: "breads-buns",
        name: { en: "Breads & Pav", hi: "ब्रेड और पाव" },
        parentSlug: "bakery",
        order: 1,
      },
      {
        slug: "rusk-toast",
        name: { en: "Rusk & Toast", hi: "रस्क और टोस्ट" },
        parentSlug: "bakery",
        order: 2,
      },
    ],
    visible: true,
    order: 8,
  },
  {
    slug: "personal-care",
    name: { en: "Personal Care", hi: "पर्सनल केयर" },
    description: {
      en: "Everyday bath soaps, shampoo, oral care, and handwash.",
      hi: "स्नान साबुन, शैम्पू, टूथपेस्ट और हैंडवॉश।",
    },
    image: {
      src: "/images/demo/categories/personal-care.png",
      alt: { en: "Personal care", hi: "पर्सनल केयर" },
      width: 240,
      height: 240,
    },
    subcategories: [
      {
        slug: "bath-hair",
        name: { en: "Bath, Hair & Handwash", hi: "साबुन, शैम्पू और हैंडवॉश" },
        parentSlug: "personal-care",
        order: 1,
      },
      {
        slug: "oral-care",
        name: { en: "Oral Care", hi: "ओरल केयर" },
        parentSlug: "personal-care",
        order: 2,
      },
    ],
    visible: true,
    order: 9,
  },
  {
    slug: "household-essentials",
    name: { en: "Household Essentials", hi: "घरेलू सामान" },
    description: {
      en: "Kitchen tissues, trash bags, food foil, and AA batteries.",
      hi: "किचन पेपर, कचरा बैग, फ़ॉइल और बैटरी।",
    },
    image: {
      src: "/images/demo/categories/household-essentials.png",
      alt: { en: "Household essentials", hi: "घरेलू सामान" },
      width: 240,
      height: 240,
    },
    subcategories: [
      {
        slug: "kitchen-wraps",
        name: { en: "Paper & Wraps", hi: "किचन पेपर और रैप" },
        parentSlug: "household-essentials",
        order: 1,
      },
      {
        slug: "batteries-utility",
        name: { en: "Batteries & Utility", hi: "बैटरी और उपयोगिता" },
        parentSlug: "household-essentials",
        order: 2,
      },
    ],
    visible: true,
    order: 10,
  },
  {
    slug: "baby-care",
    name: { en: "Baby Care", hi: "बेबी केयर" },
    description: {
      en: "Gentle wipes, tear-free body wash, and soft diapers.",
      hi: "बेबी वाइप्स, बॉडी वॉश और डायपर।",
    },
    image: {
      src: "/images/demo/categories/baby-care.png",
      alt: { en: "Baby care", hi: "बेबी केयर" },
      width: 240,
      height: 240,
    },
    subcategories: [
      {
        slug: "wipes-wash",
        name: { en: "Wipes & Bath Wash", hi: "वाइप्स और वॉश" },
        parentSlug: "baby-care",
        order: 1,
      },
      {
        slug: "diapers",
        name: { en: "Baby Diapers", hi: "बेबी डायपर" },
        parentSlug: "baby-care",
        order: 2,
      },
    ],
    visible: true,
    order: 11,
  },
  {
    slug: "cleaning-supplies",
    name: { en: "Cleaning Supplies", hi: "सफ़ाई उत्पाद" },
    description: {
      en: "Dishwash gel, liquid laundry detergent, and floor cleaner.",
      hi: "डिशवॉश जेल, लॉन्ड्री डिटर्जेंट और फ़्लोर क्लीनर।",
    },
    image: {
      src: "/images/demo/categories/cleaning-supplies.png",
      alt: { en: "Cleaning supplies", hi: "सफ़ाई उत्पाद" },
      width: 240,
      height: 240,
    },
    subcategories: [
      {
        slug: "dishwash-floor",
        name: { en: "Dishwash & Floor Cleaners", hi: "डिशवॉश और फ़्लोर क्लीनर" },
        parentSlug: "cleaning-supplies",
        order: 1,
      },
      {
        slug: "laundry-care",
        name: { en: "Laundry Care", hi: "लॉन्ड्री केयर" },
        parentSlug: "cleaning-supplies",
        order: 2,
      },
    ],
    visible: true,
    order: 12,
  },
];

export const DEMO_BRANDS: Brand[] = [
  {
    slug: "harvest-gold",
    name: "Harvest Gold (Demo)",
    logo: {
      src: "/images/demo/brands/harvest-gold.png",
      alt: { en: "Harvest Gold demonstration brand" },
      width: 240,
      height: 140,
    },
    visible: true,
  },
  {
    slug: "farm-fresh",
    name: "FarmFresh (Demo)",
    logo: {
      src: "/images/demo/brands/farm-fresh.png",
      alt: { en: "FarmFresh demonstration brand" },
      width: 240,
      height: 140,
    },
    visible: true,
  },
  {
    slug: "pure-dairy",
    name: "PureDairy (Demo)",
    logo: {
      src: "/images/demo/brands/pure-dairy.png",
      alt: { en: "PureDairy demonstration brand" },
      width: 240,
      height: 140,
    },
    visible: true,
  },
  {
    slug: "spice-craft",
    name: "SpiceCraft (Demo)",
    logo: {
      src: "/images/demo/brands/spice-craft.png",
      alt: { en: "SpiceCraft demonstration brand" },
      width: 240,
      height: 140,
    },
    visible: true,
  },
  {
    slug: "crunch-bite",
    name: "CrunchBite (Demo)",
    logo: {
      src: "/images/demo/brands/crunch-bite.png",
      alt: { en: "CrunchBite demonstration brand" },
      width: 240,
      height: 140,
    },
    visible: true,
  },
  {
    slug: "aqua-sip",
    name: "AquaSip (Demo)",
    logo: {
      src: "/images/demo/brands/aqua-sip.png",
      alt: { en: "AquaSip demonstration brand" },
      width: 240,
      height: 140,
    },
    visible: true,
  },
  {
    slug: "brew-leaf",
    name: "BrewLeaf (Demo)",
    logo: {
      src: "/images/demo/brands/brew-leaf.png",
      alt: { en: "BrewLeaf demonstration brand" },
      width: 240,
      height: 140,
    },
    visible: true,
  },
  {
    slug: "clean-home",
    name: "CleanHome (Demo)",
    logo: {
      src: "/images/demo/brands/clean-home.png",
      alt: { en: "CleanHome demonstration brand" },
      width: 240,
      height: 140,
    },
    visible: true,
  },
];

interface SeedProductSpec {
  id: string;
  slug: string;
  en: string;
  hi: string;
  brandSlug: string;
  brandName: string;
  categorySlug: string;
  unit: string;
  price: number;
  mrp?: number;
  altUnit?: { unit: string; price: number; mrp?: number };
  inStock?: boolean;
  lowStock?: boolean;
  bestSeller?: boolean;
  dailyDeal?: boolean;
  badgeEn?: string;
  badgeHi?: string;
}

const PRODUCT_SEEDS: SeedProductSpec[] = [
  // Fruits & Vegetables (5)
  {
    id: "p-01",
    slug: "fresh-red-tomatoes",
    en: "Fresh Red Tomatoes",
    hi: "ताज़ा लाल टमाटर",
    brandSlug: "farm-fresh",
    brandName: "FarmFresh",
    categorySlug: "fruits-vegetables",
    unit: "500 g",
    price: 2800,
    mrp: 3500,
    altUnit: { unit: "1 kg", price: 5400, mrp: 6800 },
    bestSeller: true,
    dailyDeal: true,
    badgeEn: "Fresh Pick",
    badgeHi: "ताज़ा",
  },
  {
    id: "p-02",
    slug: "red-onions",
    en: "Red Onions",
    hi: "लाल प्याज़",
    brandSlug: "farm-fresh",
    brandName: "FarmFresh",
    categorySlug: "fruits-vegetables",
    unit: "1 kg",
    price: 4200,
    mrp: 5000,
    altUnit: { unit: "2 kg", price: 8200, mrp: 9800 },
    bestSeller: true,
  },
  {
    id: "p-03",
    slug: "baby-potatoes",
    en: "Table Potatoes",
    hi: "आलू",
    brandSlug: "farm-fresh",
    brandName: "FarmFresh",
    categorySlug: "fruits-vegetables",
    unit: "1 kg",
    price: 3400,
    dailyDeal: true,
  },
  {
    id: "p-04",
    slug: "robusta-bananas",
    en: "Robusta Bananas",
    hi: "केले",
    brandSlug: "farm-fresh",
    brandName: "FarmFresh",
    categorySlug: "fruits-vegetables",
    unit: "6 pcs",
    price: 3800,
    mrp: 4500,
  },
  {
    id: "p-05",
    slug: "fresh-coriander-bunch",
    en: "Fresh Coriander Bunch",
    hi: "हरा धनिया",
    brandSlug: "farm-fresh",
    brandName: "FarmFresh",
    categorySlug: "fruits-vegetables",
    unit: "100 g",
    price: 1500,
    inStock: false,
  },

  // Dairy & Breakfast (5)
  {
    id: "p-06",
    slug: "toned-fresh-milk",
    en: "Toned Fresh Milk",
    hi: "टोंड ताज़ा दूध",
    brandSlug: "pure-dairy",
    brandName: "PureDairy",
    categorySlug: "dairy-breakfast",
    unit: "500 ml",
    price: 2800,
    altUnit: { unit: "1 L", price: 5400 },
    bestSeller: true,
  },
  {
    id: "p-07",
    slug: "fresh-malai-paneer",
    en: "Fresh Malai Paneer",
    hi: "मलाई पनीर",
    brandSlug: "pure-dairy",
    brandName: "PureDairy",
    categorySlug: "dairy-breakfast",
    unit: "200 g",
    price: 8900,
    mrp: 9900,
    bestSeller: true,
    dailyDeal: true,
  },
  {
    id: "p-08",
    slug: "salted-table-butter",
    en: "Salted Table Butter",
    hi: "मक्खन",
    brandSlug: "pure-dairy",
    brandName: "PureDairy",
    categorySlug: "dairy-breakfast",
    unit: "100 g",
    price: 5600,
    mrp: 6000,
  },
  {
    id: "p-09",
    slug: "classic-dahi-cup",
    en: "Classic Curd (Dahi)",
    hi: "दही",
    brandSlug: "pure-dairy",
    brandName: "PureDairy",
    categorySlug: "dairy-breakfast",
    unit: "400 g",
    price: 3600,
  },
  {
    id: "p-10",
    slug: "rolled-breakfast-oats",
    en: "Rolled Breakfast Oats",
    hi: "रोल्ड ओट्स",
    brandSlug: "harvest-gold",
    brandName: "Harvest Gold",
    categorySlug: "dairy-breakfast",
    unit: "500 g",
    price: 11500,
    mrp: 13500,
    dailyDeal: true,
  },

  // Atta, Rice & Dal (5)
  {
    id: "p-11",
    slug: "chakki-fresh-wheat-atta",
    en: "Chakki Fresh Whole Wheat Atta",
    hi: "चक्की ताज़ा आटा",
    brandSlug: "harvest-gold",
    brandName: "Harvest Gold",
    categorySlug: "atta-rice-dal",
    unit: "5 kg",
    price: 23500,
    mrp: 26500,
    altUnit: { unit: "10 kg", price: 45500, mrp: 51500 },
    bestSeller: true,
  },
  {
    id: "p-12",
    slug: "aged-basmati-rice",
    en: "Aged Long-Grain Basmati Rice",
    hi: "बासमती चावल",
    brandSlug: "harvest-gold",
    brandName: "Harvest Gold",
    categorySlug: "atta-rice-dal",
    unit: "1 kg",
    price: 13900,
    mrp: 16000,
    altUnit: { unit: "5 kg", price: 66500, mrp: 77500 },
    bestSeller: true,
    dailyDeal: true,
  },
  {
    id: "p-13",
    slug: "unpolished-toor-dal",
    en: "Unpolished Toor Dal",
    hi: "अरहर / तूर दाल",
    brandSlug: "harvest-gold",
    brandName: "Harvest Gold",
    categorySlug: "atta-rice-dal",
    unit: "1 kg",
    price: 16800,
    mrp: 18500,
  },
  {
    id: "p-14",
    slug: "yellow-moong-dal",
    en: "Split Yellow Moong Dal",
    hi: "पीली मूंग दाल",
    brandSlug: "harvest-gold",
    brandName: "Harvest Gold",
    categorySlug: "atta-rice-dal",
    unit: "500 g",
    price: 7900,
    mrp: 8900,
  },
  {
    id: "p-15",
    slug: "refined-white-sugar",
    en: "Refined White Sugar (Chini)",
    hi: "शुद्ध चीनी",
    brandSlug: "harvest-gold",
    brandName: "Harvest Gold",
    categorySlug: "atta-rice-dal",
    unit: "1 kg",
    price: 4800,
    mrp: 5500,
    lowStock: true,
  },

  // Oil, Ghee & Masala (5)
  {
    id: "p-16",
    slug: "refined-sunflower-oil",
    en: "Refined Sunflower Oil Pouch",
    hi: "सनफ्लावर कुकिंग ऑयल",
    brandSlug: "spice-craft",
    brandName: "SpiceCraft",
    categorySlug: "oil-ghee-masala",
    unit: "1 L",
    price: 14500,
    mrp: 16500,
    bestSeller: true,
  },
  {
    id: "p-17",
    slug: "pure-cow-ghee-jar",
    en: "Pure Cow Ghee Jar",
    hi: "शुद्ध गाय का घी",
    brandSlug: "pure-dairy",
    brandName: "PureDairy",
    categorySlug: "oil-ghee-masala",
    unit: "500 ml",
    price: 32500,
    mrp: 36000,
    dailyDeal: true,
  },
  {
    id: "p-18",
    slug: "kashmiri-turmeric-powder",
    en: "Ground Turmeric Powder",
    hi: "हल्दी पाउडर",
    brandSlug: "spice-craft",
    brandName: "SpiceCraft",
    categorySlug: "oil-ghee-masala",
    unit: "200 g",
    price: 5400,
    mrp: 6200,
  },
  {
    id: "p-19",
    slug: "roasted-cumin-seeds",
    en: "Whole Cumin Seeds (Jeera)",
    hi: "साबुत जीरा",
    brandSlug: "spice-craft",
    brandName: "SpiceCraft",
    categorySlug: "oil-ghee-masala",
    unit: "100 g",
    price: 6200,
  },
  {
    id: "p-20",
    slug: "iodized-cooking-salt",
    en: "Iodized Cooking Salt",
    hi: "आयोडीन नमक",
    brandSlug: "spice-craft",
    brandName: "SpiceCraft",
    categorySlug: "oil-ghee-masala",
    unit: "1 kg",
    price: 2400,
    mrp: 2800,
  },

  // Snacks & Biscuits (5)
  {
    id: "p-21",
    slug: "classic-salted-potato-chips",
    en: "Classic Salted Potato Chips",
    hi: "क्लासिक नमकीन चिप्स",
    brandSlug: "crunch-bite",
    brandName: "CrunchBite",
    categorySlug: "snacks-biscuits",
    unit: "90 g",
    price: 2000,
    bestSeller: true,
  },
  {
    id: "p-22",
    slug: "butter-digestive-biscuits",
    en: "Whole Wheat Digestive Biscuits",
    hi: "डाइजेस्टिव बिस्कुट",
    brandSlug: "crunch-bite",
    brandName: "CrunchBite",
    categorySlug: "snacks-biscuits",
    unit: "250 g",
    price: 4500,
    mrp: 5200,
    dailyDeal: true,
  },
  {
    id: "p-23",
    slug: "crispy-besan-bhujia",
    en: "Crispy Besan Bhujia",
    hi: "बेसन भुजिया",
    brandSlug: "crunch-bite",
    brandName: "CrunchBite",
    categorySlug: "snacks-biscuits",
    unit: "200 g",
    price: 5200,
    mrp: 6000,
  },
  {
    id: "p-24",
    slug: "roasted-salted-peanuts",
    en: "Roasted Salted Peanuts",
    hi: "भुनी मूंगफली",
    brandSlug: "crunch-bite",
    brandName: "CrunchBite",
    categorySlug: "snacks-biscuits",
    unit: "150 g",
    price: 4400,
  },
  {
    id: "p-25",
    slug: "masala-cream-crackers",
    en: "Jeera Cream Crackers",
    hi: "जीरा क्रैकर्स",
    brandSlug: "crunch-bite",
    brandName: "CrunchBite",
    categorySlug: "snacks-biscuits",
    unit: "200 g",
    price: 3500,
    inStock: false,
  },

  // Cold Drinks & Juices (4)
  {
    id: "p-26",
    slug: "mixed-fruit-nectar",
    en: "Mixed Fruit Juice Pack",
    hi: "मिक्स्ड फ्रूट जूस",
    brandSlug: "aqua-sip",
    brandName: "AquaSip",
    categorySlug: "cold-drinks-juices",
    unit: "1 L",
    price: 9900,
    mrp: 12000,
    dailyDeal: true,
  },
  {
    id: "p-27",
    slug: "sparkling-lime-soda",
    en: "Sparkling Lime Drink",
    hi: "नींबू सोडा",
    brandSlug: "aqua-sip",
    brandName: "AquaSip",
    categorySlug: "cold-drinks-juices",
    unit: "750 ml",
    price: 4000,
  },
  {
    id: "p-28",
    slug: "natural-coconut-water",
    en: "Tender Coconut Water",
    hi: "नारियल पानी",
    brandSlug: "aqua-sip",
    brandName: "AquaSip",
    categorySlug: "cold-drinks-juices",
    unit: "200 ml",
    price: 3800,
    mrp: 4500,
  },
  {
    id: "p-29",
    slug: "mango-pulp-drink",
    en: "Alphonso Mango Drink",
    hi: "आम रस पेय",
    brandSlug: "aqua-sip",
    brandName: "AquaSip",
    categorySlug: "cold-drinks-juices",
    unit: "1 L",
    price: 8500,
    mrp: 9900,
  },

  // Tea & Coffee (4)
  {
    id: "p-30",
    slug: "assam-ctc-leaf-tea",
    en: "Assam CTC Leaf Tea",
    hi: "असम चाय पत्ती",
    brandSlug: "brew-leaf",
    brandName: "BrewLeaf",
    categorySlug: "tea-coffee",
    unit: "500 g",
    price: 21500,
    mrp: 24500,
    bestSeller: true,
  },
  {
    id: "p-31",
    slug: "instant-filter-coffee",
    en: "Rich Roast Instant Coffee",
    hi: "इंस्टेंट कॉफ़ी",
    brandSlug: "brew-leaf",
    brandName: "BrewLeaf",
    categorySlug: "tea-coffee",
    unit: "100 g",
    price: 19500,
    mrp: 22500,
    dailyDeal: true,
  },
  {
    id: "p-32",
    slug: "tulsi-green-tea-bags",
    en: "Tulsi Green Tea (25 Bags)",
    hi: "तुलसी ग्रीन टी",
    brandSlug: "brew-leaf",
    brandName: "BrewLeaf",
    categorySlug: "tea-coffee",
    unit: "25 bags",
    price: 13500,
    mrp: 15500,
  },
  {
    id: "p-33",
    slug: "cardamom-masala-chai",
    en: "Cardamom Masala Tea",
    hi: "इलायची मसाला चाय",
    brandSlug: "brew-leaf",
    brandName: "BrewLeaf",
    categorySlug: "tea-coffee",
    unit: "250 g",
    price: 12000,
  },

  // Bakery (3)
  {
    id: "p-34",
    slug: "whole-wheat-sandwich-bread",
    en: "Whole Wheat Sandwich Bread",
    hi: "होल व्हीट ब्रेड",
    brandSlug: "harvest-gold",
    brandName: "Harvest Gold",
    categorySlug: "bakery",
    unit: "400 g",
    price: 4500,
    bestSeller: true,
  },
  {
    id: "p-35",
    slug: "crispy-milk-rusk",
    en: "Crispy Milk Rusk",
    hi: "मिल्क रस्क",
    brandSlug: "harvest-gold",
    brandName: "Harvest Gold",
    categorySlug: "bakery",
    unit: "300 g",
    price: 5000,
    mrp: 5800,
  },
  {
    id: "p-36",
    slug: "soft-pav-buns",
    en: "Soft Bakery Pav (6 pcs)",
    hi: "ताज़ा पाव",
    brandSlug: "harvest-gold",
    brandName: "Harvest Gold",
    categorySlug: "bakery",
    unit: "6 pcs",
    price: 3200,
  },

  // Personal Care (4)
  {
    id: "p-37",
    slug: "herbal-bath-soap-pack",
    en: "Herbal Moisturizing Soap (3 Pack)",
    hi: "हर्बल स्नान साबुन",
    brandSlug: "clean-home",
    brandName: "CleanHome",
    categorySlug: "personal-care",
    unit: "3 x 100 g",
    price: 11200,
    mrp: 12900,
  },
  {
    id: "p-38",
    slug: "mild-daily-shampoo",
    en: "Mild Daily Care Shampoo",
    hi: "दैनिक शैम्पू",
    brandSlug: "clean-home",
    brandName: "CleanHome",
    categorySlug: "personal-care",
    unit: "340 ml",
    price: 21000,
    mrp: 24900,
    dailyDeal: true,
  },
  {
    id: "p-39",
    slug: "mint-fresh-toothpaste",
    en: "Mint Fresh Toothpaste",
    hi: "मिंट टूथपेस्ट",
    brandSlug: "clean-home",
    brandName: "CleanHome",
    categorySlug: "personal-care",
    unit: "150 g",
    price: 8900,
    mrp: 9800,
  },
  {
    id: "p-40",
    slug: "aloe-handwash-refill",
    en: "Aloe Liquid Handwash Refill",
    hi: "हैंडवॉश रिफ़िल",
    brandSlug: "clean-home",
    brandName: "CleanHome",
    categorySlug: "personal-care",
    unit: "750 ml",
    price: 10900,
    mrp: 13500,
  },

  // Household Essentials (4)
  {
    id: "p-41",
    slug: "biodegradable-garbage-bags",
    en: "Medium Trash Bags (30 pcs)",
    hi: "कचरा बैग",
    brandSlug: "clean-home",
    brandName: "CleanHome",
    categorySlug: "household-essentials",
    unit: "30 pcs",
    price: 7900,
    mrp: 9500,
  },
  {
    id: "p-42",
    slug: "kitchen-paper-towel-rolls",
    en: "Absorbent Kitchen Tissue (2 Rolls)",
    hi: "किचन पेपर रोल",
    brandSlug: "clean-home",
    brandName: "CleanHome",
    categorySlug: "household-essentials",
    unit: "2 rolls",
    price: 12500,
    mrp: 14500,
  },
  {
    id: "p-43",
    slug: "food-grade-aluminium-foil",
    en: "Food Wrap Foil Roll",
    hi: "फ़ूड रैप फ़ॉइल",
    brandSlug: "clean-home",
    brandName: "CleanHome",
    categorySlug: "household-essentials",
    unit: "9 m",
    price: 6900,
  },
  {
    id: "p-44",
    slug: "alkaline-aa-batteries",
    en: "Alkaline AA Batteries (4 Pack)",
    hi: "AA बैटरी पैक",
    brandSlug: "clean-home",
    brandName: "CleanHome",
    categorySlug: "household-essentials",
    unit: "4 pcs",
    price: 14000,
    mrp: 16000,
  },

  // Baby Care (3)
  {
    id: "p-45",
    slug: "gentle-baby-wipes",
    en: "Unscented Baby Wipes (72 pcs)",
    hi: "बेबी वाइप्स",
    brandSlug: "pure-dairy",
    brandName: "PureDairy",
    categorySlug: "baby-care",
    unit: "72 pcs",
    price: 11900,
    mrp: 14900,
    dailyDeal: true,
  },
  {
    id: "p-46",
    slug: "tear-free-baby-wash",
    en: "Mild Tear-Free Baby Wash",
    hi: "बेबी बॉडी वॉश",
    brandSlug: "pure-dairy",
    brandName: "PureDairy",
    categorySlug: "baby-care",
    unit: "200 ml",
    price: 17500,
    mrp: 19900,
  },
  {
    id: "p-47",
    slug: "soft-baby-diapers-m",
    en: "Soft Fit Baby Diapers (M)",
    hi: "बेबी डायपर (M)",
    brandSlug: "pure-dairy",
    brandName: "PureDairy",
    categorySlug: "baby-care",
    unit: "20 pcs",
    price: 24900,
    mrp: 29900,
    inStock: false,
  },

  // Cleaning Supplies (3)
  {
    id: "p-48",
    slug: "lemon-dishwash-gel",
    en: "Lemon Dishwash Gel",
    hi: "लेमन डिशवॉश जेल",
    brandSlug: "clean-home",
    brandName: "CleanHome",
    categorySlug: "cleaning-supplies",
    unit: "500 ml",
    price: 9900,
    mrp: 11900,
    bestSeller: true,
  },
  {
    id: "p-49",
    slug: "front-load-laundry-detergent",
    en: "Liquid Laundry Detergent",
    hi: "लिक्विड लॉन्ड्री डिटर्जेंट",
    brandSlug: "clean-home",
    brandName: "CleanHome",
    categorySlug: "cleaning-supplies",
    unit: "1 L",
    price: 18500,
    mrp: 21500,
  },
  {
    id: "p-50",
    slug: "citrus-floor-cleaner",
    en: "Citrus Surface & Floor Cleaner",
    hi: "फ़्लोर क्लीनर",
    brandSlug: "clean-home",
    brandName: "CleanHome",
    categorySlug: "cleaning-supplies",
    unit: "1 L",
    price: 13900,
    mrp: 16500,
  },
];

const PRODUCT_METADATA: Record<
  string,
  { subcategorySlug: string; aliases: string[] }
> = {
  "p-01": {
    subcategorySlug: "fresh-vegetables",
    aliases: ["tamatar", "टमाटर", "tomato", "tomatoes", "sabzi"],
  },
  "p-02": {
    subcategorySlug: "fresh-vegetables",
    aliases: ["pyaz", "pyaaz", "प्याज", "प्याज़", "kanda", "onion", "onions"],
  },
  "p-03": {
    subcategorySlug: "fresh-vegetables",
    aliases: ["aloo", "alu", "आलू", "potato", "potatoes", "batata"],
  },
  "p-04": {
    subcategorySlug: "fresh-fruits",
    aliases: ["kela", "केला", "केले", "banana", "bananas", "fruit"],
  },
  "p-05": {
    subcategorySlug: "herbs-seasonings",
    aliases: ["dhania", "dhaniya", "धनिया", "coriander", "cilantro"],
  },
  "p-06": {
    subcategorySlug: "milk-curd",
    aliases: ["dudh", "doodh", "दूध", "milk", "toned milk", "dairy"],
  },
  "p-07": {
    subcategorySlug: "paneer-butter",
    aliases: ["paneer", "पनीर", "cottage cheese", "malai paneer"],
  },
  "p-08": {
    subcategorySlug: "paneer-butter",
    aliases: ["makkhan", "makhan", "मक्खन", "butter"],
  },
  "p-09": {
    subcategorySlug: "milk-curd",
    aliases: ["dahi", "दही", "curd", "yogurt"],
  },
  "p-10": {
    subcategorySlug: "breakfast-cereals",
    aliases: ["oats", "ओट्स", "breakfast", "nashta"],
  },
  "p-11": {
    subcategorySlug: "atta-flour",
    aliases: ["atta", "aata", "आटा", "flour", "wheat flour", "gehun"],
  },
  "p-12": {
    subcategorySlug: "rice-sugar",
    aliases: ["chawal", "चावल", "rice", "basmati"],
  },
  "p-13": {
    subcategorySlug: "dal-pulses",
    aliases: ["toor dal", "arhar dal", "दाल", "dal", "lentils"],
  },
  "p-14": {
    subcategorySlug: "dal-pulses",
    aliases: ["moong dal", "mung dal", "दाल", "dal"],
  },
  "p-15": {
    subcategorySlug: "rice-sugar",
    aliases: ["sugar", "chini", "cheeni", "चीनी", "shakkar", "शक्कर"],
  },
  "p-16": {
    subcategorySlug: "cooking-oil-ghee",
    aliases: ["tel", "तेल", "oil", "cooking oil", "sunflower oil"],
  },
  "p-17": {
    subcategorySlug: "cooking-oil-ghee",
    aliases: ["ghee", "घी", "cow ghee", "shudh ghee"],
  },
  "p-18": {
    subcategorySlug: "spices-salt",
    aliases: ["haldi", "हल्दी", "turmeric", "masala"],
  },
  "p-19": {
    subcategorySlug: "spices-salt",
    aliases: ["jeera", "jira", "जीरा", "cumin", "masala"],
  },
  "p-20": {
    subcategorySlug: "spices-salt",
    aliases: ["namak", "नमक", "salt", "iodized salt"],
  },
  "p-21": {
    subcategorySlug: "chips-namkeen",
    aliases: ["chips", "चिप्स", "namkeen", "snacks"],
  },
  "p-22": {
    subcategorySlug: "biscuits-crackers",
    aliases: ["biscuit", "biscuits", "बिस्कुट", "digestive"],
  },
  "p-23": {
    subcategorySlug: "chips-namkeen",
    aliases: ["bhujia", "भुजिया", "sev", "namkeen"],
  },
  "p-24": {
    subcategorySlug: "chips-namkeen",
    aliases: ["moongfali", "mungfali", "मूंगफली", "peanuts"],
  },
  "p-25": {
    subcategorySlug: "biscuits-crackers",
    aliases: ["crackers", "biscuit", "jeera biscuit"],
  },
  "p-26": {
    subcategorySlug: "fruit-juices",
    aliases: ["juice", "जूस", "fruit juice", "cold drink"],
  },
  "p-27": {
    subcategorySlug: "sodas-refreshers",
    aliases: ["soda", "nimbu", "lime", "cold drink"],
  },
  "p-28": {
    subcategorySlug: "fruit-juices",
    aliases: ["nariyal pani", "नारियल पानी", "coconut water"],
  },
  "p-29": {
    subcategorySlug: "fruit-juices",
    aliases: ["aam ras", "mango juice", "aam", "mango"],
  },
  "p-30": {
    subcategorySlug: "tea-blends",
    aliases: ["chai", "chay", "चाय", "tea", "chai patti"],
  },
  "p-31": {
    subcategorySlug: "coffee",
    aliases: ["coffee", "कॉफ़ी", "kafi"],
  },
  "p-32": {
    subcategorySlug: "tea-blends",
    aliases: ["green tea", "chai", "tulsi"],
  },
  "p-33": {
    subcategorySlug: "tea-blends",
    aliases: ["masala chai", "chai", "elaichi", "चाय"],
  },
  "p-34": {
    subcategorySlug: "breads-buns",
    aliases: ["bread", "ब्रेड", "sandwich bread"],
  },
  "p-35": {
    subcategorySlug: "rusk-toast",
    aliases: ["rusk", "रस्क", "toast", "papa"],
  },
  "p-36": {
    subcategorySlug: "breads-buns",
    aliases: ["pav", "पाव", "bun", "ladi pav"],
  },
  "p-37": {
    subcategorySlug: "bath-hair",
    aliases: ["sabun", "साबुन", "soap", "bath soap"],
  },
  "p-38": {
    subcategorySlug: "bath-hair",
    aliases: ["shampoo", "शैम्पू", "hair wash"],
  },
  "p-39": {
    subcategorySlug: "oral-care",
    aliases: ["toothpaste", "टूथपेस्ट", "manjan", "paste"],
  },
  "p-40": {
    subcategorySlug: "bath-hair",
    aliases: ["handwash", "हैंडवॉश", "soap refill"],
  },
  "p-41": {
    subcategorySlug: "kitchen-wraps",
    aliases: ["garbage bag", "kachra bag", "trash bag"],
  },
  "p-42": {
    subcategorySlug: "kitchen-wraps",
    aliases: ["tissue", "paper towel", "टिश्यू"],
  },
  "p-43": {
    subcategorySlug: "kitchen-wraps",
    aliases: ["foil", "aluminium foil", "roti wrap"],
  },
  "p-44": {
    subcategorySlug: "batteries-utility",
    aliases: ["battery", "cell", "बैटरी", "aa battery"],
  },
  "p-45": {
    subcategorySlug: "wipes-wash",
    aliases: ["wipes", "baby wipes", "वाइप्स"],
  },
  "p-46": {
    subcategorySlug: "wipes-wash",
    aliases: ["baby wash", "baby soap"],
  },
  "p-47": {
    subcategorySlug: "diapers",
    aliases: ["diaper", "diapers", "डायपर"],
  },
  "p-48": {
    subcategorySlug: "dishwash-floor",
    aliases: ["dishwash", "bartan", "बर्तन", "vim"],
  },
  "p-49": {
    subcategorySlug: "laundry-care",
    aliases: ["detergent", "surf", "kapde", "डिटर्जेंट", "laundry"],
  },
  "p-50": {
    subcategorySlug: "dishwash-floor",
    aliases: ["floor cleaner", "poncha", "फ़्लोर क्लीनर", "phenyl"],
  },
};

interface ProductDetailExtras {
  saleType?: ProductSaleType;
  weightConfig?: WeightedProductConfig;
  extraVariants?: Array<{
    idSuffix: string;
    unit: string;
    price: number;
    mrp?: number;
    inStock?: boolean;
    imageSrc?: string;
  }>;
  v2OutOfStock?: boolean;
  extraImages?: ProductImage[];
  relatedProductIds?: string[];
  details?: ProductDetailsInfo;
}

const PRODUCT_EXTRAS: Record<string, ProductDetailExtras> = {
  "p-01": {
    saleType: "weighted",
    weightConfig: {
      unitGrams: 500,
      unitLabel: "500 g",
      minGrams: 250,
      maxGrams: 5000,
      stepGrams: 250,
      defaultGrams: 500,
    },
    extraImages: [
      {
        src: "/images/demo/categories/fruits-vegetables.png",
        alt: {
          en: "Fresh Red Tomatoes category preview",
          hi: "ताज़ा लाल टमाटर श्रेणी झलक",
        },
        width: 320,
        height: 320,
      },
    ],
    relatedProductIds: ["p-02", "p-03", "p-04"],
    details: {
      description: {
        en: "Demonstration produce fixture representing everyday fresh red tomatoes sold by estimated weight.",
        hi: "अनुमानित वज़न के अनुसार बेचे जाने वाले ताज़ा लाल टमाटर का प्रदर्शन उदाहरण।",
      },
      storageInstructions: {
        en: "Keep in a cool, ventilated basket or refrigerate for extended freshness (demo guidance).",
        hi: "ठंडी और हवादार जगह या फ्रिज में रखें (डेमो जानकारी)।",
      },
      countryOfOrigin: { en: "India (Demo Sample)", hi: "भारत (डेमो नमूना)" },
      returnEligibility: {
        en: "Demonstration fixture only — final return rules are configured by the merchant.",
        hi: "केवल प्रदर्शन डेटा — अंतिम वापसी नियम मर्चेंट द्वारा तय किए जाते हैं।",
      },
    },
  },
  "p-02": {
    saleType: "weighted",
    weightConfig: {
      unitGrams: 1000,
      unitLabel: "1 kg",
      minGrams: 500,
      maxGrams: 5000,
      stepGrams: 500,
      defaultGrams: 1000,
    },
    relatedProductIds: ["p-01", "p-03"],
    details: {
      description: {
        en: "Demonstration weighted vegetable fixture for everyday cooking onions.",
        hi: "दैनिक रसोई उपयोग के लाल प्याज़ का प्रदर्शन उदाहरण।",
      },
      storageInstructions: {
        en: "Store dry at room temperature away from moisture (demo guidance).",
        hi: "नमी से दूर सूखे स्थान पर रखें (डेमो जानकारी)।",
      },
      countryOfOrigin: { en: "India (Demo Sample)", hi: "भारत (डेमो नमूना)" },
    },
  },
  "p-03": {
    saleType: "weighted",
    weightConfig: {
      unitGrams: 1000,
      unitLabel: "1 kg",
      minGrams: 500,
      maxGrams: 5000,
      stepGrams: 500,
      defaultGrams: 1000,
    },
    relatedProductIds: ["p-01", "p-02"],
    details: {
      description: {
        en: "Demonstration weighted produce listing with estimated total calculation.",
        hi: "अनुमानित कुल मूल्य गणना के साथ प्रदर्शन वज़न आधारित उत्पाद।",
      },
    },
  },
  "p-04": {
    extraVariants: [{ idSuffix: "v2", unit: "12 pcs", price: 7200, mrp: 8800 }],
  },
  "p-06": {
    extraVariants: [{ idSuffix: "v3", unit: "200 ml", price: 1400 }],
    relatedProductIds: ["p-07", "p-08", "p-09", "p-34"],
    details: {
      description: {
        en: "Demonstration packaged dairy listing supporting multiple pack volumes with independent cart lines.",
        hi: "स्वतंत्र कार्ट लाइन के साथ विभिन्न पैक आकार वाला डेमो दूध उत्पाद।",
      },
      storageInstructions: {
        en: "Keep refrigerated (demo sample guidance; verify actual pack instructions).",
        hi: "फ्रिज में ठंडा रखें (डेमो जानकारी; पैक लेबल अवश्य जांचें)।",
      },
      returnEligibility: {
        en: "Perishable demonstration item placeholder — merchant policy applies.",
        hi: "खराब होने वाली वस्तु का प्लेसहोल्डर — मर्चेंट नीति लागू होगी।",
      },
    },
  },
  "p-11": {
    v2OutOfStock: true,
    relatedProductIds: ["p-12", "p-13", "p-15"],
    details: {
      description: {
        en: "Demonstration staple atta listing showing pack-size selection including an out-of-stock variant example.",
        hi: "विभिन्न पैक आकार और स्टॉक स्थिति दर्शाने वाला डेमो आटा उत्पाद।",
      },
      storageInstructions: {
        en: "Store in an airtight dry container (demo guidance).",
        hi: "एयरटाइट सूखे डिब्बे में रखें (डेमो जानकारी)।",
      },
    },
  },
  "p-12": {
    extraVariants: [
      {
        idSuffix: "v3",
        unit: "500 g",
        price: 7400,
        mrp: 8500,
        imageSrc: "/images/demo/categories/atta-rice-dal.png",
      },
    ],
    extraImages: [
      {
        src: "/images/demo/categories/atta-rice-dal.png",
        alt: {
          en: "Aged Basmati Rice aisle illustration",
          hi: "बासमती चावल श्रेणी चित्र",
        },
        width: 320,
        height: 320,
      },
    ],
    relatedProductIds: ["p-11", "p-13", "p-14", "p-17"],
    details: {
      description: {
        en: "Demonstration aged basmati rice listing with multiple pack weights and gallery preview.",
        hi: "विभिन्न पैक वज़न और गैलरी प्रीव्यू के साथ डेमो बासमती चावल।",
      },
      countryOfOrigin: { en: "India (Demo Sample)", hi: "भारत (डेमो नमूना)" },
      returnEligibility: {
        en: "Unopened package demo policy placeholder — configurable in Admin.",
        hi: "बिना खुले पैक के लिए डेमो नीति प्लेसहोल्डर।",
      },
    },
  },
  "p-18": {
    extraVariants: [{ idSuffix: "v2", unit: "250 g", price: 6600, mrp: 7500 }],
  },
  "p-26": {
    extraVariants: [{ idSuffix: "v2", unit: "200 ml", price: 2400, mrp: 3000 }],
  },
  "p-37": {
    extraVariants: [
      { idSuffix: "v2", unit: "6 x 100 g", price: 21500, mrp: 25500 },
    ],
  },
};

export const DEMO_PRODUCTS: Product[] = PRODUCT_SEEDS.map((seed, index) => {
  const inStock = seed.inStock !== false;
  const stockStatus = !inStock
    ? "out_of_stock"
    : seed.lowStock
      ? "low_stock"
      : "in_stock";
  const extras = PRODUCT_EXTRAS[seed.id];
  const meta = PRODUCT_METADATA[seed.id];
  const skuNumber = String(index + 1).padStart(3, "0");
  const baseSku = `OKM-${skuNumber}`;
  const baseBarcode = `890999000${skuNumber}0`;

  const defaultVariantId = `${seed.id}-v1`;
  const variants: ProductVariant[] = [
    {
      id: defaultVariantId,
      label: { en: seed.unit, hi: seed.unit },
      unitText: seed.unit,
      sku: `${baseSku}-V1`,
      barcode: baseBarcode,
      pricing: {
        sellingPricePaise: seed.price,
        mrpPaise: seed.mrp,
      },
      availability: { inStock, stockStatus },
    },
  ];
  if (seed.altUnit) {
    const v2InStock = extras?.v2OutOfStock ? false : inStock;
    variants.push({
      id: `${seed.id}-v2`,
      label: { en: seed.altUnit.unit, hi: seed.altUnit.unit },
      unitText: seed.altUnit.unit,
      sku: `${baseSku}-V2`,
      barcode: `890999000${skuNumber}2`,
      pricing: {
        sellingPricePaise: seed.altUnit.price,
        mrpPaise: seed.altUnit.mrp,
      },
      availability: {
        inStock: v2InStock,
        stockStatus: !v2InStock ? "out_of_stock" : stockStatus,
      },
    });
  }
  if (extras?.extraVariants) {
    for (const extra of extras.extraVariants) {
      const evInStock = extra.inStock ?? inStock;
      variants.push({
        id: `${seed.id}-${extra.idSuffix}`,
        label: { en: extra.unit, hi: extra.unit },
        unitText: extra.unit,
        sku: `${baseSku}-${extra.idSuffix.toUpperCase()}`,
        image: extra.imageSrc
          ? {
              src: extra.imageSrc,
              alt: { en: `${seed.en} (${extra.unit})`, hi: seed.hi },
              width: 320,
              height: 320,
            }
          : undefined,
        pricing: {
          sellingPricePaise: extra.price,
          mrpPaise: extra.mrp,
        },
        availability: {
          inStock: evInStock,
          stockStatus: !evInStock ? "out_of_stock" : stockStatus,
        },
      });
    }
  }

  const primaryImage: ProductImage = {
    src: `/images/demo/products/${seed.categorySlug}.png`,
    alt: { en: seed.en, hi: seed.hi },
    width: 320,
    height: 320,
  };

  return {
    id: seed.id,
    slug: seed.slug,
    name: { en: seed.en, hi: seed.hi },
    brandSlug: seed.brandSlug,
    brandName: seed.brandName,
    categorySlug: seed.categorySlug,
    subcategorySlug: meta?.subcategorySlug,
    sku: baseSku,
    barcode: baseBarcode,
    aliases: meta?.aliases ?? [],
    saleType: extras?.saleType ?? "packaged",
    weightConfig: extras?.weightConfig,
    details: extras?.details,
    relatedProductIds: extras?.relatedProductIds,
    image: primaryImage,
    images: extras?.extraImages
      ? [primaryImage, ...extras.extraImages]
      : [primaryImage],
    variants,
    defaultVariantId,
    badge: seed.badgeEn ? { en: seed.badgeEn, hi: seed.badgeHi } : undefined,
    isBestSeller: seed.bestSeller,
    isDailyDeal: seed.dailyDeal,
    visible: true,
    isDemoData: true,
  };
});

export const DEMO_COLLECTIONS: MerchandisingCollection[] = [
  {
    id: "daily-deals",
    slug: "daily-deals",
    title: { en: "Daily Deals", hi: "दैनिक ऑफ़र" },
    productIds: DEMO_PRODUCTS.filter((p) => p.isDailyDeal).map((p) => p.id),
  },
  {
    id: "best-sellers",
    slug: "best-sellers",
    title: { en: "Best Sellers", hi: "लोकप्रिय उत्पाद" },
    productIds: DEMO_PRODUCTS.filter((p) => p.isBestSeller).map((p) => p.id),
  },
  {
    id: "pantry-picks",
    slug: "pantry-picks",
    title: { en: "Featured Pantry Picks", hi: "चयनित रसोई उत्पाद" },
    productIds: ["p-11", "p-12", "p-16", "p-17", "p-30", "p-34"],
  },
];

export const DEMO_HOMEPAGE_CONFIG: HomepageConfig = {
  isDemoConfig: true,
  heroAutoplayMs: 6000,
  banners: [
    {
      id: "hero-1",
      badge: { en: "Demo Catalog · B3.2", hi: "डेमो कैटलॉग · B3.2" },
      title: {
        en: "Fresh Groceries & Daily Staples",
        hi: "ताज़ा किराना और दैनिक आवश्यकताएँ",
      },
      subtitle: {
        en: "Explore fruits, vegetables, staples, and everyday household picks in our demonstration storefront.",
        hi: "हमारे डेमो स्टोरफ्रंट में ताज़ा फल, सब्ज़ियाँ, राशन और घरेलू उत्पाद देखें।",
      },
      ctaLabel: { en: "Browse Categories", hi: "श्रेणियाँ देखें" },
      ctaHref: "/categories",
      desktopImage: {
        src: "/images/demo/banners/hero-1-desktop.png",
        alt: {
          en: "Fresh groceries and daily staples banner",
          hi: "ताज़ा किराना बैनर",
        },
        width: 1200,
        height: 420,
      },
      mobileImage: {
        src: "/images/demo/banners/hero-1-mobile.png",
        alt: {
          en: "Fresh groceries and daily staples mobile banner",
          hi: "ताज़ा किराना मोबाइल बैनर",
        },
        width: 760,
        height: 420,
      },
    },
    {
      id: "hero-2",
      badge: { en: "Morning Essentials", hi: "सुबह की ज़रूरतें" },
      title: {
        en: "Dairy, Bread & Breakfast",
        hi: "दूध, ब्रेड और सुबह का नाश्ता",
      },
      subtitle: {
        en: "Milk, paneer, butter, oats, and fresh bakery products organized for quick browsing.",
        hi: "दूध, पनीर, मक्खन, ओट्स और ताज़ा बेकरी उत्पाद।",
      },
      ctaLabel: { en: "Shop Dairy", hi: "डेयरी देखें" },
      ctaHref: "/category/dairy-breakfast",
      desktopImage: {
        src: "/images/demo/banners/hero-2-desktop.png",
        alt: { en: "Dairy and breakfast banner", hi: "डेयरी और नाश्ता बैनर" },
        width: 1200,
        height: 420,
      },
      mobileImage: {
        src: "/images/demo/banners/hero-2-mobile.png",
        alt: {
          en: "Dairy and breakfast mobile banner",
          hi: "डेयरी और नाश्ता मोबाइल बैनर",
        },
        width: 760,
        height: 420,
      },
    },
    {
      id: "hero-3",
      badge: { en: "Home & Pantry", hi: "रसोई और घर" },
      title: {
        en: "Home Care & Kitchen Staples",
        hi: "घर की देखभाल और रसोई राशन",
      },
      subtitle: {
        en: "Atta, rice, cooking oils, spices, personal care, and cleaning essentials in one storefront.",
        hi: "आटा, चावल, तेल, मसाले और सफ़ाई उत्पाद एक ही स्थान पर।",
      },
      ctaLabel: { en: "Explore Brands", hi: "ब्रांड देखें" },
      ctaHref: "/brands",
      desktopImage: {
        src: "/images/demo/banners/hero-3-desktop.png",
        alt: { en: "Kitchen and home staples banner", hi: "रसोई और घर बैनर" },
        width: 1200,
        height: 420,
      },
      mobileImage: {
        src: "/images/demo/banners/hero-3-mobile.png",
        alt: {
          en: "Kitchen and home staples mobile banner",
          hi: "रसोई और घर मोबाइल बैनर",
        },
        width: 760,
        height: 420,
      },
    },
  ],
  benefits: [
    {
      id: "benefit-catalog",
      icon: "store",
      title: {
        en: "Organized Grocery Aisles",
        hi: "सुव्यवस्थित किराना श्रेणियाँ",
      },
      description: {
        en: "Browse 12 everyday categories with variant sizes and clear MRP comparison.",
        hi: "12 दैनिक श्रेणियों में पैक आकार और स्पष्ट MRP तुलना देखें।",
      },
    },
    {
      id: "benefit-bilingual",
      icon: "tag",
      title: {
        en: "English & Hindi Storefront",
        hi: "अंग्रेज़ी और हिंदी स्टोरफ्रंट",
      },
      description: {
        en: "Switch storefront labels and catalog titles seamlessly between English and Hindi.",
        hi: "स्टोरफ्रंट लेबल और उत्पाद नाम आसानी से हिंदी व अंग्रेज़ी में बदलें।",
      },
    },
    {
      id: "benefit-demo-boundary",
      icon: "shield",
      title: {
        en: "Transparent Demo Preview",
        hi: "पारदर्शी डेमो पूर्वावलोकन",
      },
      description: {
        en: "Sample prices and stock are demonstration fixtures only until backend checkout connects.",
        hi: "बैकएंड जुड़ने तक मूल्य और स्टॉक केवल प्रदर्शन के लिए हैं।",
      },
    },
  ],
  sections: [
    {
      id: "sec-hero",
      type: "hero_carousel",
      title: { en: "Featured Highlights", hi: "प्रमुख झलकियाँ" },
      enabled: true,
      order: 1,
      layoutVariant: "carousel",
      itemLimit: 3,
    },
    {
      id: "sec-categories",
      type: "category_grid",
      title: { en: "Shop by Category", hi: "श्रेणी के अनुसार खरीदें" },
      subtitle: {
        en: "Everyday grocery aisles",
        hi: "दैनिक किराना श्रेणियाँ",
      },
      enabled: true,
      order: 2,
      layoutVariant: "grid",
      itemLimit: 12,
      viewAllHref: "/categories",
    },
    {
      id: "sec-daily-deals",
      type: "daily_deals",
      title: { en: "Daily Deals", hi: "दैनिक ऑफ़र" },
      subtitle: {
        en: "Sample savings compared against demonstration MRP",
        hi: "डेमो MRP की तुलना में चयनित बचत",
      },
      enabled: true,
      order: 3,
      layoutVariant: "horizontal",
      itemLimit: 8,
      collectionRef: "daily-deals",
      viewAllHref: "/offers",
    },
    {
      id: "sec-buy-again",
      type: "buy_again",
      title: { en: "Buy Again", hi: "फिर से खरीदें" },
      enabled: true,
      order: 4,
      layoutVariant: "horizontal",
      itemLimit: 8,
      // Hidden dynamically when hasPurchaseHistory is false.
    },
    {
      id: "sec-best-sellers",
      type: "best_sellers",
      title: { en: "Best Sellers", hi: "लोकप्रिय उत्पाद" },
      subtitle: {
        en: "Popular demonstration picks across categories",
        hi: "विभिन्न श्रेणियों के लोकप्रिय उत्पाद",
      },
      enabled: true,
      order: 5,
      layoutVariant: "horizontal",
      itemLimit: 8,
      collectionRef: "best-sellers",
    },
    {
      id: "sec-fruits-veg",
      type: "product_collection",
      title: { en: "Fresh Fruits & Vegetables", hi: "ताज़ा फल और सब्ज़ियाँ" },
      enabled: true,
      order: 6,
      layoutVariant: "horizontal",
      itemLimit: 8,
      categoryRef: "fruits-vegetables",
      viewAllHref: "/category/fruits-vegetables",
    },
    {
      id: "sec-dairy-breakfast",
      type: "product_collection",
      title: { en: "Dairy & Breakfast", hi: "डेयरी और नाश्ता" },
      enabled: true,
      order: 7,
      layoutVariant: "horizontal",
      itemLimit: 8,
      categoryRef: "dairy-breakfast",
      viewAllHref: "/category/dairy-breakfast",
    },
    {
      id: "sec-grocery-staples",
      type: "product_collection",
      title: { en: "Grocery & Staples", hi: "राशन और मसाले" },
      enabled: true,
      order: 8,
      layoutVariant: "horizontal",
      itemLimit: 10,
      categoryRef: "atta-rice-dal",
      viewAllHref: "/category/atta-rice-dal",
    },
    {
      id: "sec-snacks-beverages",
      type: "product_collection",
      title: { en: "Snacks & Beverages", hi: "नाश्ता और पेय" },
      enabled: true,
      order: 9,
      layoutVariant: "horizontal",
      itemLimit: 8,
      categoryRef: "snacks-biscuits",
      viewAllHref: "/category/snacks-biscuits",
    },
    {
      id: "sec-household",
      type: "product_collection",
      title: { en: "Household Essentials", hi: "घरेलू सामान" },
      enabled: true,
      order: 10,
      layoutVariant: "horizontal",
      itemLimit: 8,
      categoryRef: "household-essentials",
      viewAllHref: "/category/household-essentials",
    },
    {
      id: "sec-brands",
      type: "brand_collection",
      title: { en: "Shop by Brands", hi: "ब्रांड के अनुसार खरीदें" },
      subtitle: {
        en: "Sample brand tiles for storefront navigation",
        hi: "स्टोरफ्रंट नेविगेशन के लिए नमूना ब्रांड",
      },
      enabled: true,
      order: 11,
      layoutVariant: "grid",
      itemLimit: 8,
      viewAllHref: "/brands",
    },
    {
      id: "sec-recommendations",
      type: "recommendations",
      title: { en: "Featured Pantry Picks", hi: "चयनित रसोई उत्पाद" },
      subtitle: {
        en: "Explicitly configured editorial collection",
        hi: "कॉन्फ़िगर किया गया संपादकीय संग्रह",
      },
      enabled: true,
      order: 12,
      layoutVariant: "grid",
      itemLimit: 6,
      collectionRef: "pantry-picks",
    },
    {
      id: "sec-benefits",
      type: "merchant_benefits",
      title: { en: "Storefront Highlights", hi: "स्टोरफ्रंट विशेषताएँ" },
      enabled: true,
      order: 13,
      layoutVariant: "grid",
      itemLimit: 3,
      styleVariant: "subtle",
    },
  ],
};
