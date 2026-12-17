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
    selectSavedAddress: string;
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
  auth: {
    signInTitle: string;
    registerTitle: string;
    subtitle: string;
    demoBanner: string;
    unavailableTitle: string;
    unavailableDesc: string;
    offlineNotice: string;
    sessionExpiredNotice: string;
    tabSignIn: string;
    tabRegister: string;
    methodMobileOtp: string;
    methodEmail: string;
    mobileLabel: string;
    mobilePlaceholder: string;
    mobileInvalidError: string;
    sendOtpButton: string;
    otpInputLabel: string;
    otpInvalidError: string;
    otpExpiredLabel: string;
    otpRateLimitLabel: string;
    otpVerifyFailedLabel: string;
    verifyOtpButton: string;
    resendOtpButton: string;
    resendWaitPrefix: string;
    changeMobileButton: string;
    demoSignInMobileButton: string;
    emailModePassword: string;
    emailModeOtp: string;
    fullNameLabel: string;
    fullNameInvalidError: string;
    emailLabel: string;
    emailPlaceholder: string;
    emailInvalidError: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    confirmPasswordLabel: string;
    passwordShowLabel: string;
    passwordHideLabel: string;
    passwordMismatchError: string;
    passwordRequirementsHeading: string;
    passwordMinLengthRule: string;
    passwordAlphaNumRule: string;
    forgotPasswordLink: string;
    submitSignInButton: string;
    submitRegisterButton: string;
    genericAuthFailedNotice: string;
    demoSignInEmailButton: string;
    demoRegisterEmailButton: string;
    sendEmailOtpButton: string;
    emailVerificationPendingTitle: string;
    emailVerificationPendingDesc: string;
    resendVerificationButton: string;
    googleContinueButton: string;
    googleDisabledLabel: string;
    googleUnavailableLabel: string;
    googleCancelledLabel: string;
    googleErrorLabel: string;
    googlePreparingLabel: string;
    continueAsGuest: string;
    returnDestinationPrefix: string;
    forgotTitle: string;
    forgotDesc: string;
    forgotSubmitButton: string;
    forgotSubmittedTitle: string;
    forgotSubmittedDesc: string;
    resetTitle: string;
    resetDesc: string;
    resetInvalidTokenTitle: string;
    resetExpiredTokenTitle: string;
    resetMissingTokenTitle: string;
    resetTokenInvalidDesc: string;
    resetSubmitButton: string;
    resetCompletedTitle: string;
    resetCompletedDesc: string;
    verifyPageTitle: string;
    verifyPageDesc: string;
    verifyFailedLabel: string;
    backToSignIn: string;
  };
  account: {
    dashboardTitle: string;
    dashboardSubtitle: string;
    guestTitle: string;
    guestDescription: string;
    signInCta: string;
    registerCta: string;
    expiredTitle: string;
    expiredDescription: string;
    verificationReqTitle: string;
    disabledTitle: string;
    demoSessionBadge: string;
    profileSummaryTitle: string;
    verifiedBadge: string;
    unverifiedBadge: string;
    logoutButton: string;
    backToAccount: string;
    navItems: {
      overview: string;
      orders: string;
      wishlist: string;
      addresses: string;
      khata: string;
      profile: string;
      settings: string;
      sessions: string;
      privacy: string;
    };
    cards: {
      ordersDesc: string;
      wishlistDesc: string;
      addressesDesc: string;
      khataDesc: string;
      profileDesc: string;
      settingsDesc: string;
      sessionsDesc: string;
      privacyDesc: string;
      helpTitle: string;
      helpDesc: string;
    };
    profileTitle: string;
    profileSubtitle: string;
    avatarUrlLabel: string;
    avatarUrlPlaceholder: string;
    preferredLanguageLabel: string;
    saveProfileButton: string;
    profileSavedNotice: string;
    identityVerificationNote: string;
    changeEmailButton: string;
    changeMobileButton: string;
    identityChangeNotice: string;
    addressesTitle: string;
    addressesSubtitle: string;
    addAddressButton: string;
    emptyAddressesTitle: string;
    emptyAddressesDesc: string;
    defaultBadge: string;
    setDefaultButton: string;
    editAddressButton: string;
    deleteAddressButton: string;
    deleteConfirmTitle: string;
    deleteConfirmDesc: string;
    cancelButton: string;
    confirmDeleteButton: string;
    addressNotFoundTitle: string;
    addressNotFoundDesc: string;
    serviceableLabel: string;
    notServiceableLabel: string;
    settingsTitle: string;
    settingsSubtitle: string;
    appearanceLabel: string;
    languageLabel: string;
    notificationsHeading: string;
    marketingEmailLabel: string;
    marketingWhatsAppLabel: string;
    orderAlertsLabel: string;
    priceDropAlertsLabel: string;
    localPreferenceNote: string;
    sessionsTitle: string;
    sessionsSubtitle: string;
    currentSessionBadge: string;
    syntheticSessionBadge: string;
    revokeSessionButton: string;
    revokeOthersButton: string;
    reauthPromptTitle: string;
    reauthPromptDesc: string;
    reauthConfirmButton: string;
    accountLinkingTitle: string;
    accountLinkingSubtitle: string;
    linkedLabel: string;
    notLinkedLabel: string;
    unlinkButton: string;
    linkMethodButton: string;
    lastMethodBlockedError: string;
    linkOwnershipNote: string;
    privacyTitle: string;
    privacySubtitle: string;
    privacyPolicyLink: string;
    exportHeading: string;
    exportDesc: string;
    exportButton: string;
    exportPendingLabel: string;
    deleteAccountHeading: string;
    deleteAccountDesc: string;
    deleteAccountButton: string;
    deleteAccountConfirmTitle: string;
    deleteAccountConfirmDesc: string;
    deleteConfirmPlaceholder: string;
    deletePendingLabel: string;
    dpdpDisclaimer: string;
    futurePhaseB37Note: string;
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
    selectSavedAddress: "Use this address",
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
  auth: {
    signInTitle: "Sign In to OKmart Now",
    registerTitle: "Create Customer Account",
    subtitle:
      "Configuration-driven authentication foundation preparing Better Auth and OTP flows for Phase B4.",
    demoBanner:
      "Development Authentication Foundation: No real OTPs, OAuth redirects, password hashing, or session tokens are created.",
    unavailableTitle: "Customer sign-in unavailable",
    unavailableDesc:
      "No authentication providers are configured in this environment. You can still browse the storefront as a guest.",
    offlineNotice:
      "You appear offline. Sign-in and verification actions require an active connection.",
    sessionExpiredNotice:
      "Your session preview has expired. Sign in again to continue.",
    tabSignIn: "Sign In",
    tabRegister: "Create Account",
    methodMobileOtp: "Mobile OTP",
    methodEmail: "Email",
    mobileLabel: "Indian Mobile Number",
    mobilePlaceholder: "10-digit mobile number (e.g. 9800000000)",
    mobileInvalidError:
      "Enter a valid 10-digit Indian mobile number starting with 6–9.",
    sendOtpButton: "Continue with OTP",
    otpInputLabel: "6-digit Verification Code",
    otpInvalidError: "Enter a valid 6-digit numeric verification code.",
    otpExpiredLabel:
      "Verification code expired. Request a new code to continue.",
    otpRateLimitLabel:
      "Too many verification requests in preview. Wait before trying again.",
    otpVerifyFailedLabel:
      "Arbitrary OTP codes cannot be accepted without B4 backend verification.",
    verifyOtpButton: "Verify OTP (Requires B4 Backend)",
    resendOtpButton: "Resend OTP",
    resendWaitPrefix: "Resend in",
    changeMobileButton: "Change mobile number",
    demoSignInMobileButton: "Preview with synthetic demo shopper",
    emailModePassword: "Email & Password",
    emailModeOtp: "Email OTP",
    fullNameLabel: "Full Name",
    fullNameInvalidError: "Enter at least 2 characters for your full name.",
    emailLabel: "Email Address",
    emailPlaceholder: "you@example.com",
    emailInvalidError: "Enter a valid email address.",
    passwordLabel: "Password",
    passwordPlaceholder: "Minimum 8 characters",
    confirmPasswordLabel: "Confirm Password",
    passwordShowLabel: "Show password",
    passwordHideLabel: "Hide password",
    passwordMismatchError: "Passwords do not match.",
    passwordRequirementsHeading: "Password requirements",
    passwordMinLengthRule: "At least 8 characters",
    passwordAlphaNumRule: "Contains letters and numbers",
    forgotPasswordLink: "Forgot password?",
    submitSignInButton: "Sign In",
    submitRegisterButton: "Create Account",
    genericAuthFailedNotice:
      "Sign-in cannot complete without B4 backend authentication; use the explicit demo preview below during development.",
    demoSignInEmailButton: "Preview sign-in as synthetic demo shopper",
    demoRegisterEmailButton: "Preview account setup as synthetic demo shopper",
    sendEmailOtpButton: "Send Email Verification Code",
    emailVerificationPendingTitle: "Email verification pending",
    emailVerificationPendingDesc:
      "When B4 connects Better Auth, a verification link or code will be sent to your email address.",
    resendVerificationButton: "Resend verification request",
    googleContinueButton: "Continue with Google",
    googleDisabledLabel:
      "Google sign-in is disabled in current merchant configuration.",
    googleUnavailableLabel:
      "Google OAuth credentials are not configured yet (connects in B4).",
    googleCancelledLabel:
      "Google authentication was cancelled before completion.",
    googleErrorLabel: "Google sign-in encountered a provider error in preview.",
    googlePreparingLabel: "Preparing Google OAuth redirect...",
    continueAsGuest: "Continue browsing as guest",
    returnDestinationPrefix: "After sign-in, returns to:",
    forgotTitle: "Forgot Password",
    forgotDesc:
      "Enter your registered email address to request password recovery instructions once B4 email delivery connects.",
    forgotSubmitButton: "Request password reset",
    forgotSubmittedTitle: "Reset request recorded (preview)",
    forgotSubmittedDesc:
      "If an eligible account matches that email once B4 connects, reset instructions will be sent without revealing account status.",
    resetTitle: "Reset Password",
    resetDesc:
      "Set a new account password using a valid server-issued reset token.",
    resetInvalidTokenTitle: "Invalid password reset token",
    resetExpiredTokenTitle: "Expired password reset token",
    resetMissingTokenTitle: "Missing password reset token",
    resetTokenInvalidDesc:
      "This password reset link is missing, invalid, or expired. Request a fresh link to continue.",
    resetSubmitButton: "Confirm password reset",
    resetCompletedTitle: "Password reset preview complete",
    resetCompletedDesc:
      "In production (B4), your password update will be verified server-side and active sessions refreshed.",
    verifyPageTitle: "Verify Email Address",
    verifyPageDesc:
      "Email verification confirms account ownership before enabling verified notifications or sensitive actions.",
    verifyFailedLabel:
      "Verification could not be confirmed automatically without a backend token.",
    backToSignIn: "Back to Sign In",
  },
  account: {
    dashboardTitle: "Customer Account",
    dashboardSubtitle:
      "Manage your storefront profile, delivery addresses, security sessions, and preferences.",
    guestTitle: "Sign in to access your account",
    guestDescription:
      "Guest browsing and cart building remain open. Sign in with your customer session or activate the synthetic demo shopper in development.",
    signInCta: "Sign In",
    registerCta: "Create Account",
    expiredTitle: "Your session expired",
    expiredDescription:
      "For security, sign in again before accessing customer profile or checkout identity details.",
    verificationReqTitle: "Verification required before continuing",
    disabledTitle: "Account access unavailable",
    demoSessionBadge: "Synthetic Demo Session (In-Memory)",
    profileSummaryTitle: "Profile Overview",
    verifiedBadge: "Verified",
    unverifiedBadge: "Unverified",
    logoutButton: "Sign Out",
    backToAccount: "Back to Account",
    navItems: {
      overview: "Overview",
      orders: "My Orders",
      wishlist: "Wishlist",
      addresses: "Saved Addresses",
      khata: "My Khata",
      profile: "Personal Info",
      settings: "Preferences",
      sessions: "Security & Sessions",
      privacy: "Privacy & Data",
    },
    cards: {
      ordersDesc: "View order history, live tracking, and invoices (B3.7).",
      wishlistDesc: "View and manage locally saved wishlist items (B3.7).",
      addressesDesc: "Manage delivery addresses, defaults, and pincode checks.",
      khataDesc: "Configured merchant credit ledger overview (B3.7).",
      profileDesc:
        "Edit display name, language, and review verification badges.",
      settingsDesc: "Appearance theme, language, and communication opt-ins.",
      sessionsDesc:
        "Inspect session fixtures, revoke devices, and account links.",
      privacyDesc: "DPDP consent controls, data export, and deletion requests.",
      helpTitle: "Help & Support",
      helpDesc: "Store support details, FAQs, and delivery policy.",
    },
    profileTitle: "Personal Information",
    profileSubtitle:
      "Edit non-sensitive display details. Verified email and mobile changes always require backend verification.",
    avatarUrlLabel: "Optional profile image URL",
    avatarUrlPlaceholder: "https://example.invalid/avatar.png",
    preferredLanguageLabel: "Preferred storefront language",
    saveProfileButton: "Save profile details",
    profileSavedNotice:
      "Profile details updated for current in-memory session.",
    identityVerificationNote:
      "Email and mobile verification flags are server-controlled in B4 and cannot be changed from client inputs.",
    changeEmailButton: "Request email change",
    changeMobileButton: "Request mobile number change",
    identityChangeNotice:
      "Changing verified email or mobile requires reauthentication and OTP/link verification in B4.",
    addressesTitle: "Saved Addresses",
    addressesSubtitle:
      "Shared with checkout. Serviceability is evaluated dynamically and never assumed purely because an address is saved.",
    addAddressButton: "Add new address",
    emptyAddressesTitle: "No saved addresses in this session",
    emptyAddressesDesc:
      "Add a delivery address or prefill a synthetic demo address to validate pincode serviceability.",
    defaultBadge: "Default",
    setDefaultButton: "Set as default",
    editAddressButton: "Edit",
    deleteAddressButton: "Delete",
    deleteConfirmTitle: "Delete saved address?",
    deleteConfirmDesc:
      "Removing this address will also clear it from checkout selection until you pick another serviceable address.",
    cancelButton: "Cancel",
    confirmDeleteButton: "Delete address",
    addressNotFoundTitle: "Address not found",
    addressNotFoundDesc:
      "The requested address ID does not exist in the current session or could not be accessed.",
    serviceableLabel: "Serviceable (demo zone matched)",
    notServiceableLabel: "Needs delivery zone / verification check",
    settingsTitle: "Settings & Preferences",
    settingsSubtitle:
      "Configure storefront language, light/dark theme, and communication preferences.",
    appearanceLabel: "Theme Mode",
    languageLabel: "Storefront Language",
    notificationsHeading: "Communication & Consent Preferences",
    marketingEmailLabel: "Promotional emails & seasonal offers (optional)",
    marketingWhatsAppLabel: "Promotional WhatsApp updates (optional)",
    orderAlertsLabel: "Transactional order & delivery alerts",
    priceDropAlertsLabel: "Wishlist availability alerts (when enabled in B4)",
    localPreferenceNote:
      "Theme and language apply in this browser immediately. Account-wide communication sync activates in B4.",
    sessionsTitle: "Security, Sessions & Account Linking",
    sessionsSubtitle:
      "Review synthetic demo sessions and prepare Better Auth device revocation & login method linking.",
    currentSessionBadge: "Current session",
    syntheticSessionBadge: "Synthetic fixture",
    revokeSessionButton: "Revoke session",
    revokeOthersButton: "Sign out other sessions",
    reauthPromptTitle: "Reauthentication Required (Foundation)",
    reauthPromptDesc:
      "Sensitive actions (revoking sessions, unlinking login methods, changing email/mobile, or deletion) require fresh authentication in B4.",
    reauthConfirmButton: "Acknowledge reauth step (demo)",
    accountLinkingTitle: "Connected Sign-In Methods",
    accountLinkingSubtitle:
      "Accounts never merge automatically on email match; ownership verification and at least one usable method are always enforced.",
    linkedLabel: "Linked",
    notLinkedLabel: "Not linked",
    unlinkButton: "Unlink",
    linkMethodButton: "Link method (B4)",
    lastMethodBlockedError:
      "Cannot unlink the last remaining usable sign-in method.",
    linkOwnershipNote:
      "Linking or unlinking login methods executes server-side in B4 after fresh ownership verification.",
    privacyTitle: "Privacy & Data Controls",
    privacySubtitle:
      "Review privacy commitments, manage consent, and submit export or deletion requests.",
    privacyPolicyLink: "Read Privacy Policy",
    exportHeading: "Personal Data Export",
    exportDesc:
      "Request a portable summary of account records once backend storage connects in B4.",
    exportButton: "Request data export",
    exportPendingLabel:
      "Pending B4 backend processing — no synthetic export generated.",
    deleteAccountHeading: "Account Deletion Request",
    deleteAccountDesc:
      "Request permanent account deletion subject to statutory order & GST retention rules.",
    deleteAccountButton: "Request account deletion",
    deleteAccountConfirmTitle: "Confirm account deletion request?",
    deleteAccountConfirmDesc:
      "In production (B4), this requires reauthentication and preserves mandatory tax/order audit records as required by law. Type DELETE to preview.",
    deleteConfirmPlaceholder: "Type DELETE to confirm",
    deletePendingLabel:
      "Deletion request queued in preview (pending B4 verification & statutory checks).",
    dpdpDisclaimer:
      "Frontend DPDP workflow foundation only — real export bundles, erasure, and statutory retention enforce in B4.",
    futurePhaseB37Note:
      "Full interface connects in Phase B3.7 without fabricated records.",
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
    selectSavedAddress: "यह पता चुनें",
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
  auth: {
    signInTitle: "OKmart Now में साइन इन करें",
    registerTitle: "ग्राहक खाता बनाएँ",
    subtitle:
      "चरण B4 के लिए Better Auth और OTP प्रवाह तैयार करने हेतु कॉन्फ़िगरेशन-आधारित प्रमाणीकरण आधार।",
    demoBanner:
      "विकास प्रमाणीकरण आधार: कोई वास्तविक OTP, OAuth रीडायरेक्ट, पासवर्ड स्टोरेज या सत्र टोकन नहीं बनता।",
    unavailableTitle: "ग्राहक साइन-इन उपलब्ध नहीं है",
    unavailableDesc:
      "इस वातावरण में कोई प्रमाणीकरण प्रदाता कॉन्फ़िगर नहीं है। आप अतिथि के रूप में ब्राउज़ कर सकते हैं।",
    offlineNotice:
      "आप ऑफ़लाइन दिख रहे हैं। साइन-इन और सत्यापन के लिए सक्रिय कनेक्शन आवश्यक है।",
    sessionExpiredNotice:
      "आपका सत्र पूर्वावलोकन समाप्त हो गया है। जारी रखने के लिए पुनः साइन इन करें।",
    tabSignIn: "साइन इन",
    tabRegister: "खाता बनाएँ",
    methodMobileOtp: "मोबाइल OTP",
    methodEmail: "ईमेल",
    mobileLabel: "भारतीय मोबाइल नंबर",
    mobilePlaceholder: "10-अंकीय मोबाइल नंबर (उदा. 9800000000)",
    mobileInvalidError:
      "6–9 से शुरू होने वाला मान्य 10-अंकीय भारतीय मोबाइल नंबर दर्ज करें।",
    sendOtpButton: "OTP से जारी रखें",
    otpInputLabel: "6-अंकीय सत्यापन कोड",
    otpInvalidError: "मान्य 6-अंकीय संख्यात्मक सत्यापन कोड दर्ज करें।",
    otpExpiredLabel: "सत्यापन कोड समाप्त हो गया। नया कोड प्राप्त करें।",
    otpRateLimitLabel:
      "पूर्वावलोकन में अत्यधिक अनुरोध। कृपया थोड़ी देर बाद पुनः प्रयास करें।",
    otpVerifyFailedLabel:
      "B4 बैकएंड सत्यापन के बिना मनमाना OTP कोड स्वीकार नहीं किया जा सकता।",
    verifyOtpButton: "OTP सत्यापित करें (B4 बैकएंड आवश्यक)",
    resendOtpButton: "OTP पुनः भेजें",
    resendWaitPrefix: "पुनः भेजें",
    changeMobileButton: "मोबाइल नंबर बदलें",
    demoSignInMobileButton: "सिंथेटिक डेमो ग्राहक से पूर्वावलोकन करें",
    emailModePassword: "ईमेल और पासवर्ड",
    emailModeOtp: "ईमेल OTP",
    fullNameLabel: "पूरा नाम",
    fullNameInvalidError: "अपने पूरे नाम के लिए कम से कम 2 अक्षर दर्ज करें।",
    emailLabel: "ईमेल पता",
    emailPlaceholder: "you@example.com",
    emailInvalidError: "मान्य ईमेल पता दर्ज करें।",
    passwordLabel: "पासवर्ड",
    passwordPlaceholder: "कम से कम 8 अक्षर",
    confirmPasswordLabel: "पासवर्ड की पुष्टि करें",
    passwordShowLabel: "पासवर्ड दिखाएँ",
    passwordHideLabel: "पासवर्ड छिपाएँ",
    passwordMismatchError: "दोनों पासवर्ड मेल नहीं खाते।",
    passwordRequirementsHeading: "पासवर्ड आवश्यकताएँ",
    passwordMinLengthRule: "कम से कम 8 अक्षर",
    passwordAlphaNumRule: "अक्षर और संख्याएँ दोनों शामिल हों",
    forgotPasswordLink: "पासवर्ड भूल गए?",
    submitSignInButton: "साइन इन करें",
    submitRegisterButton: "खाता बनाएँ",
    genericAuthFailedNotice:
      "B4 बैकएंड प्रमाणीकरण के बिना साइन-इन पूरा नहीं हो सकता; विकास के लिए नीचे डेमो पूर्वावलोकन का उपयोग करें।",
    demoSignInEmailButton: "सिंथेटिक डेमो ग्राहक के रूप में साइन-इन देखें",
    demoRegisterEmailButton: "सिंथेटिक डेमो ग्राहक के रूप में खाता सेटअप देखें",
    sendEmailOtpButton: "ईमेल सत्यापन कोड भेजें",
    emailVerificationPendingTitle: "ईमेल सत्यापन लंबित है",
    emailVerificationPendingDesc:
      "जब B4 में Better Auth जुड़ेगा, तो आपके ईमेल पर सत्यापन लिंक या कोड भेजा जाएगा।",
    resendVerificationButton: "सत्यापन अनुरोध पुनः भेजें",
    googleContinueButton: "Google से जारी रखें",
    googleDisabledLabel: "वर्तमान मर्चेंट कॉन्फ़िगरेशन में Google साइन-इन बंद है।",
    googleUnavailableLabel:
      "Google OAuth क्रेडेंशियल अभी कॉन्फ़िगर नहीं हैं (B4 में जुड़ेगा)।",
    googleCancelledLabel: "पूरा होने से पहले Google प्रमाणीकरण रद्द कर दिया गया।",
    googleErrorLabel: "पूर्वावलोकन में Google साइन-इन प्रदाता त्रुटि।",
    googlePreparingLabel: "Google OAuth रीडायरेक्ट तैयार हो रहा है...",
    continueAsGuest: "अतिथि के रूप में ब्राउज़िंग जारी रखें",
    returnDestinationPrefix: "साइन-इन के बाद वापसी स्थान:",
    forgotTitle: "पासवर्ड भूल गए",
    forgotDesc:
      "B4 ईमेल डिलीवरी जुड़ने के बाद पासवर्ड रिकवरी निर्देश अनुरोध करने के लिए अपना ईमेल दर्ज करें।",
    forgotSubmitButton: "पासवर्ड रीसेट अनुरोध भेजें",
    forgotSubmittedTitle: "रीसेट अनुरोध दर्ज (पूर्वावलोकन)",
    forgotSubmittedDesc:
      "यदि कोई पात्र खाता मेल खाता है, तो खाते की स्थिति उजागर किए बिना B4 में निर्देश भेजे जाएँगे।",
    resetTitle: "पासवर्ड रीसेट करें",
    resetDesc: "मान्य सर्वर टोकन का उपयोग करके नया पासवर्ड सेट करें।",
    resetInvalidTokenTitle: "अमान्य पासवर्ड रीसेट टोकन",
    resetExpiredTokenTitle: "समाप्त पासवर्ड रीसेट टोकन",
    resetMissingTokenTitle: "पासवर्ड रीसेट टोकन अनुपस्थित",
    resetTokenInvalidDesc:
      "यह रीसेट लिंक अनुपस्थित, अमान्य या समाप्त हो गया है। नया लिंक अनुरोध करें।",
    resetSubmitButton: "पासवर्ड रीसेट की पुष्टि करें",
    resetCompletedTitle: "पासवर्ड रीसेट पूर्वावलोकन पूर्ण",
    resetCompletedDesc:
      "प्रोडक्शन (B4) में आपका पासवर्ड सर्वर पर सत्यापित होगा और सक्रिय सत्र रीफ़्रेश होंगे।",
    verifyPageTitle: "ईमेल पता सत्यापित करें",
    verifyPageDesc:
      "ईमेल सत्यापन संवेदनशील क्रियाओं और सूचनाओं से पहले स्वामित्व की पुष्टि करता है।",
    verifyFailedLabel: "बैकएंड टोकन के बिना सत्यापन स्वतः पुष्ट नहीं हो सका।",
    backToSignIn: "साइन इन पर लौटें",
  },
  account: {
    dashboardTitle: "ग्राहक खाता",
    dashboardSubtitle:
      "अपनी प्रोफ़ाइल, डिलीवरी पते, सुरक्षा सत्र और प्राथमिकताएँ प्रबंधित करें।",
    guestTitle: "अपने खाते के लिए साइन इन करें",
    guestDescription:
      "अतिथि ब्राउज़िंग और कार्ट निर्माण खुला है। ग्राहक सत्र से साइन इन करें या विकास में सिंथेटिक डेमो ग्राहक सक्रिय करें।",
    signInCta: "साइन इन करें",
    registerCta: "खाता बनाएँ",
    expiredTitle: "आपका सत्र समाप्त हो गया",
    expiredDescription:
      "सुरक्षा के लिए, प्रोफ़ाइल या चेकआउट पहचान देखने से पहले पुनः साइन इन करें।",
    verificationReqTitle: "आगे बढ़ने से पहले सत्यापन आवश्यक है",
    disabledTitle: "खाता पहुँच उपलब्ध नहीं है",
    demoSessionBadge: "सिंथेटिक डेमो सत्र (मेमोरी में)",
    profileSummaryTitle: "प्रोफ़ाइल सारांश",
    verifiedBadge: "सत्यापित",
    unverifiedBadge: "असत्यापित",
    logoutButton: "साइन आउट करें",
    backToAccount: "खाते पर लौटें",
    navItems: {
      overview: "सारांश",
      orders: "मेरे ऑर्डर",
      wishlist: "विशलिस्ट",
      addresses: "सहेजे गए पते",
      khata: "मेरा खाता",
      profile: "व्यक्तिगत जानकारी",
      settings: "प्राथमिकताएँ",
      sessions: "सुरक्षा और सत्र",
      privacy: "गोपनीयता और डेटा",
    },
    cards: {
      ordersDesc: "ऑर्डर इतिहास, ट्रैकिंग और चालान देखें (B3.7)।",
      wishlistDesc: "स्थानीय विशलिस्ट आइटम देखें और प्रबंधित करें (B3.7)।",
      addressesDesc: "डिलीवरी पते, डिफ़ॉल्ट और पिनकोड जांच प्रबंधित करें।",
      khataDesc: "कॉन्फ़िगर किया गया मर्चेंट क्रेडिट खाता विवरण (B3.7)।",
      profileDesc: "नाम, भाषा बदलें और सत्यापन स्थिति देखें।",
      settingsDesc: "थीम, भाषा और संचार सहमति प्राथमिकताएँ।",
      sessionsDesc: "सत्र फ़िक्स्चर, डिवाइस निरस्तीकरण और लॉगिन लिंक देखें।",
      privacyDesc: "DPDP सहमति, डेटा निर्यात और खाता हटाने के अनुरोध।",
      helpTitle: "सहायता और समर्थन",
      helpDesc: "स्टोर सहायता विवरण, FAQ और डिलीवरी नीति।",
    },
    profileTitle: "व्यक्तिगत जानकारी",
    profileSubtitle:
      "गैर-संवेदनशील विवरण संपादित करें। सत्यापित ईमेल और मोबाइल बदलाव के लिए बैकएंड सत्यापन अनिवार्य है।",
    avatarUrlLabel: "वैकल्पिक प्रोफ़ाइल चित्र URL",
    avatarUrlPlaceholder: "https://example.invalid/avatar.png",
    preferredLanguageLabel: "पसंदीदा स्टोरफ्रंट भाषा",
    saveProfileButton: "प्रोफ़ाइल विवरण सहेजें",
    profileSavedNotice: "वर्तमान इन-मेमोरी सत्र के लिए प्रोफ़ाइल विवरण अपडेट किए गए।",
    identityVerificationNote:
      "ईमेल और मोबाइल सत्यापन स्थिति B4 में सर्वर द्वारा नियंत्रित होती है।",
    changeEmailButton: "ईमेल बदलाव अनुरोध",
    changeMobileButton: "मोबाइल नंबर बदलाव अनुरोध",
    identityChangeNotice:
      "सत्यापित ईमेल या मोबाइल बदलने के लिए B4 में पुनः प्रमाणीकरण और OTP सत्यापन आवश्यक होगा।",
    addressesTitle: "सहेजे गए पते",
    addressesSubtitle:
      "चेकआउट के साथ साझा। केवल पता सहेजे होने से सेवायोग्यता की गारंटी नहीं मानी जाती।",
    addAddressButton: "नया पता जोड़ें",
    emptyAddressesTitle: "इस सत्र में कोई पता सहेजा नहीं गया",
    emptyAddressesDesc:
      "पिनकोड सेवायोग्यता जांचने के लिए नया पता जोड़ें या सिंथेटिक डेमो पता भरें।",
    defaultBadge: "डिफ़ॉल्ट",
    setDefaultButton: "डिफ़ॉल्ट सेट करें",
    editAddressButton: "संपादित करें",
    deleteAddressButton: "हटाएँ",
    deleteConfirmTitle: "सहेजा गया पता हटाएँ?",
    deleteConfirmDesc:
      "यह पता हटाने पर चेकआउट चयन से भी हट जाएगा और पुनः सेवायोग्यता जांच करनी होगी।",
    cancelButton: "रद्द करें",
    confirmDeleteButton: "पता हटाएँ",
    addressNotFoundTitle: "पता नहीं मिला",
    addressNotFoundDesc:
      "अनुरोधित पता ID वर्तमान सत्र में मौजूद नहीं है या उपलब्ध नहीं है।",
    serviceableLabel: "सेवायोग्य (डेमो ज़ोन मेल खाया)",
    notServiceableLabel: "डिलीवरी ज़ोन / सत्यापन जांच आवश्यक",
    settingsTitle: "सेटिंग्स और प्राथमिकताएँ",
    settingsSubtitle: "स्टोरफ्रंट भाषा, लाइट/डार्क थीम और संचार प्राथमिकताएँ चुनें।",
    appearanceLabel: "थीम मोड",
    languageLabel: "स्टोरफ्रंट भाषा",
    notificationsHeading: "संचार और सहमति प्राथमिकताएँ",
    marketingEmailLabel: "प्रमोशनल ईमेल और ऑफ़र (वैकल्पिक)",
    marketingWhatsAppLabel: "प्रमोशनल WhatsApp अपडेट (वैकल्पिक)",
    orderAlertsLabel: "लेन-देन ऑर्डर और डिलीवरी अलर्ट",
    priceDropAlertsLabel: "विशलिस्ट उपलब्धता अलर्ट (B4 में सक्रिय)",
    localPreferenceNote:
      "थीम और भाषा इस ब्राउज़र में तुरंत लागू होती हैं। खाता-स्तरीय सिंक B4 में जुड़ेगा।",
    sessionsTitle: "सुरक्षा, सत्र और खाता लिंकिंग",
    sessionsSubtitle:
      "सिंथेटिक डेमो सत्र देखें और Better Auth डिवाइस निरस्तीकरण व लॉगिन लिंकिंग की तैयारी करें।",
    currentSessionBadge: "वर्तमान सत्र",
    syntheticSessionBadge: "सिंथेटिक फ़िक्स्चर",
    revokeSessionButton: "सत्र समाप्त करें",
    revokeOthersButton: "अन्य सत्र साइन आउट करें",
    reauthPromptTitle: "पुनः प्रमाणीकरण आवश्यक (आधार)",
    reauthPromptDesc: "संवेदनशील कार्यों के लिए B4 में ताज़ा प्रमाणीकरण आवश्यक होगा।",
    reauthConfirmButton: "पुनः प्रमाणीकरण चरण की पुष्टि करें (डेमो)",
    accountLinkingTitle: "जुड़ी हुई साइन-इन विधियाँ",
    accountLinkingSubtitle:
      "केवल ईमेल मेल खाने पर खाते स्वतः मर्ज नहीं होते; स्वामित्व सत्यापन और कम से कम एक सक्रिय विधि आवश्यक है।",
    linkedLabel: "जुड़ा हुआ",
    notLinkedLabel: "नहीं जुड़ा",
    unlinkButton: "अनलिंक करें",
    linkMethodButton: "विधि लिंक करें (B4)",
    lastMethodBlockedError: "अंतिम शेष साइन-इन विधि को अनलिंक नहीं किया जा सकता।",
    linkOwnershipNote:
      "लॉगिन विधियों को जोड़ना या हटाना B4 में सर्वर-स्तरीय स्वामित्व जांच के बाद होता है।",
    privacyTitle: "गोपनीयता और डेटा नियंत्रण",
    privacySubtitle:
      "गोपनीयता प्रतिबद्धताएँ पढ़ें, सहमति प्रबंधित करें और डेटा निर्यात या खाता हटाने का अनुरोध करें।",
    privacyPolicyLink: "गोपनीयता नीति पढ़ें",
    exportHeading: "व्यक्तिगत डेटा निर्यात",
    exportDesc: "B4 में बैकएंड जुड़ने पर खाता डेटा का पोर्टेबल सारांश अनुरोध करें।",
    exportButton: "डेटा निर्यात अनुरोध करें",
    exportPendingLabel: "B4 बैकएंड प्रक्रिया लंबित — कोई नकली निर्यात फ़ाइल नहीं बनी।",
    deleteAccountHeading: "खाता हटाने का अनुरोध",
    deleteAccountDesc:
      "कानूनी ऑर्डर और GST रिकॉर्ड नियमों के अधीन स्थायी खाता विलोपन अनुरोध करें।",
    deleteAccountButton: "खाता हटाने का अनुरोध करें",
    deleteAccountConfirmTitle: "खाता हटाने के अनुरोध की पुष्टि करें?",
    deleteAccountConfirmDesc:
      "प्रोडक्शन (B4) में पुनः प्रमाणीकरण आवश्यक होगा और वैधानिक कर/ऑर्डर रिकॉर्ड सुरक्षित रहेंगे। पूर्वावलोकन के लिए DELETE लिखें।",
    deleteConfirmPlaceholder: "पुष्टि के लिए DELETE लिखें",
    deletePendingLabel:
      "पूर्वावलोकन में विलोपन अनुरोध दर्ज (B4 सत्यापन और वैधानिक जांच लंबित)।",
    dpdpDisclaimer:
      "केवल फ्रंटएंड DPDP कार्यप्रवाह आधार — वास्तविक डेटा निर्यात और विलोपन B4 में लागू होंगे।",
    futurePhaseB37Note: "बिना नकली रिकॉर्ड के पूर्ण इंटरफ़ेस चरण B3.7 में जुड़ेगा।",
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
