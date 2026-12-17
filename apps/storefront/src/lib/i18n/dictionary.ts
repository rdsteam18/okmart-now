export type StorefrontLocale = "en" | "hi";

export interface StorefrontDictionary {
  skipToContent: string;
  brandTagline: string;
  announcementDismiss: string;
  nav: {
    home: string;
    categories: string;
    offers: string;
    brands: string;
    cart: string;
    account: string;
  };
  search: {
    label: string;
    placeholder: string;
    clear: string;
    submit: string;
    emptyHint: string;
  };
  location: {
    buttonPrefix: string;
    selectPrompt: string;
    unverifiedBadge: string;
    dialogTitle: string;
    dialogDescription: string;
    pincodeLabel: string;
    pincodePlaceholder: string;
    applyPincode: string;
    invalidPincode: string;
    sampleAreasLabel: string;
    useDeviceLocation: string;
    geolocationUnsupported: string;
    geolocationDenied: string;
    geolocationUnverifiedNote: string;
    currentSelectionLabel: string;
    clearLocation: string;
    close: string;
  };
  cart: {
    openDrawer: string;
    drawerTitle: string;
    drawerDescription: string;
    emptyTitle: string;
    emptyDescription: string;
    continueShopping: string;
    viewCartPage: string;
    itemsLabel: string;
  };
  controls: {
    languageLabel: string;
    switchToHindi: string;
    switchToEnglish: string;
    storeStatusPlaceholder: string;
  };
  footer: {
    aboutHeading: string;
    supportHeading: string;
    legalHeading: string;
    contactHeading: string;
    unavailableContactNote: string;
    links: {
      about: string;
      contact: string;
      faq: string;
      deliveryPolicy: string;
      returnPolicy: string;
      privacyPolicy: string;
      terms: string;
    };
  };
  placeholder: {
    badge: string;
    noticePrefix: string;
    backHome: string;
  };
}

const EN_DICTIONARY: StorefrontDictionary = {
  skipToContent: "Skip to main content",
  brandTagline: "Grocery commerce platform",
  announcementDismiss: "Dismiss announcement",
  nav: {
    home: "Home",
    categories: "Categories",
    offers: "Offers",
    brands: "Brands",
    cart: "Cart",
    account: "Account",
  },
  search: {
    label: "Search groceries and essentials",
    placeholder: "Search products, brands, or categories...",
    clear: "Clear search",
    submit: "Search",
    emptyHint: "Enter a keyword to search.",
  },
  location: {
    buttonPrefix: "Deliver to",
    selectPrompt: "Select location",
    unverifiedBadge: "Unverified",
    dialogTitle: "Delivery Location",
    dialogDescription:
      "Choose a pincode or neighborhood area. Location selection is local only and unverified until serviceability checks are connected.",
    pincodeLabel: "6-digit Pincode",
    pincodePlaceholder: "e.g. 400001",
    applyPincode: "Apply",
    invalidPincode: "Enter a valid 6-digit pincode (first digit 1–9).",
    sampleAreasLabel: "Quick sample areas (unverified development presets)",
    useDeviceLocation: "Use current device location (local placeholder)",
    geolocationUnsupported: "Browser geolocation is not available here.",
    geolocationDenied:
      "Location permission was not granted. You can still browse or enter a pincode.",
    geolocationUnverifiedNote:
      "Device permission acknowledged locally without storing coordinates or verifying serviceability.",
    currentSelectionLabel: "Current selection",
    clearLocation: "Clear location",
    close: "Done",
  },
  cart: {
    openDrawer: "Open cart drawer",
    drawerTitle: "Your Cart",
    drawerDescription:
      "Cart shell foundation — item pricing, coupons, and checkout arrive in Phase B3.5.",
    emptyTitle: "Your cart is empty",
    emptyDescription:
      "Browse categories or search products. Cart items and totals will be enabled in a later phase.",
    continueShopping: "Continue shopping",
    viewCartPage: "Open cart page",
    itemsLabel: "items in cart",
  },
  controls: {
    languageLabel: "Language",
    switchToHindi: "Switch language to Hindi",
    switchToEnglish: "Switch language to English",
    storeStatusPlaceholder: "Storefront shell active",
  },
  footer: {
    aboutHeading: "About",
    supportHeading: "Customer Support",
    legalHeading: "Policies & Legal",
    contactHeading: "Store Information",
    unavailableContactNote:
      "Merchant contact details and policies will appear here once configured.",
    links: {
      about: "About Us",
      contact: "Contact",
      faq: "FAQ",
      deliveryPolicy: "Delivery Policy",
      returnPolicy: "Return Policy",
      privacyPolicy: "Privacy Policy",
      terms: "Terms of Use",
    },
  },
  placeholder: {
    badge: "Development Placeholder",
    noticePrefix:
      "This route is part of the B3.1 navigation foundation and is not backed by live catalog or backend services yet.",
    backHome: "Back to Storefront Home",
  },
};

