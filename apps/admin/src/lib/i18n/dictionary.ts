import type {
  AdminDateRange,
  AdminLocale,
  AdminNavItemId,
  AdminNavSectionId,
  DashboardWidgetId,
  StoreOperatingStatus,
} from "../admin/types";

export interface AdminDictionary {
  brandSubtitle: string;
  demoNotice: string;
  unconfiguredTitle: string;
  unconfiguredDesc: string;
  posExclusionNote: string;
  openMobileMenu: string;
  searchPlaceholder: string;
  searchEmpty: string;
  storefrontPreview: string;
  notificationsTitle: string;
  notificationsUnreadOnly: string;
  notificationsMarkAllRead: string;
  notificationsEmpty: string;
  soundAlertsLabel: string;
  soundBrowserNote: string;
  profileRolePrefix: string;
  signOutLabel: string;
  signInFoundationLabel: string;
  permissionNotice: string;
  roleSwitcherLabel: string;
  statusHeading: string;
  statusConfirmTitle: string;
  statusConfirmDesc: string;
  statusConfirmButton: string;
  cancelButton: string;
  operatingStatuses: Record<StoreOperatingStatus, string>;
  dateRanges: Record<AdminDateRange, string>;
  customizeWidgetsButton: string;
  widgetVisibilityTitle: string;
  moveUp: string;
  moveDown: string;
  simulateErrorLabel: string;
  retryLabel: string;
  emptyDashboardTitle: string;
  emptyDashboardDesc: string;
  sections: Record<AdminNavSectionId, string>;
  nav: Record<AdminNavItemId, string>;
  widgets: Record<DashboardWidgetId, string>;
  salesTrendNote: string;
  viewAllLabel: string;
  quickActions: {
    reviewOrders: string;
    manageProducts: string;
    checkInventory: string;
    viewReports: string;
  };
  authPage: {
    title: string;
    subtitle: string;
    emailLabel: string;
    passwordLabel: string;
    mfaNote: string;
    submitButton: string;
    demoBypassDisabledNote: string;
    activateDemoAdminButton: string;
    returnToDashboard: string;
  };
  placeholderNotice: string;
}

const EN_ADMIN: AdminDictionary = {
  brandSubtitle: "Admin Panel",
  demoNotice:
    "Synthetic Demonstration Metrics Only: Sample figures are shown in development and do not reflect live merchant revenue or actual database records.",
  unconfiguredTitle: "Admin Panel Ready for Merchant Configuration",
  unconfiguredDesc:
    "No active database or Better Auth admin session is connected in this environment yet.",
  posExclusionNote:
    "OKmart Now administers online grocery commerce only (no counter POS or walk-in billing).",
  openMobileMenu: "Open navigation menu",
  searchPlaceholder: "Jump to admin module (e.g. Orders, Khata, Inventory)...",
  searchEmpty: "No matching modules visible for your current role.",
  storefrontPreview: "Preview Storefront",
  notificationsTitle: "Notification Center",
  notificationsUnreadOnly: "Unread only",
  notificationsMarkAllRead: "Mark all read",
  notificationsEmpty: "No alerts matching this filter.",
  soundAlertsLabel: "Sound alerts",
  soundBrowserNote:
    "Browser audio chimes trigger only after user interaction once B4 live alerts connect.",
  profileRolePrefix: "Role (Preview)",
  signOutLabel: "Sign Out",
  signInFoundationLabel: "Admin Sign-In",
  permissionNotice:
    "Client-side role switcher controls UI visibility only — production RBAC & MFA enforce strictly server-side in B4.",
  roleSwitcherLabel: "Role View",
  statusHeading: "Store Operating Status",
  statusConfirmTitle: "Confirm store operating status change?",
  statusConfirmDesc:
    "Changing status affects customer delivery & checkout availability once backend synchronization connects in B4.",
  statusConfirmButton: "Confirm status",
  cancelButton: "Cancel",
  operatingStatuses: {
    open: "Open",
    busy: "Busy",
    closed: "Closed",
    maintenance: "Maintenance",
  },
  dateRanges: {
    today: "Today",
    "7d": "Last 7 Days",
    "30d": "Last 30 Days",
  },
  customizeWidgetsButton: "Customize widgets",
  widgetVisibilityTitle: "Dashboard Widgets & Order",
  moveUp: "Move up",
  moveDown: "Move down",
  simulateErrorLabel: "Preview error state",
  retryLabel: "Reload view",
  emptyDashboardTitle: "No widgets visible",
  emptyDashboardDesc:
    "Enable at least one widget from Customize widgets or check role permissions.",
  sections: {
    operations: "Operations",
    catalog: "Catalog & Stock",
    finance: "Finance & Supply",
    store: "Storefront & Growth",
    system: "System & Access",
  },
  nav: {
    dashboard: "Dashboard",
    orders: "Orders",
    products: "Products",
    categories: "Categories",
    brands: "Brands",
    inventory: "Inventory",
    customers: "Customers",
    payments: "Payments",
    khata: "Khata",
    delivery: "Delivery Zones & Slots",
    coupons: "Coupons & Offers",
    homepage: "Homepage & Banners",
    suppliers: "Suppliers & Purchases",
    expenses: "Expenses",
    reports: "Reports",
    branding: "Theme & Branding",
    settings: "Store Settings",
    modules: "Feature Modules",
    staff: "Staff & Permissions",
    security: "Security & Audit Logs",
    integrations: "Integrations",
  },
  widgets: {
    today_revenue: "Revenue (Demo)",
    total_orders: "Total Orders (Demo)",
    pending_orders: "Pending Orders",
    completed_orders: "Completed Orders",
    aov: "Average Order Value",
    new_customers: "New Customers",
    low_stock: "Low-Stock Products",
    out_of_stock: "Out-of-Stock Products",
    expiring_inventory: "Expiring Inventory",
    pending_payments: "Pending Payment Verification",
    khata_outstanding: "Outstanding Khata Balance",
    sales_trend: "Sales Trend (Synthetic)",
    recent_orders: "Recent Orders",
    top_products: "Top-Selling Products",
    inventory_alerts: "Inventory Alerts",
    quick_actions: "Quick Actions",
  },
  salesTrendNote: "Lightweight SVG chart built from synthetic demo figures.",
  viewAllLabel: "Open module",
  quickActions: {
    reviewOrders: "Review Pending Orders",
    manageProducts: "Manage Products",
    checkInventory: "Check Stock Alerts",
    viewReports: "Open Reports",
  },
  authPage: {
    title: "Admin Sign-In (Foundation)",
    subtitle:
      "Separate Admin & Staff session boundary from Storefront customer logins.",
    emailLabel: "Work Email",
    passwordLabel: "Password",
    mfaNote:
      "Mandatory Admin MFA, session reauthentication, and Better Auth role checks connect in Phase B4.",
    submitButton: "Sign In (Requires B4 Backend)",
    demoBypassDisabledNote:
      "Demo authentication bypass is disabled in production builds without authorized demo mode.",
    activateDemoAdminButton: "Preview Admin Dashboard (Dev Fixture)",
    returnToDashboard: "Return to Dashboard",
  },
  placeholderNotice:
    "Interactive workflows for this module are scheduled for Phase B3.9–B3.10. Navigation, module flags, and permission boundaries are already wired.",
};

