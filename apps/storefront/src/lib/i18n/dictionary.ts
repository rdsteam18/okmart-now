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
  home: {
    demoBadge: string;
    demoNotice: string;
    unconfiguredTitle: string;
    unconfiguredDescription: string;
    viewAll: string;
    prevSlide: string;
    nextSlide: string;
    pauseCarousel: string;
    playCarousel: string;
    slideIndicatorPrefix: string;
    scrollPrev: string;
    scrollNext: string;
    emptyCollection: string;
    brandDisclaimer: string;
  };
  product: {
    add: string;
    outOfStock: string;
    lowStock: string;
    offSuffix: string;
    optionsLabel: string;
    wishlistAdd: string;
    wishlistRemove: string;
    decreaseQty: string;
    increaseQty: string;
  };
  cartAdditions: {
    demoNotice: string;
    clearDemoCart: string;
  };
  catalog: {
    breadcrumbHome: string;
    categoriesTitle: string;
    categoriesSubtitle: string;
    allSubcategories: string;
    subcategoriesHeading: string;
    brandsTitle: string;
    brandsSubtitle: string;
    brandSearchLabel: string;
    brandSearchPlaceholder: string;
    noBrandsMatch: string;
    offersTitle: string;
    offersSubtitle: string;
    dailyDealsBadge: string;
    searchTitle: string;
    searchResultsFor: string;
    missingQueryTitle: string;
    missingQueryDescription: string;
    productsCountSingular: string;
    productsCountPlural: string;
    showingRangePrefix: string;
    ofWord: string;
    filtersButton: string;
    filtersHeading: string;
    filtersMobileDescription: string;
    categoryLabel: string;
    allCategoriesOption: string;
    brandLabel: string;
    allBrandsOption: string;
    priceRangeLabel: string;
    minPricePlaceholder: string;
    maxPricePlaceholder: string;
    invalidPriceRange: string;
    inStockOnlyLabel: string;
    discountedOnlyLabel: string;
    applyFilters: string;
    resetFilters: string;
    removeFilterPrefix: string;
    sortLabel: string;
    sortOptions: {
      relevance: string;
      merchandising: string;
      price_asc: string;
      price_desc: string;
      discount_desc: string;
      name_asc: string;
      name_desc: string;
    };
    loadMore: string;
    loadingMore: string;
    endOfResults: string;
    previousPage: string;
    nextPage: string;
    pageLabel: string;
    emptyTitle: string;
    emptyDescription: string;
    emptyOffersTitle: string;
    emptyOffersDescription: string;
    noSearchResultsTitle: string;
    noSearchResultsDescription: string;
    suggestedSearchesHeading: string;
    clearQuery: string;
    matchedCategoriesHeading: string;
    matchedBrandsHeading: string;
  };
  searchPanel: {
    recentSearchesHeading: string;
    clearRecentSearches: string;
    popularSearchesHeading: string;
    popularPresetNote: string;
    productsHeading: string;
    categoriesHeading: string;
    brandsHeading: string;
    noSuggestions: string;
    searchAllFor: string;
    suggestionsListLabel: string;
  };
  productDetail: {
    inStock: string;
    lowStock: string;
    outOfStock: string;
    selectPackSize: string;
    variantSkuLabel: string;
    barcodeLabel: string;
    mrpLabel: string;
    savePrefix: string;
    unitPriceLabel: string;
    addToCart: string;
    removeFromCart: string;
    unavailableVariant: string;
    invalidVariantNotice: string;
    pricingDemoNote: string;
    weightedHeading: string;
    weightedBaseRate: string;
    weightedEstimatedTotal: string;
    weightedDecrease: string;
    weightedIncrease: string;
    weightedDisclaimer: string;
    quickViewButton: string;
    quickViewTitle: string;
    quickViewDescription: string;
    viewFullDetails: string;
    shareButton: string;
    linkCopied: string;
    shareUnavailable: string;
    galleryPrev: string;
    galleryNext: string;
    galleryThumbnailPrefix: string;
    galleryFullscreen: string;
    galleryZoomTitle: string;
    infoHeading: string;
    infoDisclaimer: string;
    infoLabels: {
      description: string;
      ingredients: string;
      nutritionSummary: string;
      allergens: string;
      storageInstructions: string;
      manufacturer: string;
      countryOfOrigin: string;
      shelfLife: string;
      returnEligibility: string;
    };
    relatedHeading: string;
    recentlyViewedHeading: string;
    clearRecentlyViewed: string;
  };
  cartFull: {
    pageTitle: string;
    pageSubtitle: string;
    proceedToCheckout: string;
    itemSubtotal: string;
    billSummaryHeading: string;
    itemsSubtotalLabel: string;
    mrpSavingsLabel: string;
    couponDiscountLabel: string;
    deliveryFeeLabel: string;
    freeLabel: string;
    smallCartFeeLabel: string;
    taxNote: string;
    estimatedTotalLabel: string;
    quoteDisclaimer: string;
    freeDeliveryRemainingPrefix: string;
    freeDeliveryUnlocked: string;
    outOfStockWarning: string;
    missingVariantWarning: string;
    priceChangedNotice: string;
    acknowledgeIssuesLabel: string;
    couponHeading: string;
    couponPlaceholder: string;
    applyCoupon: string;
    removeCoupon: string;
    couponDemoHint: string;
    recommendationsHeading: string;
    stickyCartViewLabel: string;
    substitutionLabel: string;
    substitutionOptions: {
      contact_me: string;
      allow_alternatives: string;
      do_not_substitute: string;
    };
  };
  checkout: {
    title: string;
    subtitle: string;
    demoSimulationBanner: string;
    authGateTitle: string;
    authGateDescription: string;
    enableDemoSession: string;
    disableDemoSession: string;
    signInLinkLabel: string;
    stepAddress: string;
    stepDelivery: string;
    stepPayment: string;
    backToCart: string;
    backStep: string;
    continueToDelivery: string;
    continueToPayment: string;
    addressHeading: string;
    useSyntheticPreset: string;
    savedAddressesLabel: string;
    addNewAddress: string;
    editAddress: string;
    saveAddress: string;
    recipientName: string;
    mobileNumber: string;
    houseFlat: string;
    buildingSociety: string;
    streetArea: string;
    landmark: string;
    city: string;
    state: string;
    pincode: string;
    addressLabel: string;
    addressLabels: { home: string; work: string; other: string };
    addressValidationError: string;
    deliveryHeading: string;
    fulfillmentLabel: string;
    instantLabel: string;
    scheduledLabel: string;
    pickupLabel: string;
    chooseSlotLabel: string;
    instructionsLabel: string;
    instructionsPlaceholder: string;
    contactlessLabel: string;
    serviceabilityHeading: string;
    paymentHeading: string;
    paymentLabels: {
      cod: string;
      upi_qr: string;
      razorpay: string;
      khata: string;
    };
    paymentDescriptions: {
      cod: string;
      upi_qr: string;
      razorpay: string;
      khata: string;
    };
    codFirstOrderNote: string;
    codHighValueLabel: string;
    khataLimitLabel: string;
    khataOutstandingLabel: string;
    khataAvailableLabel: string;
    razorpayTitle: string;
    razorpaySimulateInit: string;
    razorpaySimulateFail: string;
    razorpaySimulateCancel: string;
    razorpayRetry: string;
    reviewHeading: string;
    idempotencyLabel: string;
    simulateOrderSubmit: string;
    submittingLabel: string;
    upiPageTitle: string;
    upiQrPlaceholderNote: string;
    upiUtrLabel: string;
    upiUtrPlaceholder: string;
    upiUtrInvalid: string;
    upiSubmitUtr: string;
    upiPendingNotice: string;
    upiRejectedNotice: string;
    successTitle: string;
    successNoOrderTitle: string;
    successNoOrderDesc: string;
    failedTitle: string;
    failedDesc: string;
    retryPayment: string;
    returnToCart: string;
    continueShopping: string;
    offlineWarning: string;
    noUsablePaymentError: string;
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
  home: {
    demoBadge: "Demonstration Catalog",
    demoNotice:
      "Sample prices, stock states, and local cart selections are demonstration fixtures only — no inventory is reserved and checkout is inactive.",
    unconfiguredTitle: "Storefront Ready for Merchant Configuration",
    unconfiguredDescription:
      "No active database catalog is connected in this environment yet.",
    viewAll: "View all",
    prevSlide: "Previous banner",
    nextSlide: "Next banner",
    pauseCarousel: "Pause banner autoplay",
    playCarousel: "Play banner autoplay",
    slideIndicatorPrefix: "Go to banner",
    scrollPrev: "Scroll items left",
    scrollNext: "Scroll items right",
    emptyCollection: "No products are currently available in this collection.",
    brandDisclaimer:
      "Brand tiles are demonstration navigation links only and do not imply commercial partnerships.",
  },
  product: {
    add: "ADD",
    outOfStock: "Out of stock",
    lowStock: "Low stock",
    offSuffix: "OFF",
    optionsLabel: "options",
    wishlistAdd: "Save to local wishlist",
    wishlistRemove: "Remove from local wishlist",
    decreaseQty: "Decrease quantity",
    increaseQty: "Increase quantity",
  },
  cartAdditions: {
    demoNotice:
      "Temporary local selection only — does not reserve stock or calculate checkout totals.",
    clearDemoCart: "Clear demo cart",
  },
  catalog: {
    breadcrumbHome: "Home",
    categoriesTitle: "All Grocery Categories",
    categoriesSubtitle:
      "Browse 12 demonstration grocery aisles and their subcategories.",
    allSubcategories: "All items",
    subcategoriesHeading: "Subcategories",
    brandsTitle: "Browse Brands",
    brandsSubtitle:
      "Explore demonstration catalog brands. Brand listings do not imply commercial partnerships.",
    brandSearchLabel: "Filter brands by name",
    brandSearchPlaceholder: "Search brand names...",
    noBrandsMatch: "No brands match your filter.",
    offersTitle: "Offers & Daily Deals",
    offersSubtitle:
      "Products with sample MRP comparison savings and configured daily deal picks.",
    dailyDealsBadge: "Daily Deals",
    searchTitle: "Search Catalog",
    searchResultsFor: "Results for",
    missingQueryTitle: "Search groceries, brands, or staples",
    missingQueryDescription:
      "Enter a product name, Hindi or Hinglish term (such as doodh, tamatar, atta), SKU, or barcode.",
    productsCountSingular: "product",
    productsCountPlural: "products",
    showingRangePrefix: "Showing",
    ofWord: "of",
    filtersButton: "Filters",
    filtersHeading: "Filters",
    filtersMobileDescription:
      "Refine products by category, brand, price range, and availability.",
    categoryLabel: "Category",
    allCategoriesOption: "All categories",
    brandLabel: "Brand",
    allBrandsOption: "All brands",
    priceRangeLabel: "Price range (₹)",
    minPricePlaceholder: "Min ₹",
    maxPricePlaceholder: "Max ₹",
    invalidPriceRange: "Minimum price cannot exceed maximum price.",
    inStockOnlyLabel: "In stock only",
    discountedOnlyLabel: "Discounted items only",
    applyFilters: "Apply filters",
    resetFilters: "Reset filters",
    removeFilterPrefix: "Remove filter",
    sortLabel: "Sort by",
    sortOptions: {
      relevance: "Relevance",
      merchandising: "Featured",
      price_asc: "Price: Low to High",
      price_desc: "Price: High to Low",
      discount_desc: "Discount: High to Low",
      name_asc: "Name: A–Z",
      name_desc: "Name: Z–A",
    },
    loadMore: "Load more products",
    loadingMore: "Loading more...",
    endOfResults: "End of results — all matching products shown.",
    previousPage: "Prev",
    nextPage: "Next",
    pageLabel: "Page",
    emptyTitle: "No matching products found",
    emptyDescription:
      "Try clearing or adjusting your active price, brand, or stock filters.",
    emptyOffersTitle: "No matching offer items found",
    emptyOffersDescription:
      "Adjust active filters or reset to view all demonstration deals.",
    noSearchResultsTitle: "No products matched your search",
    noSearchResultsDescription:
      "Try checking the spelling, searching in Hinglish/Hindi, or picking a configured suggestion below.",
    suggestedSearchesHeading: "Configured search suggestions",
    clearQuery: "Clear search query",
    matchedCategoriesHeading: "Matching categories",
    matchedBrandsHeading: "Matching brands",
  },
  searchPanel: {
    recentSearchesHeading: "Recent searches",
    clearRecentSearches: "Clear history",
    popularSearchesHeading: "Popular starter searches",
    popularPresetNote: "Configured suggestions",
    productsHeading: "Products",
    categoriesHeading: "Categories",
    brandsHeading: "Brands",
    noSuggestions: "No instant matches — press Enter to search all items.",
    searchAllFor: "Search all results for",
    suggestionsListLabel: "Search suggestions",
  },
  productDetail: {
    inStock: "In stock (demo)",
    lowStock: "Low stock (demo)",
    outOfStock: "Out of stock",
    selectPackSize: "Select pack size / variant",
    variantSkuLabel: "SKU",
    barcodeLabel: "Barcode",
    mrpLabel: "MRP",
    savePrefix: "Save",
    unitPriceLabel: "Unit rate",
    addToCart: "Add to cart",
    removeFromCart: "Remove",
    unavailableVariant: "Selected variant unavailable",
    invalidVariantNotice:
      "Requested variant was invalid or unavailable; showing the default variant instead.",
    pricingDemoNote:
      "Displayed prices are demonstration fixtures only and are not authoritative checkout prices.",
    weightedHeading: "Weighted produce selection",
    weightedBaseRate: "Base rate",
    weightedEstimatedTotal: "Estimated total",
    weightedDecrease: "Decrease weight",
    weightedIncrease: "Increase weight",
    weightedDisclaimer:
      "Estimated total shown for demonstration. Actual fulfillment weight and final adjustment are handled when packing is connected in Phase B4.",
    quickViewButton: "Quick view",
    quickViewTitle: "Product Quick View",
    quickViewDescription:
      "Preview pack options, sample pricing, and availability.",
    viewFullDetails: "View full product details",
    shareButton: "Share",
    linkCopied: "Product link copied to clipboard.",
    shareUnavailable:
      "Sharing is unavailable in this browser; copy the URL from the address bar.",
    galleryPrev: "Previous image",
    galleryNext: "Next image",
    galleryThumbnailPrefix: "View image",
    galleryFullscreen: "Open image fullscreen preview",
    galleryZoomTitle: "Product Image Preview",
    infoHeading: "Product Information",
    infoDisclaimer:
      "Demonstration product notes only — verify actual packaging labels, ingredients, and expiry dates upon delivery.",
    infoLabels: {
      description: "Overview",
      ingredients: "Ingredients",
      nutritionSummary: "Nutritional Information",
      allergens: "Allergen Information",
      storageInstructions: "Storage & Handling",
      manufacturer: "Manufacturer Details",
      countryOfOrigin: "Country of Origin",
      shelfLife: "Shelf Life",
      returnEligibility: "Return Eligibility",
    },
    relatedHeading: "Related Products",
    recentlyViewedHeading: "Recently Viewed Products",
    clearRecentlyViewed: "Clear history",
  },
  cartFull: {
    pageTitle: "Your Shopping Cart",
    pageSubtitle:
      "Review quantities, estimated sample MRP savings, coupons, and delivery eligibility.",
    proceedToCheckout: "Proceed to checkout",
    itemSubtotal: "Subtotal",
    billSummaryHeading: "Estimated Bill Summary",
    itemsSubtotalLabel: "Available items subtotal",
    mrpSavingsLabel: "Sample MRP savings (included in pricing)",
    couponDiscountLabel: "Demo coupon discount",
    deliveryFeeLabel: "Estimated delivery fee",
    freeLabel: "Free",
    smallCartFeeLabel: "Small-cart fee (demo)",
    taxNote:
      "Indicative prices are shown for demonstration only. Authoritative GST calculation and tax snapshots connect in B4.",
    estimatedTotalLabel: "Estimated payable total",
    quoteDisclaimer:
      "Frontend estimates are not authoritative checkout quotes and do not reserve stock.",
    freeDeliveryRemainingPrefix: "Add items worth",
    freeDeliveryUnlocked:
      "Free delivery threshold met for configured demo zones.",
    outOfStockWarning: "Out of stock — remove or acknowledge before checkout",
    missingVariantWarning: "Selected variant is currently unavailable",
    priceChangedNotice: "Demo price updated since item was added",
    acknowledgeIssuesLabel:
      "I acknowledge unavailable items will be excluded from the checkout estimate.",
    couponHeading: "Demo Coupons",
    couponPlaceholder: "Enter demo code (e.g. DEMO50, FRESH10)",
    applyCoupon: "Apply",
    removeCoupon: "Remove",
    couponDemoHint:
      "Sample coupons only — actual eligibility is enforced server-side in B4.",
    recommendationsHeading: "Recommended Additions",
    stickyCartViewLabel: "View cart",
    substitutionLabel: "Substitution preference",
    substitutionOptions: {
      contact_me: "Contact me before substitution",
      allow_alternatives: "Allow eligible alternatives",
      do_not_substitute: "Do not substitute",
    },
  },
  checkout: {
    title: "Checkout",
    subtitle:
      "Configuration-driven demo checkout flow — no real orders, stock holds, or payments occur.",
    demoSimulationBanner:
      "Development Checkout Simulation: No real orders, OTP verification, GST invoices, or payments are processed.",
    authGateTitle: "Customer Sign-In Required for Real Checkout",
    authGateDescription:
      "You can build a guest cart without signing in. Real checkout connects in B3.6/B4; enable the development session toggle below to preview checkout.",
    enableDemoSession: "Enable demo shopper session",
    disableDemoSession: "Exit demo shopper session",
    signInLinkLabel: "Go to Login",
    stepAddress: "Address",
    stepDelivery: "Delivery",
    stepPayment: "Payment & Review",
    backToCart: "Back to cart",
    backStep: "Back",
    continueToDelivery: "Continue to delivery",
    continueToPayment: "Continue to payment",
    addressHeading: "Delivery Address",
    useSyntheticPreset: "Fill synthetic demo address",
    savedAddressesLabel: "Session addresses (in-memory only)",
    addNewAddress: "Add new address",
    editAddress: "Edit address",
    saveAddress: "Save & use address",
    recipientName: "Recipient name",
    mobileNumber: "10-digit mobile number",
    houseFlat: "House / Flat no.",
    buildingSociety: "Building / Society (optional)",
    streetArea: "Street / Area",
    landmark: "Landmark (optional)",
    city: "City",
    state: "State",
    pincode: "6-digit Pincode",
    addressLabel: "Address label",
    addressLabels: { home: "Home", work: "Work", other: "Other" },
    addressValidationError:
      "Enter a valid name, 10-digit mobile (starting 6–9), address lines, city, state, and 6-digit pincode.",
    deliveryHeading: "Delivery Method & Preferences",
    fulfillmentLabel: "Fulfillment method",
    instantLabel: "Instant delivery",
    scheduledLabel: "Scheduled delivery",
    pickupLabel: "Store pickup",
    chooseSlotLabel: "Select delivery slot",
    instructionsLabel: "Delivery instructions (optional)",
    instructionsPlaceholder: "Gate code, ring bell preference, or landmark...",
    contactlessLabel: "Request contactless delivery",
    serviceabilityHeading: "Serviceability Check (Demo)",
    paymentHeading: "Payment Method & Order Review",
    paymentLabels: {
      cod: "Cash on Delivery (COD)",
      upi_qr: "Manual UPI QR Verification",
      razorpay: "Razorpay Online Payment (Foundation)",
      khata: "Approved Customer Khata (Demo)",
    },
    paymentDescriptions: {
      cod: "Pay at delivery subject to backend eligibility and configured COD limits.",
      upi_qr:
        "Submit a 12-digit UTR after viewing merchant QR when configured.",
      razorpay:
        "Online checkout gateway placeholder — actual SDK connects in B4.",
      khata:
        "Eligible merchant credit ledger option subject to server limit checks.",
    },
    codFirstOrderNote:
      "First-order mobile verification will be enforced by backend in B4.",
    codHighValueLabel:
      "Confirm high-value Cash on Delivery order acknowledgment",
    khataLimitLabel: "Credit limit",
    khataOutstandingLabel: "Outstanding",
    khataAvailableLabel: "Available",
    razorpayTitle: "Razorpay Payment Preview (Simulation)",
    razorpaySimulateInit: "Preview gateway initiation",
    razorpaySimulateFail: "Preview failed payment",
    razorpaySimulateCancel: "Preview cancelled flow",
    razorpayRetry: "Retry preview",
    reviewHeading: "Final Order Review",
    idempotencyLabel: "Idempotency key preview",
    simulateOrderSubmit: "Simulate checkout review",
    submittingLabel: "Processing simulation...",
    upiPageTitle: "Manual UPI QR Payment Verification",
    upiQrPlaceholderNote:
      "No real merchant UPI QR or payable link is configured in demo mode. Customer-entered UTR values never mark payment verified automatically.",
    upiUtrLabel: "12-digit UTR / Reference number",
    upiUtrPlaceholder: "Enter 12 digits (e.g. 412345678901)",
    upiUtrInvalid: "Enter a valid 12-digit numeric UTR reference.",
    upiSubmitUtr: "Submit UTR for verification",
    upiPendingNotice:
      "Verification pending: backend confirmation is required before order acceptance.",
    upiRejectedNotice:
      "Verification rejected in preview — verify reference details and retry.",
    successTitle: "Checkout Simulation Completed",
    successNoOrderTitle: "No Verified Order Found",
    successNoOrderDesc:
      "Direct access to this route does not represent a confirmed order. Return to your cart or checkout.",
    failedTitle: "Checkout / Payment Incomplete",
    failedDesc:
      "No order or charge was created. You can retry payment or return to your cart.",
    retryPayment: "Retry payment",
    returnToCart: "Return to cart",
    continueShopping: "Continue shopping",
    offlineWarning:
      "You appear offline. You can review your local cart, but checkout submission is disabled until reconnected.",
    noUsablePaymentError:
      "No usable payment methods are currently configured. Checkout cannot proceed.",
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
  home: {
    demoBadge: "प्रदर्शन कैटलॉग",
    demoNotice:
      "नमूना मूल्य, स्टॉक और स्थानीय कार्ट चयन केवल प्रदर्शन के लिए हैं — कोई इन्वेंटरी आरक्षित नहीं होती और चेकआउट अभी निष्क्रिय है।",
    unconfiguredTitle: "मर्चेंट कॉन्फ़िगरेशन के लिए स्टोरफ्रंट तैयार",
    unconfiguredDescription: "इस वातावरण में अभी कोई लाइव डेटाबेस कैटलॉग जुड़ा नहीं है।",
    viewAll: "सभी देखें",
    prevSlide: "पिछला बैनर",
    nextSlide: "अगला बैनर",
    pauseCarousel: "ऑटोप्ले रोकें",
    playCarousel: "ऑटोप्ले चलाएँ",
    slideIndicatorPrefix: "बैनर पर जाएँ",
    scrollPrev: "बाएँ स्क्रॉल करें",
    scrollNext: "दाएँ स्क्रॉल करें",
    emptyCollection: "इस संग्रह में अभी कोई उत्पाद उपलब्ध नहीं है।",
    brandDisclaimer:
      "ब्रांड टाइल केवल प्रदर्शन नेविगेशन के लिए हैं और व्यावसायिक साझेदारी का संकेत नहीं देतीं।",
  },
  product: {
    add: "जोड़ें",
    outOfStock: "स्टॉक समाप्त",
    lowStock: "कम स्टॉक",
    offSuffix: "छूट",
    optionsLabel: "विकल्प",
    wishlistAdd: "स्थानीय विशलिस्ट में जोड़ें",
    wishlistRemove: "स्थानीय विशलिस्ट से हटाएँ",
    decreaseQty: "मात्रा घटाएँ",
    increaseQty: "मात्रा बढ़ाएँ",
  },
  cartAdditions: {
    demoNotice:
      "केवल अस्थायी स्थानीय चयन — स्टॉक आरक्षित नहीं होता और चेकआउट कुल राशि अभी सक्रिय नहीं है।",
    clearDemoCart: "डेमो कार्ट साफ़ करें",
  },
  catalog: {
    breadcrumbHome: "होम",
    categoriesTitle: "सभी किराना श्रेणियाँ",
    categoriesSubtitle: "12 प्रदर्शन किराना श्रेणियाँ और उनकी उप-श्रेणियाँ देखें।",
    allSubcategories: "सभी उत्पाद",
    subcategoriesHeading: "उप-श्रेणियाँ",
    brandsTitle: "ब्रांड देखें",
    brandsSubtitle:
      "प्रदर्शन कैटलॉग ब्रांड देखें। ब्रांड सूची व्यावसायिक साझेदारी का संकेत नहीं देती।",
    brandSearchLabel: "नाम से ब्रांड खोजें",
    brandSearchPlaceholder: "ब्रांड नाम खोजें...",
    noBrandsMatch: "कोई ब्रांड मेल नहीं खाया।",
    offersTitle: "ऑफ़र और दैनिक डील्स",
    offersSubtitle: "डेमो MRP तुलना बचत और चयनित दैनिक ऑफ़र वाले उत्पाद।",
    dailyDealsBadge: "दैनिक ऑफ़र",
    searchTitle: "कैटलॉग खोजें",
    searchResultsFor: "खोज परिणाम",
    missingQueryTitle: "किराना, ब्रांड या दैनिक सामान खोजें",
    missingQueryDescription:
      "उत्पाद का नाम, हिंदी या हिंग्लिश शब्द (जैसे दूध, टमाटर, आटा), SKU या बारकोड दर्ज करें।",
    productsCountSingular: "उत्पाद",
    productsCountPlural: "उत्पाद",
    showingRangePrefix: "दिखाया जा रहा है",
    ofWord: "में से",
    filtersButton: "फ़िल्टर",
    filtersHeading: "फ़िल्टर",
    filtersMobileDescription:
      "श्रेणी, ब्रांड, मूल्य सीमा और स्टॉक उपलब्धता के अनुसार फ़िल्टर करें।",
    categoryLabel: "श्रेणी",
    allCategoriesOption: "सभी श्रेणियाँ",
    brandLabel: "ब्रांड",
    allBrandsOption: "सभी ब्रांड",
    priceRangeLabel: "मूल्य सीमा (₹)",
    minPricePlaceholder: "न्यूनतम ₹",
    maxPricePlaceholder: "अधिकतम ₹",
    invalidPriceRange: "न्यूनतम मूल्य अधिकतम मूल्य से अधिक नहीं हो सकता।",
    inStockOnlyLabel: "केवल स्टॉक में उपलब्ध",
    discountedOnlyLabel: "केवल छूट वाले उत्पाद",
    applyFilters: "फ़िल्टर लागू करें",
    resetFilters: "फ़िल्टर हटाएँ",
    removeFilterPrefix: "फ़िल्टर हटाएँ",
    sortLabel: "क्रमबद्ध करें",
    sortOptions: {
      relevance: "प्रासंगिकता",
      merchandising: "प्रमुख",
      price_asc: "कीमत: कम से ज़्यादा",
      price_desc: "कीमत: ज़्यादा से कम",
      discount_desc: "छूट: ज़्यादा से कम",
      name_asc: "नाम: A–Z",
      name_desc: "नाम: Z–A",
    },
    loadMore: "और उत्पाद लोड करें",
    loadingMore: "लोड हो रहा है...",
    endOfResults: "सभी मेल खाने वाले उत्पाद दिखाए जा चुके हैं।",
    previousPage: "पिछला",
    nextPage: "अगला",
    pageLabel: "पृष्ठ",
    emptyTitle: "कोई मेल खाने वाला उत्पाद नहीं मिला",
    emptyDescription: "सक्रिय मूल्य, ब्रांड या स्टॉक फ़िल्टर बदलें या रीसेट करें।",
    emptyOffersTitle: "कोई ऑफ़र उत्पाद नहीं मिला",
    emptyOffersDescription: "सभी डेमो ऑफ़र देखने के लिए फ़िल्टर रीसेट करें।",
    noSearchResultsTitle: "आपकी खोज से कोई उत्पाद नहीं मिला",
    noSearchResultsDescription:
      "वर्तनी जांचें, हिंदी/हिंग्लिश में खोजें या नीचे दिए सुझाव चुनें।",
    suggestedSearchesHeading: "सुझाए गए खोज शब्द",
    clearQuery: "खोज साफ़ करें",
    matchedCategoriesHeading: "मिलती श्रेणियाँ",
    matchedBrandsHeading: "मिलते ब्रांड",
  },
  searchPanel: {
    recentSearchesHeading: "हाल की खोजें",
    clearRecentSearches: "इतिहास साफ़ करें",
    popularSearchesHeading: "लोकप्रिय प्रारंभिक खोजें",
    popularPresetNote: "कॉन्फ़िगर किए गए सुझाव",
    productsHeading: "उत्पाद",
    categoriesHeading: "श्रेणियाँ",
    brandsHeading: "ब्रांड",
    noSuggestions: "तुरंत मिलान नहीं — सभी परिणाम देखने के लिए Enter दबाएँ।",
    searchAllFor: "सभी परिणाम खोजें",
    suggestionsListLabel: "खोज सुझाव",
  },
  productDetail: {
    inStock: "स्टॉक में उपलब्ध (डेमो)",
    lowStock: "कम स्टॉक (डेमो)",
    outOfStock: "स्टॉक समाप्त",
    selectPackSize: "पैक आकार / विकल्प चुनें",
    variantSkuLabel: "SKU",
    barcodeLabel: "बारकोड",
    mrpLabel: "MRP",
    savePrefix: "बचत",
    unitPriceLabel: "इकाई दर",
    addToCart: "कार्ट में जोड़ें",
    removeFromCart: "हटाएँ",
    unavailableVariant: "चयनित विकल्प उपलब्ध नहीं है",
    invalidVariantNotice:
      "मांगा गया विकल्प अमान्य था; डिफ़ॉल्ट विकल्प दिखाया जा रहा है।",
    pricingDemoNote: "दिखाए गए मूल्य केवल प्रदर्शन डेटा हैं, अंतिम चेकआउट मूल्य नहीं।",
    weightedHeading: "वज़न आधारित चयन",
    weightedBaseRate: "आधार दर",
    weightedEstimatedTotal: "अनुमानित कुल",
    weightedDecrease: "वज़न घटाएँ",
    weightedIncrease: "वज़न बढ़ाएँ",
    weightedDisclaimer:
      "प्रदर्शन के लिए अनुमानित कुल राशि। वास्तविक वज़न और अंतिम समायोजन चरण B4 में पैकिंग के समय लागू होगा।",
    quickViewButton: "त्वरित झलक",
    quickViewTitle: "उत्पाद त्वरित झलक",
    quickViewDescription: "पैक विकल्प, नमूना मूल्य और उपलब्धता देखें।",
    viewFullDetails: "पूरा उत्पाद विवरण देखें",
    shareButton: "साझा करें",
    linkCopied: "उत्पाद लिंक क्लिपबोर्ड पर कॉपी हो गया।",
    shareUnavailable:
      "इस ब्राउज़र में साझा करना उपलब्ध नहीं है; एड्रेस बार से लिंक कॉपी करें।",
    galleryPrev: "पिछली छवि",
    galleryNext: "अगली छवि",
    galleryThumbnailPrefix: "छवि देखें",
    galleryFullscreen: "छवि को बड़े रूप में देखें",
    galleryZoomTitle: "उत्पाद छवि पूर्वावलोकन",
    infoHeading: "उत्पाद जानकारी",
    infoDisclaimer:
      "केवल प्रदर्शन जानकारी — डिलीवरी के समय पैकेज लेबल, सामग्री और एक्सपायरी तिथि अवश्य जांचें।",
    infoLabels: {
      description: "विवरण",
      ingredients: "सामग्री",
      nutritionSummary: "पोषण संबंधी जानकारी",
      allergens: "एलर्जेन जानकारी",
      storageInstructions: "भंडारण निर्देश",
      manufacturer: "निर्माता विवरण",
      countryOfOrigin: "उत्पत्ति देश",
      shelfLife: "शेल्फ लाइफ़",
      returnEligibility: "वापसी पात्रता",
    },
    relatedHeading: "संबंधित उत्पाद",
    recentlyViewedHeading: "हाल ही में देखे गए उत्पाद",
    clearRecentlyViewed: "इतिहास साफ़ करें",
  },
  cartFull: {
    pageTitle: "आपका शॉपिंग कार्ट",
    pageSubtitle: "मात्रा, नमूना MRP बचत, कूपन और डिलीवरी पात्रता देखें।",
    proceedToCheckout: "चेकआउट पर जाएँ",
    itemSubtotal: "उप-योग",
    billSummaryHeading: "अनुमानित बिल सारांश",
    itemsSubtotalLabel: "उपलब्ध वस्तुओं का योग",
    mrpSavingsLabel: "नमूना MRP बचत (मूल्य में शामिल)",
    couponDiscountLabel: "डेमो कूपन छूट",
    deliveryFeeLabel: "अनुमानित डिलीवरी शुल्क",
    freeLabel: "निःशुल्क",
    smallCartFeeLabel: "छोटा कार्ट शुल्क (डेमो)",
    taxNote: "दिखाए गए मूल्य केवल प्रदर्शन के लिए हैं। वास्तविक GST गणना चरण B4 में जुड़ेगी।",
    estimatedTotalLabel: "अनुमानित देय राशि",
    quoteDisclaimer: "फ़्रंटएंड अनुमान अंतिम चेकआउट मूल्य नहीं हैं और स्टॉक आरक्षित नहीं करते।",
    freeDeliveryRemainingPrefix: "निःशुल्क डिलीवरी के लिए जोड़ें",
    freeDeliveryUnlocked:
      "कॉन्फ़िगर किए गए डेमो ज़ोन के लिए निःशुल्क डिलीवरी सीमा पूरी हुई।",
    outOfStockWarning: "स्टॉक समाप्त — चेकआउट से पहले हटाएँ या स्वीकार करें",
    missingVariantWarning: "चयनित विकल्प अभी उपलब्ध नहीं है",
    priceChangedNotice: "कार्ट में जोड़ने के बाद डेमो मूल्य बदला है",
    acknowledgeIssuesLabel:
      "मैं समझता हूँ कि अनुपलब्ध वस्तुएँ चेकआउट अनुमान में शामिल नहीं होंगी।",
    couponHeading: "डेमो कूपन",
    couponPlaceholder: "कूपन कोड दर्ज करें (जैसे DEMO50, FRESH10)",
    applyCoupon: "लागू करें",
    removeCoupon: "हटाएँ",
    couponDemoHint:
      "केवल नमूना कूपन — वास्तविक पात्रता चरण B4 में सर्वर द्वारा जांची जाएगी।",
    recommendationsHeading: "सुझाई गई वस्तुएँ",
    stickyCartViewLabel: "कार्ट देखें",
    substitutionLabel: "विकल्प प्राथमिकता",
    substitutionOptions: {
      contact_me: "विकल्प से पहले मुझसे संपर्क करें",
      allow_alternatives: "उपयुक्त विकल्प की अनुमति दें",
      do_not_substitute: "कोई विकल्प न दें",
    },
  },
  checkout: {
    title: "चेकआउट",
    subtitle:
      "कॉन्फ़िगरेशन आधारित डेमो चेकआउट — कोई वास्तविक ऑर्डर या भुगतान नहीं होता।",
    demoSimulationBanner:
      "विकास चेकआउट सिमुलेशन: कोई वास्तविक ऑर्डर, OTP, GST चालान या भुगतान नहीं होता।",
    authGateTitle: "वास्तविक चेकआउट के लिए लॉगिन आवश्यक है",
    authGateDescription:
      "आप बिना लॉगिन के कार्ट बना सकते हैं। पूर्वावलोकन के लिए नीचे डेमो सत्र सक्रिय करें।",
    enableDemoSession: "डेमो सत्र सक्रिय करें",
    disableDemoSession: "डेमो सत्र बंद करें",
    signInLinkLabel: "लॉगिन पर जाएँ",
    stepAddress: "पता",
    stepDelivery: "डिलीवरी",
    stepPayment: "भुगतान और समीक्षा",
    backToCart: "कार्ट पर लौटें",
    backStep: "पिछला",
    continueToDelivery: "डिलीवरी पर आगे बढ़ें",
    continueToPayment: "भुगतान पर आगे बढ़ें",
    addressHeading: "डिलीवरी पता",
    useSyntheticPreset: "डेमो पता भरें",
    savedAddressesLabel: "सत्र पते (केवल मेमोरी में)",
    addNewAddress: "नया पता जोड़ें",
    editAddress: "पता बदलें",
    saveAddress: "पता सहेजें और उपयोग करें",
    recipientName: "प्राप्तकर्ता का नाम",
    mobileNumber: "10-अंकीय मोबाइल नंबर",
    houseFlat: "मकान / फ़्लैट नंबर",
    buildingSociety: "भवन / सोसायटी (वैकल्पिक)",
    streetArea: "गली / क्षेत्र",
    landmark: "लैंडमार्क (वैकल्पिक)",
    city: "शहर",
    state: "राज्य",
    pincode: "6-अंकीय पिनकोड",
    addressLabel: "पता प्रकार",
    addressLabels: { home: "घर", work: "कार्यस्थल", other: "अन्य" },
    addressValidationError:
      "मान्य नाम, 10-अंकीय मोबाइल, पता, शहर, राज्य और 6-अंकीय पिनकोड दर्ज करें।",
    deliveryHeading: "डिलीवरी विधि और प्राथमिकताएँ",
    fulfillmentLabel: "डिलीवरी विकल्प",
    instantLabel: "त्वरित डिलीवरी",
    scheduledLabel: "निर्धारित स्लॉट डिलीवरी",
    pickupLabel: "स्टोर पिकअप",
    chooseSlotLabel: "डिलीवरी स्लॉट चुनें",
    instructionsLabel: "डिलीवरी निर्देश (वैकल्पिक)",
    instructionsPlaceholder: "गेट कोड, घंटी या पहचान लिखें...",
    contactlessLabel: "कॉन्टैक्टलेस डिलीवरी चुनें",
    serviceabilityHeading: "सेवा पात्रता जांच (डेमो)",
    paymentHeading: "भुगतान विधि और अंतिम समीक्षा",
    paymentLabels: {
      cod: "कैश ऑन डिलीवरी (COD)",
      upi_qr: "मैनुअल UPI QR सत्यापन",
      razorpay: "Razorpay ऑनलाइन भुगतान (आधार)",
      khata: "स्वीकृत ग्राहक खाता (डेमो)",
    },
    paymentDescriptions: {
      cod: "बैकएंड पात्रता और सीमा के अधीन डिलीवरी पर भुगतान।",
      upi_qr: "मर्चेंट QR कॉन्फ़िगर होने पर 12-अंकीय UTR दर्ज करें।",
      razorpay: "ऑनलाइन भुगतान प्लेसहोल्डर — वास्तविक SDK चरण B4 में जुड़ेगा।",
      khata: "सर्वर क्रेडिट सीमा जांच के अधीन खाता विकल्प।",
    },
    codFirstOrderNote:
      "पहले ऑर्डर पर मोबाइल सत्यापन चरण B4 में बैकएंड द्वारा लागू होगा।",
    codHighValueLabel: "उच्च मूल्य COD ऑर्डर की पुष्टि करें",
    khataLimitLabel: "क्रेडिट सीमा",
    khataOutstandingLabel: "बकाया",
    khataAvailableLabel: "उपलब्ध",
    razorpayTitle: "Razorpay भुगतान पूर्वावलोकन (सिमुलेशन)",
    razorpaySimulateInit: "गेटवे आरंभ पूर्वावलोकन",
    razorpaySimulateFail: "विफल भुगतान पूर्वावलोकन",
    razorpaySimulateCancel: "रद्द भुगतान पूर्वावलोकन",
    razorpayRetry: "पुनः प्रयास करें",
    reviewHeading: "अंतिम ऑर्डर समीक्षा",
    idempotencyLabel: "आइडेंपोटेंसी कुंजी पूर्वावलोकन",
    simulateOrderSubmit: "चेकआउट समीक्षा सिमुलेट करें",
    submittingLabel: "सिमुलेशन प्रक्रिया में...",
    upiPageTitle: "मैनुअल UPI QR भुगतान सत्यापन",
    upiQrPlaceholderNote:
      "डेमो मोड में कोई वास्तविक मर्चेंट UPI QR कॉन्फ़िगर नहीं है। केवल ग्राहक के UTR दर्ज करने से भुगतान सफल नहीं माना जाता।",
    upiUtrLabel: "12-अंकीय UTR / संदर्भ संख्या",
    upiUtrPlaceholder: "12 अंक दर्ज करें (उदा. 412345678901)",
    upiUtrInvalid: "मान्य 12-अंकीय संख्यात्मक UTR दर्ज करें।",
    upiSubmitUtr: "सत्यापन के लिए UTR भेजें",
    upiPendingNotice: "सत्यापन लंबित: ऑर्डर स्वीकृति से पहले बैकएंड पुष्टि आवश्यक है।",
    upiRejectedNotice: "पूर्वावलोकन में अस्वीकृत — विवरण जांचें और पुनः प्रयास करें।",
    successTitle: "चेकआउट सिमुलेशन पूर्ण",
    successNoOrderTitle: "कोई सत्यापित ऑर्डर नहीं मिला",
    successNoOrderDesc:
      "इस रूट पर सीधे आने से ऑर्डर की पुष्टि नहीं होती। कृपया कार्ट या चेकआउट पर लौटें।",
    failedTitle: "चेकआउट / भुगतान अपूर्ण",
    failedDesc:
      "कोई ऑर्डर या शुल्क नहीं बनाया गया। आप पुनः प्रयास कर सकते हैं या कार्ट पर लौट सकते हैं।",
    retryPayment: "भुगतान पुनः प्रयास करें",
    returnToCart: "कार्ट पर लौटें",
    continueShopping: "खरीदारी जारी रखें",
    offlineWarning:
      "आप ऑफ़लाइन दिख रहे हैं। आप स्थानीय कार्ट देख सकते हैं, लेकिन ऑफ़लाइन चेकआउट सबमिट निष्क्रिय है।",
    noUsablePaymentError:
      "कोई उपयोगी भुगतान विधि कॉन्फ़िगर नहीं है। चेकआउट आगे नहीं बढ़ सकता।",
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