const HI_DICTIONARY: StorefrontDictionary = {
  skipToContent: "मुख्य सामग्री पर जाएं",
  brandTagline: "किराना कॉमर्स प्लेटफ़ॉर्म",
  announcementDismiss: "सूचना बंद करें",
  nav: {
    home: "होम",
    categories: "श्रेणियाँ",
    offers: "ऑफ़र",
    brands: "ब्रांड",
    cart: "कार्ट",
    account: "खाता",
  },
  search: {
    label: "किराना और दैनिक वस्तुएँ खोजें",
    placeholder: "उत्पाद, ब्रांड या श्रेणी खोजें...",
    clear: "खोज साफ़ करें",
    submit: "खोजें",
    emptyHint: "खोजने के लिए कोई शब्द दर्ज करें।",
  },
  location: {
    buttonPrefix: "डिलीवरी स्थान",
    selectPrompt: "स्थान चुनें",
    unverifiedBadge: "असत्यापित",
    dialogTitle: "डिलीवरी स्थान",
    dialogDescription:
      "पिनकोड या क्षेत्र चुनें। बैकएंड सेवा जांच जुड़ने तक यह स्थानीय चयन असत्यापित है।",
    pincodeLabel: "6-अंकीय पिनकोड",
    pincodePlaceholder: "उदा. 400001",
    applyPincode: "लागू करें",
    invalidPincode: "मान्य 6-अंकीय पिनकोड दर्ज करें (पहला अंक 1–9)।",
    sampleAreasLabel: "त्वरित नमूना क्षेत्र (असत्यापित विकास प्रीसेट)",
    useDeviceLocation: "डिवाइस स्थान अनुमति (स्थानीय प्लेसहोल्डर)",
    geolocationUnsupported: "यहाँ ब्राउज़र जियोलोकेशन उपलब्ध नहीं है।",
    geolocationDenied:
      "स्थान अनुमति नहीं मिली। आप फिर भी ब्राउज़ कर सकते हैं या पिनकोड दर्ज कर सकते हैं।",
    geolocationUnverifiedNote:
      "निर्देशांक सहेजे या सेवा जांच किए बिना स्थानीय अनुमति दर्ज की गई।",
    currentSelectionLabel: "वर्तमान चयन",
    clearLocation: "स्थान हटाएँ",
    close: "पूर्ण",
  },
  cart: {
    openDrawer: "कार्ट पैनल खोलें",
    drawerTitle: "आपका कार्ट",
    drawerDescription: "कार्ट शेल आधार — मूल्य, कूपन और चेकआउट चरण B3.5 में जुड़ेंगे।",
    emptyTitle: "आपका कार्ट खाली है",
    emptyDescription:
      "श्रेणियाँ देखें या उत्पाद खोजें। कार्ट आइटम और कुल राशि अगले चरण में सक्रिय होगी।",
    continueShopping: "खरीदारी जारी रखें",
    viewCartPage: "कार्ट पृष्ठ खोलें",
    itemsLabel: "कार्ट में वस्तुएँ",
  },
  controls: {
    languageLabel: "भाषा",
    switchToHindi: "भाषा हिंदी में बदलें",
    switchToEnglish: "भाषा अंग्रेज़ी में बदलें",
    storeStatusPlaceholder: "स्टोरफ्रंट शेल सक्रिय",
  },
  footer: {
    aboutHeading: "हमारे बारे में",
    supportHeading: "ग्राहक सहायता",
    legalHeading: "नीतियाँ और नियम",
    contactHeading: "स्टोर जानकारी",
    unavailableContactNote:
      "मर्चेंट संपर्क विवरण और नीतियाँ कॉन्फ़िगर होने के बाद यहाँ दिखाई देंगी।",
    links: {
      about: "हमारे बारे में",
      contact: "संपर्क",
      faq: "सामान्य प्रश्न",
      deliveryPolicy: "डिलीवरी नीति",
      returnPolicy: "वापसी नीति",
      privacyPolicy: "गोपनीयता नीति",
      terms: "उपयोग की शर्तें",
    },
  },
  placeholder: {
    badge: "विकास प्लेसहोल्डर",
    noticePrefix:
      "यह रूट B3.1 नेविगेशन आधार का हिस्सा है और अभी लाइव कैटलॉग या बैकएंड से जुड़ा नहीं है।",
    backHome: "स्टोरफ्रंट होम पर लौटें",
  },
};

export const STOREFRONT_DICTIONARIES: Readonly<
  Record<StorefrontLocale, StorefrontDictionary>
> = {
  en: EN_DICTIONARY,
  hi: HI_DICTIONARY,
};

export function getStorefrontDictionary(
  locale: StorefrontLocale,
): StorefrontDictionary {
  return STOREFRONT_DICTIONARIES[locale] ?? EN_DICTIONARY;
}
