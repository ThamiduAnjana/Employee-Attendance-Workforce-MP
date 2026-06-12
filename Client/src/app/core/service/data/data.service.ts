import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { apiResultFormat } from '../../models/models';
import { environment } from '../../../../environments/environment';
import { API_ENDPOINTS } from '../api/endpoints';

@Injectable({
  providedIn: 'root',
})
export class DataService {
  private apiBaseUrl = environment.apiBaseUrl;
  private useMockData = environment.useMockData;

  constructor(private http: HttpClient) {}

  /**
   * Helper method to get data from either API or mock JSON
   */
  private getData<T>(apiEndpoint: string, mockJsonPath: string): Observable<T> {
    if (this.useMockData) {
      return this.http.get<T>(`assets/JSON/${mockJsonPath}`).pipe(
        map((res: T) => res)
      );
    }
    return this.http.get<T>(`${this.apiBaseUrl}/${apiEndpoint}`).pipe(
      map((res: T) => res)
    );
  }

  // ==================== LOCATIONS ====================
  public getCountryList(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.LOCATIONS.COUNTRIES, 'countrys.json');
  }

  public getCountry(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.LOCATIONS.COUNTRIES, 'coutries.json');
  }

  public getCountries(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.LOCATIONS.COUNTRIES, 'countries.json');
  }

  public getState(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.LOCATIONS.STATES, 'state.json');
  }

  public getStateList(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.LOCATIONS.STATES, 'stateList.json');
  }

  public getStates(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.LOCATIONS.STATES, 'states.json');
  }

  public getCities(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.LOCATIONS.CITIES, 'cities.json');
  }

  // ==================== EXPENSES ====================
  public getExpenseCategory(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.EXPENSES.CATEGORIES, 'expense-category.json');
  }

  public getExpenseList(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.EXPENSES.LIST, 'expense-list.json');
  }

  public getexpenseReport(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.REPORTS.EXPENSES, 'expense-report.json');
  }

  // ==================== CUSTOMERS ====================
  public getCustomerList(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.CUSTOMERS.LIST, 'customerList.json');
  }

  public getCustomer(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.CUSTOMERS.LIST, 'customers.json');
  }

  public getCustomerReport(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.REPORTS.CUSTOMERS, 'customer-report.json');
  }

  public getCustomerDueReport(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.CUSTOMERS.DUE_REPORT, 'customer-due-report.json');
  }

  // ==================== QUOTATIONS ====================
  public getQuotationList(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.QUOTATIONS.LIST, 'quotation-list.json');
  }

  // ==================== TRANSFERS ====================
  public getTransferList(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.MONEY_TRANSFER.LIST, 'transferList.json');
  }

  // ==================== USERS ====================
  public getUserList(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.USERS.LIST, 'userList.json');
  }

  public getUsers(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.USERS.LIST, 'users.json');
  }

  public getPeopleUserList(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.USERS.LIST, 'peopleUserList.json');
  }

  // ==================== PRODUCTS ====================
  public getProductList(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.PRODUCTS.LIST, 'product-list.json');
  }

  public getExpiredproduct(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.PRODUCTS.EXPIRED, 'expired-products.json');
  }

  public getExpiredProduct(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.PRODUCTS.EXPIRED, 'expired-product.json');
  }

  // ==================== CATEGORIES ====================
  public getCategoryList(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.CATEGORIES.LIST, 'category-list.json');
  }

  public getSubcategoryList(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.SUBCATEGORIES.LIST, 'subcategoryList.json');
  }

  public getSubCategories(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.SUBCATEGORIES.LIST, 'sub-categories.json');
  }

  // ==================== BRANDS ====================
  public getBrandList(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.BRANDS.LIST, 'brand-list.json');
  }

  // ==================== PURCHASES ====================
  public getPurchaseList(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.PURCHASES.LIST, 'purchase-list.json');
  }

  public getPurchaseReturnList(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.PURCHASES.RETURNS, 'purchaseReturnList.json');
  }

  public getPurchaseReturns(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.PURCHASES.RETURNS, 'purchase-returns.json');
  }

  public getPurchaseOrderReport(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.REPORTS.PURCHASES, 'purchase-order-report.json');
  }

  public getPurchaseReport(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.REPORTS.PURCHASES, 'purchase-report.json');
  }

  public getPosPurchase(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.PURCHASES.LIST, 'pos-purchase.json');
  }

  // ==================== SALES ====================
  public getSalesReturnList(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.SALES.RETURNS, 'salesreturnLists.json');
  }

  public getSalesList(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.SALES.LIST, 'sales-list.json');
  }

  public getSalesListModal(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.SALES.LIST, 'salesListModal.json');
  }

  public getSalesReport(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.REPORTS.SALES, 'sales-report.json');
  }

  public getSalesReturn(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.SALES.RETURNS, 'sales-return.json');
  }

  public getSalesInvoice(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.SALES.INVOICES, 'sales-invoice.json');
  }

  // ==================== SUPPLIERS ====================
  public getSupplierList(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.SUPPLIERS.LIST, 'supplierList.json');
  }

  public getSupplier(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.SUPPLIERS.LIST, 'suppliers.json');
  }

  public getSupplierReport(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.REPORTS.SUPPLIERS, 'supplier-report.json');
  }

  public getSupplierReport1(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.REPORTS.SUPPLIERS, 'supplierReport1.json');
  }

  public getSupplierReport2(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.REPORTS.SUPPLIERS, 'supplierReport2.json');
  }

  public getSupplierReport3(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.REPORTS.SUPPLIERS, 'supplierReport3.json');
  }

  public getSupplierpaymentReport(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.REPORTS.PAYMENT, 'payment-report.json');
  }

  public getSupplierReturnReport(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.REPORTS.SUPPLIERS, 'return-report.json');
  }

  public getSupplierDueReport(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.SUPPLIERS.DUE_REPORT, 'supplier-due-report.json');
  }

  // ==================== SETTINGS ====================
  public getPaymentSettings(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.SETTINGS.PAYMENT_METHODS, 'paymentSettings.json');
  }

  public getCurrencySettings(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.SETTINGS.CURRENCY, 'currency-setting.json');
  }

  public getTaxRates(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.SETTINGS.TAX_RATES, 'taxRates.json');
  }

  public getTaxRate(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.SETTINGS.TAX_RATES, 'tax-rates.json');
  }

  public getLanguageSetting(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>('settings/language', 'language-setting.json');
  }

  public getPrinterSetting(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.SETTINGS.PRINTER, 'printer-setting.json');
  }

  public getBankSettingsList(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.SETTINGS.BANK, 'bank-settings-list.json');
  }

  // ==================== PERMISSIONS & ROLES ====================
  public getGroupPermission(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.ROLES.PERMISSIONS, 'groupPermission.json');
  }

  public getRolesPermissions(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.ROLES.LIST, 'roles-permissions.json');
  }

  public getEditPermission(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.ROLES.PERMISSIONS, 'editpermisssion.json');
  }

  public getPermission(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.ROLES.PERMISSIONS, 'permission.json');
  }

  // ==================== ORDERS ====================
  public getOrders(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.SALES.LIST, 'orders.json');
  }

  public getReviews(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>('reviews', 'reviews.json');
  }

  // ==================== POS ====================
  public getPos1(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.SALES.POS, 'pos1.json');
  }

  public getPos2(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.SALES.POS, 'pos2.json');
  }

  public getPos3(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.SALES.POS, 'pos3.json');
  }

  // ==================== CALENDAR & EVENTS ====================
  public getEvents() {
    return this.getData<unknown>('events', 'scheduleevents.json');
  }

  // ==================== DATA TABLES ====================
  public getDataTable() {
    return this.getData<apiResultFormat>('datatables', 'datatables.json');
  }

  // ==================== ACCOUNT MANAGEMENT ====================
  public getDeleteAccount(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>('account/delete-requests', 'delete-account.json');
  }

  // ==================== PROMOTIONS ====================
  public getCoupons(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.COUPONS.LIST, 'coupons.json');
  }

  public getDiscountPlan(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.DISCOUNTS.PLANS, 'discount-plan.json');
  }

  public getDiscount(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.DISCOUNTS.LIST, 'discount.json');
  }

  public getGiftCard(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.GIFT_CARDS.LIST, 'gift-card.json');
  }

  // ==================== HRM ====================
  public getDesignation(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.DESIGNATIONS.LIST, 'designation.json');
  }

  public getDepartment(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.DEPARTMENTS.LIST, 'department-list.json');
  }

  public getAttendanceAdmin(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.ATTENDANCE.LIST, 'attendance-admin.json');
  }

  public getAttendanceEmployee(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.ATTENDANCE.LIST, 'attendance-employee.json');
  }

  public getEmployeeList(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.EMPLOYEES.LIST, 'employee-list.json');
  }

  public getHolidays(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.HOLIDAYS.LIST, 'holidays.json');
  }

  public getLeavesAdmin(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.LEAVES.LIST, 'leaves-admin.json');
  }

  public getLeavesType(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.LEAVES.TYPES, 'leaves-type.json');
  }

  public getLeavesEmployee(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.LEAVES.LIST, 'leaves-employee.json');
  }

  public getShift(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.SHIFTS.LIST, 'shift.json');
  }

  public getPayrollList(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.PAYROLL.LIST, 'payroll-list.json');
  }

  // ==================== INVENTORY ====================
  public getBarcode(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.BARCODE.LIST, 'barcode.json');
  }

  public getQrCode(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.QR_CODE.LIST, 'qrcode.json');
  }

  public getCustomfield(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>('custom-fields', 'custom-field.json');
  }

  public getUnit(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.UNITS.LIST, 'units.json');
  }

  public getVarriantAttributes(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>('variant-attributes', 'varriant-attributes.json');
  }

  public getWarranty(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>('warranty', 'warranty.json');
  }

  // ==================== STOCK ====================
  public getLowStocks(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.PRODUCTS.LOW_STOCK, 'low-stocks.json');
  }

  public getLowStocks2(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.PRODUCTS.LOW_STOCK, 'low-stocks.json');
  }

  public getManageStocks(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.STOCK.MANAGE, 'manage-stocks.json');
  }

  public getStocks(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.STOCK.TRANSFER, 'stock-transfer.json');
  }

  public getStockadjustment(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.STOCK.ADJUSTMENT, 'stock-adjustment.json');
  }

  public getStockHistory(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.STOCK.HISTORY, 'stock-history.json');
  }

  public getSoldStock(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.STOCK.SOLD, 'sold-stock.json');
  }

  // ==================== STORES & WAREHOUSES ====================
  public getStoreList(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.STORES.LIST, 'store-list.json');
  }

  public getWareHouse(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.WAREHOUSE.LIST, 'warehouse.json');
  }

  // ==================== REPORTS ====================
  public getInventoryReport(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.REPORTS.INVENTORY, 'inventory-report.json');
  }

  public getInvoiceReport(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.REPORTS.SALES, 'invoice-report.json');
  }

  public getIncomeReport(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.REPORTS.INCOME, 'income-report.json');
  }

  public getTaxReport1(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.REPORTS.TAX, 'tax-reports1.json');
  }

  public getTaxReport2(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.REPORTS.TAX, 'tax-reports2.json');
  }

  // ==================== FINANCE ====================
  public getIncome(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.INCOME.LIST, 'income.json');
  }

  public getAccountList(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.ACCOUNTS.LIST, 'account-list.json');
  }

  public getAccountStatement(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>('accounts/statement', 'account-statement.json');
  }

  public getBalanceSheet(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.FINANCE_REPORTS.BALANCE_SHEET, 'balance-sheet.json');
  }

  public getCashFlow(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.FINANCE_REPORTS.CASH_FLOW, 'cash-flow.json');
  }

  public getMoneyTransfer(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.MONEY_TRANSFER.LIST, 'money-transfer.json');
  }

  public getBillers(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.BILLERS.LIST, 'billers.json');
  }

  // ==================== FILES ====================
  public getFile(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>('files', 'files.json');
  }

  public getFileShared(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>('files/shared', 'file-shared.json');
  }

  // ==================== COMMUNICATION ====================
  public getCallHistory(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>('calls/history', 'call-history.json');
  }

  public getContacts(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>('contacts', 'contacts.json');
  }

  // ==================== CMS / CONTENT ====================
  public getPages(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.PAGES.LIST, 'pages.json');
  }

  public getBlogTag(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.BLOGS.TAGS, 'blog-tag.json');
  }

  public getBlogCategories(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.BLOGS.CATEGORIES, 'blog-categories.json');
  }

  public getBlogComments(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>('blogs/comments', 'blog-comments.json');
  }

  public getTestimonial(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.TESTIMONIALS.LIST, 'testimonial.json');
  }

  public getFaq(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.FAQ.LIST, 'faq.json');
  }

  // ==================== SUPER ADMIN ====================
  public getSubscription(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.SUPER_ADMIN.SUBSCRIPTIONS, 'subscription.json');
  }

  public getPackage(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.SUPER_ADMIN.PACKAGES, 'package-list.json');
  }

  public getCompanies(): Observable<apiResultFormat> {
    return this.getData<apiResultFormat>(API_ENDPOINTS.SUPER_ADMIN.COMPANIES, 'companies.json');
  }
}
