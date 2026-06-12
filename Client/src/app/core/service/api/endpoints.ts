/**
 * API Endpoints Configuration
 * Centralized endpoint definitions for the POS system
 */

export const API_ENDPOINTS = {
  // Authentication
  AUTH: {
    LOGIN: 'auth/login',
    REGISTER: 'auth/register',
    LOGOUT: 'auth/logout',
    REFRESH_TOKEN: 'auth/refresh-token',
    FORGOT_PASSWORD: 'auth/forgot-password',
    RESET_PASSWORD: 'auth/reset-password',
    VERIFY_EMAIL: 'auth/verify-email',
    PROFILE: 'auth/profile',
    CHANGE_PASSWORD: 'auth/change-password',
  },

  // Products & Inventory
  PRODUCTS: {
    LIST: 'products',
    DETAIL: (id: string) => `products/${id}`,
    CREATE: 'products',
    UPDATE: (id: string) => `products/${id}`,
    DELETE: (id: string) => `products/${id}`,
    EXPIRED: 'products/expired',
    LOW_STOCK: 'products/low-stock',
    IMPORT: 'products/import',
    EXPORT: 'products/export',
  },

  CATEGORIES: {
    LIST: 'categories',
    DETAIL: (id: string) => `categories/${id}`,
    CREATE: 'categories',
    UPDATE: (id: string) => `categories/${id}`,
    DELETE: (id: string) => `categories/${id}`,
    TREE: 'categories/tree',
  },

  SUBCATEGORIES: {
    LIST: 'subcategories',
    DETAIL: (id: string) => `subcategories/${id}`,
    BY_CATEGORY: (categoryId: string) => `categories/${categoryId}/subcategories`,
  },

  BRANDS: {
    LIST: 'brands',
    DETAIL: (id: string) => `brands/${id}`,
    CREATE: 'brands',
    UPDATE: (id: string) => `brands/${id}`,
    DELETE: (id: string) => `brands/${id}`,
  },

  UNITS: {
    LIST: 'units',
    DETAIL: (id: string) => `units/${id}`,
  },

  // Stock Management
  STOCK: {
    LIST: 'stock',
    TRANSFER: 'stock/transfer',
    ADJUSTMENT: 'stock/adjustment',
    HISTORY: 'stock/history',
    MANAGE: 'stock/manage',
    SOLD: 'stock/sold',
  },

  WAREHOUSE: {
    LIST: 'warehouses',
    DETAIL: (id: string) => `warehouses/${id}`,
    CREATE: 'warehouses',
    UPDATE: (id: string) => `warehouses/${id}`,
    DELETE: (id: string) => `warehouses/${id}`,
  },

  WARRANTY: {
    LIST: 'warranties',
    DETAIL: (id: string) => `warranties/${id}`,
    CREATE: 'warranties',
    UPDATE: (id: string) => `warranties/${id}`,
    DELETE: (id: string) => `warranties/${id}`,
  },

  STOCK_TRANSFER: {
    LIST: 'stock-transfers', 
    DETAIL: (id: string) => `stock-transfers/${id}`,
    CREATE: 'stock-transfers',
    UPDATE: (id: string) => `stock-transfers/${id}`,
    DELETE: (id: string) => `stock-transfers/${id}`,
  },

  // Sales
  SALES: {
    LIST: 'sales',
    DETAIL: (id: string) => `sales/${id}`,
    CREATE: 'sales',
    RETURNS: 'sales/returns',
    INVOICES: 'sales/invoices',
    INVOICE_DETAIL: (id: string) => `sales/invoices/${id}`,
    POS: 'sales/pos',
  },

  QUOTATIONS: {
    LIST: 'quotations',
    DETAIL: (id: string) => `quotations/${id}`,
    CREATE: 'quotations',
    CONVERT_TO_SALE: (id: string) => `quotations/${id}/convert`,
  },

  // Purchases
  PURCHASES: {
    LIST: 'purchases',
    DETAIL: (id: string) => `purchases/${id}`,
    CREATE: 'purchases',
    RETURNS: 'purchases/returns',
    ORDERS: 'purchases/orders',
  },

  // People
  CUSTOMERS: {
    LIST: 'customers',
    DETAIL: (id: string) => `customers/${id}`,
    CREATE: 'customers',
    UPDATE: (id: string) => `customers/${id}`,
    DELETE: (id: string) => `customers/${id}`,
    DUE_REPORT: 'customers/due-report',
  },

  SUPPLIERS: {
    LIST: 'suppliers',
    DETAIL: (id: string) => `suppliers/${id}`,
    CREATE: 'suppliers',
    UPDATE: (id: string) => `suppliers/${id}`,
    DELETE: (id: string) => `suppliers/${id}`,
    DUE_REPORT: 'suppliers/due-report',
  },

  BILLERS: {
    LIST: 'billers',
    DETAIL: (id: string) => `billers/${id}`,
  },

  // Users & Roles
  USERS: {
    LIST: 'users',
    DETAIL: (id: string) => `users/${id}`,
    CREATE: 'users',
    UPDATE: (id: string) => `users/${id}`,
    DELETE: (id: string) => `users/${id}`,
  },

  // Alias for singular form (used by NgRx effects)
  USER: {
    LIST: 'users',
    DETAIL: (id: string) => `users/${id}`,
    CREATE: 'users',
    UPDATE: (id: string) => `users/${id}`,
    DELETE: (id: string) => `users/${id}`,
  },

  ROLES: {
    LIST: 'roles',
    DETAIL: (id: string) => `roles/${id}`,
    PERMISSIONS: 'roles/permissions',
  },

  // Alias for singular form (used by NgRx effects)
  ROLE: {
    LIST: 'roles',
    DETAIL: (id: string) => `roles/${id}`,
  },

  // Permissions
  PERMISSION: {
    LIST: 'permissions',
  },

  // Role Permissions (CRUD for roles with permission management)
  ROLE_PERMISSION: {
    LIST: 'role-permissions',
    DETAIL: (id: string) => `role-permissions/${id}`,
    CREATE: 'role-permissions',
    UPDATE: (id: string) => `role-permissions/${id}`,
    UPDATE_PERMISSIONS: (id: string) => `role-permissions/${id}/permissions`,
    DELETE: (id: string) => `role-permissions/${id}`,
  },

  // HRM
  EMPLOYEES: {
    LIST: 'employees',
    DETAIL: (id: string) => `employees/${id}`,
    CREATE: 'employees',
    UPDATE: (id: string) => `employees/${id}`,
    DELETE: (id: string) => `employees/${id}`,
  },

  DEPARTMENTS: {
    LIST: 'departments',
    DETAIL: (id: string) => `departments/${id}`,
  },

  DESIGNATIONS: {
    LIST: 'designations',
    DETAIL: (id: string) => `designations/${id}`,
  },

  ATTENDANCE: {
    LIST: 'attendance',
    MARK: 'attendance/mark',
    REPORT: 'attendance/report',
  },

  LEAVES: {
    LIST: 'leaves',
    TYPES: 'leaves/types',
    APPLY: 'leaves/apply',
    APPROVE: (id: string) => `leaves/${id}/approve`,
    REJECT: (id: string) => `leaves/${id}/reject`,
  },

  HOLIDAYS: {
    LIST: 'holidays',
    DETAIL: (id: string) => `holidays/${id}`,
  },

  SHIFTS: {
    LIST: 'shifts',
    DETAIL: (id: string) => `shifts/${id}`,
  },

  PAYROLL: {
    LIST: 'payroll',
    GENERATE: 'payroll/generate',
    PAYSLIP: (id: string) => `payroll/${id}/payslip`,
  },

  // Finance
  ACCOUNTS: {
    LIST: 'accounts',
    DETAIL: (id: string) => `accounts/${id}`,
    STATEMENT: (id: string) => `accounts/${id}/statement`,
  },

  INCOME: {
    LIST: 'income',
    DETAIL: (id: string) => `income/${id}`,
  },

  EXPENSES: {
    LIST: 'expenses',
    DETAIL: (id: string) => `expenses/${id}`,
    CATEGORIES: 'expenses/categories',
  },

  MONEY_TRANSFER: {
    LIST: 'money-transfers',
    CREATE: 'money-transfers',
  },

  FINANCE_REPORTS: {
    BALANCE_SHEET: 'reports/balance-sheet',
    CASH_FLOW: 'reports/cash-flow',
    TRIAL_BALANCE: 'reports/trial-balance',
    PROFIT_LOSS: 'reports/profit-loss',
  },

  // Reports
  REPORTS: {
    SALES: 'reports/sales',
    PURCHASES: 'reports/purchases',
    INVENTORY: 'reports/inventory',
    CUSTOMERS: 'reports/customers',
    SUPPLIERS: 'reports/suppliers',
    EXPENSES: 'reports/expenses',
    INCOME: 'reports/income',
    TAX: 'reports/tax',
    PAYMENT: 'reports/payment',
    ANNUAL: 'reports/annual',
  },

  // Settings
  SETTINGS: {
    GENERAL: 'settings/general',
    COMPANY: 'settings/company',
    CURRENCY: 'settings/currency',
    TAX_RATES: 'settings/tax-rates',
    PAYMENT_METHODS: 'settings/payment-methods',
    BANK: 'settings/bank',
    INVOICE: 'settings/invoice',
    PRINTER: 'settings/printer',
    EMAIL: 'settings/email',
    SMS: 'settings/sms',
  },

  // Stores & Locations
  STORES: {
    LIST: 'stores',
    DETAIL: (id: string) => `stores/${id}`,
  },

  LOCATIONS: {
    COUNTRIES: 'locations/countries',
    STATES: 'locations/states',
    CITIES: 'locations/cities',
  },

  // Promotions
  COUPONS: {
    LIST: 'coupons',
    DETAIL: (id: string) => `coupons/${id}`,
    VALIDATE: 'coupons/validate',
  },

  DISCOUNTS: {
    LIST: 'discounts',
    PLANS: 'discounts/plans',
  },

  GIFT_CARDS: {
    LIST: 'gift-cards',
    DETAIL: (id: string) => `gift-cards/${id}`,
    VALIDATE: 'gift-cards/validate',
  },

  // Barcode & QR
  BARCODE: {
    GENERATE: 'barcode/generate',
    SCAN: 'barcode/scan',
    LIST: 'barcode/list',
  },

  QR_CODE: {
    GENERATE: 'qr-code/generate',
    LIST: 'qr-code/list',
  },

  // Content/CMS
  BLOGS: {
    LIST: 'blogs',
    DETAIL: (id: string) => `blogs/${id}`,
    CATEGORIES: 'blogs/categories',
    TAGS: 'blogs/tags',
    COMMENTS: (blogId: string) => `blogs/${blogId}/comments`,
  },

  PAGES: {
    LIST: 'pages',
    DETAIL: (id: string) => `pages/${id}`,
  },

  FAQ: {
    LIST: 'faq',
    DETAIL: (id: string) => `faq/${id}`,
  },

  TESTIMONIALS: {
    LIST: 'testimonials',
    DETAIL: (id: string) => `testimonials/${id}`,
  },

  // Super Admin
  SUPER_ADMIN: {
    COMPANIES: 'admin/companies',
    SUBSCRIPTIONS: 'admin/subscriptions',
    PACKAGES: 'admin/packages',
    DOMAINS: 'admin/domains',
    DASHBOARD: 'admin/dashboard',
  },
} as const;