const HI_ADMIN: AdminDictionary = {
  brandSubtitle: "एडमिन पैनल",
  demoNotice:
    "केवल सिंथेटिक प्रदर्शन आंकड़े: विकास मोड में नमूना डेटा दिखाया गया है, वास्तविक मर्चेंट बिक्री या डेटाबेस रिकॉर्ड नहीं।",
  unconfiguredTitle: "मर्चेंट कॉन्फ़िगरेशन के लिए एडमिन पैनल तैयार",
  unconfiguredDesc:
    "इस वातावरण में अभी कोई सक्रिय डेटाबेस या Better Auth एडमिन सत्र जुड़ा नहीं है।",
  posExclusionNote:
    "OKmart Now केवल ऑनलाइन किराना कॉमर्स प्रबंधित करता है (कोई काउंटर POS या कैश रजिस्टर नहीं)।",
  openMobileMenu: "नेविगेशन मेनू खोलें",
  searchPlaceholder: "एडमिन मॉड्यूल खोजें (जैसे ऑर्डर, खाता, इन्वेंटरी)...",
  searchEmpty: "वर्तमान भूमिका के लिए कोई मेल खाने वाला मॉड्यूल नहीं।",
  storefrontPreview: "स्टोरफ्रंट पूर्वावलोकन",
  notificationsTitle: "सूचना केंद्र",
  notificationsUnreadOnly: "केवल अपठित",
  notificationsMarkAllRead: "सभी पठित चिह्नित करें",
  notificationsEmpty: "इस फ़िल्टर के लिए कोई सूचना नहीं।",
  soundAlertsLabel: "ध्वनि अलर्ट",
  soundBrowserNote:
    "B4 लाइव अलर्ट जुड़ने के बाद ब्राउज़र ध्वनि केवल उपयोगकर्ता इंटरैक्शन के बाद बजेगी।",
  profileRolePrefix: "भूमिका (पूर्वावलोकन)",
  signOutLabel: "साइन आउट",
  signInFoundationLabel: "एडमिन साइन-इन",
  permissionNotice:
    "क्लाइंट-साइड भूमिका स्विचर केवल UI दृश्यता के लिए है — वास्तविक RBAC और MFA चरण B4 में सर्वर-साइड लागू होंगे।",
  roleSwitcherLabel: "भूमिका दृश्य",
  statusHeading: "स्टोर संचालन स्थिति",
  statusConfirmTitle: "स्टोर संचालन स्थिति बदलने की पुष्टि करें?",
  statusConfirmDesc:
    "चरण B4 में बैकएंड सिंक जुड़ने पर यह स्थिति ग्राहक डिलीवरी और चेकआउट को प्रभावित करेगी।",
  statusConfirmButton: "स्थिति की पुष्टि करें",
  cancelButton: "रद्द करें",
  operatingStatuses: {
    open: "खुला (Open)",
    busy: "व्यस्त (Busy)",
    closed: "बंद (Closed)",
    maintenance: "रखरखाव (Maintenance)",
  },
  dateRanges: {
    today: "आज",
    "7d": "पिछले 7 दिन",
    "30d": "पिछले 30 दिन",
  },
  customizeWidgetsButton: "विजेट अनुकूलित करें",
  widgetVisibilityTitle: "डैशबोर्ड विजेट और क्रम",
  moveUp: "ऊपर ले जाएँ",
  moveDown: "नीचे ले जाएँ",
  simulateErrorLabel: "त्रुटि स्थिति देखें",
  retryLabel: "पुनः लोड करें",
  emptyDashboardTitle: "कोई विजेट दृश्यमान नहीं",
  emptyDashboardDesc:
    "विजेट अनुकूलित करें से कम से कम एक विजेट सक्रिय करें या अनुमतियाँ जांचें।",
  sections: {
    operations: "संचालन",
    catalog: "कैटलॉग और स्टॉक",
    finance: "वित्त और आपूर्ति",
    store: "स्टोरफ्रंट और ग्रोथ",
    system: "सिस्टम और एक्सेस",
  },
  nav: {
    dashboard: "डैशबोर्ड",
    orders: "ऑर्डर",
    products: "उत्पाद",
    categories: "श्रेणियाँ",
    brands: "ब्रांड",
    inventory: "इन्वेंटरी",
    customers: "ग्राहक",
    payments: "भुगतान",
    khata: "खाता (Khata)",
    delivery: "डिलीवरी ज़ोन और स्लॉट",
    coupons: "कूपन और ऑफ़र",
    homepage: "होमपेज और बैनर",
    suppliers: "आपूर्तिकर्ता और खरीद",
    expenses: "व्यय",
    reports: "रिपोर्ट्स",
    branding: "थीम और ब्रांडिंग",
    settings: "स्टोर सेटिंग्स",
    modules: "फ़ीचर मॉड्यूल",
    staff: "स्टाफ और अनुमतियाँ",
    security: "सुरक्षा और ऑडिट लॉग",
    integrations: "इंटीग्रेशन",
  },
  widgets: {
    today_revenue: "राजस्व (डेमो)",
    total_orders: "कुल ऑर्डर (डेमो)",
    pending_orders: "लंबित ऑर्डर",
    completed_orders: "पूर्ण ऑर्डर",
    aov: "औसत ऑर्डर मूल्य",
    new_customers: "नए ग्राहक",
    low_stock: "कम स्टॉक उत्पाद",
    out_of_stock: "स्टॉक समाप्त उत्पाद",
    expiring_inventory: "एक्सपायरी के करीब स्टॉक",
    pending_payments: "लंबित भुगतान सत्यापन",
    khata_outstanding: "बकाया खाता राशि",
    sales_trend: "बिक्री रुझान (सिंथेटिक)",
    recent_orders: "हालिया ऑर्डर",
    top_products: "शीर्ष बिकने वाले उत्पाद",
    inventory_alerts: "इन्वेंटरी अलर्ट",
    quick_actions: "त्वरित कार्य",
  },
  salesTrendNote: "सिंथेटिक डेमो आंकड़ों से निर्मित हल्का SVG चार्ट।",
  viewAllLabel: "मॉड्यूल खोलें",
  quickActions: {
    reviewOrders: "लंबित ऑर्डर देखें",
    manageProducts: "उत्पाद प्रबंधित करें",
    checkInventory: "स्टॉक अलर्ट जांचें",
    viewReports: "रिपोर्ट्स खोलें",
  },
  authPage: {
    title: "एडमिन साइन-इन (आधार)",
    subtitle: "स्टोरफ्रंट ग्राहक लॉगिन से पृथक एडमिन और स्टाफ सत्र सीमा।",
    emailLabel: "कार्य ईमेल",
    passwordLabel: "पासवर्ड",
    mfaNote:
      "अनिवार्य एडमिन MFA, पुनः प्रमाणीकरण और Better Auth भूमिका जांच चरण B4 में जुड़ेंगी।",
    submitButton: "साइन इन करें (B4 बैकएंड आवश्यक)",
    demoBypassDisabledNote:
      "प्राधिकृत डेमो मोड के बिना प्रोडक्शन बिल्ड में डेमो प्रमाणीकरण बंद है।",
    activateDemoAdminButton: "एडमिन डैशबोर्ड पूर्वावलोकन (डेमो)",
    returnToDashboard: "डैशबोर्ड पर लौटें",
  },
  placeholderNotice:
    "इस मॉड्यूल के पूर्ण कार्यप्रवाह चरण B3.9–B3.10 में बनेंगे। नेविगेशन, मॉड्यूल ध्वज और अनुमति सीमाएँ सक्रिय हैं।",
};

export function getAdminDictionary(locale: AdminLocale): AdminDictionary {
  return locale === "hi" ? HI_ADMIN : EN_ADMIN;
}
