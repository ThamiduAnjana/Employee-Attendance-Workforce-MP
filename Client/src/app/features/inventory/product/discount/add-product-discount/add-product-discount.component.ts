import { Component, inject, OnInit, signal, computed } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
  AbstractControl,
  ValidationErrors,
  ValidatorFn,
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MatSelectModule } from '@angular/material/select';
import { MatTooltipModule } from '@angular/material/tooltip';
import { RouterLink } from '@angular/router';
import { SidebarService, ToastersService } from '../../../../../core/core.index';
import { routes } from '../../../../../core/helpers/routes';

export type DiscountType = 'percentage' | 'fixed';
export type ApplyToType = 'product' | 'category' | 'invoice';
export type PriceTypeOption = 'retail' | 'wholesale' | 'special';
export type DiscountStatus = 'draft' | 'active' | 'disabled' | 'expired';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;
const CUSTOMER_GROUPS = [
  { id: 'retail', label: 'Retail' },
  { id: 'wholesale', label: 'Wholesale' },
  { id: 'vip', label: 'VIP' },
  { id: 'corporate', label: 'Corporate' },
] as const;

function endDateAfterStartDateValidator(): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const start = group.get('startDate')?.value;
    const end = group.get('endDate')?.value;
    if (!start || !end) return null;
    return new Date(end) >= new Date(start) ? null : { endDateBeforeStart: true };
  };
}

@Component({
  selector: 'app-add-product-discount',
  imports: [CommonModule, ReactiveFormsModule, MatSelectModule, MatTooltipModule, RouterLink],
  templateUrl: './add-product-discount.component.html',
  styleUrl: './add-product-discount.component.scss',
})
export class AddProductDiscountComponent implements OnInit {
  private fb = inject(FormBuilder);
  private toaster = inject(ToastersService);
  private sidebar = inject(SidebarService);
  public routes = routes;

  isCollapsed = false;
  toggleCollapse(): void {
    this.sidebar.toggleCollapse();
    this.isCollapsed = !this.isCollapsed;
  }

  readonly days = DAYS;
  readonly customerGroups = CUSTOMER_GROUPS;

  /** Dummy products for multi-select when Apply To = Product */
  readonly dummyProducts = [
    { id: 'p1', name: 'Product A' },
    { id: 'p2', name: 'Product B' },
    { id: 'p3', name: 'Product C' },
    { id: 'p4', name: 'Product D' },
  ];

  readonly discountTypes = [
    { value: 'percentage', label: 'Percentage (%)' },
    { value: 'fixed', label: 'Fixed Amount' },
  ];

  readonly applyToOptions = [
    { value: 'product', label: 'Product' },
    { value: 'category', label: 'Product Category' },
    { value: 'invoice', label: 'Entire Invoice' },
  ];

  readonly priceTypeOptions = [
    { value: 'retail', label: 'Retail Price' },
    { value: 'wholesale', label: 'Wholesale Price' },
    { value: 'special', label: 'Special Price Group' },
  ];

  readonly statusOptions: { value: DiscountStatus; label: string }[] = [
    { value: 'draft', label: 'Draft' },
    { value: 'active', label: 'Active' },
    { value: 'disabled', label: 'Disabled' },
    { value: 'expired', label: 'Expired' },
  ];

  /** Preview: original price for calculation (dummy) */
  previewOriginalPrice = signal(500);

  form!: FormGroup;
  basicInfo!: FormGroup;
  conditions!: FormGroup;
  rules!: FormGroup;
  submitted = false;

  /** Whether product selector should be shown (Apply To = Product) */
  showProductSelector = computed(() => {
    return this.basicInfo?.get('applyTo')?.value === 'product';
  });

  /** Human-readable summary for Review tab */
  get reviewSummary(): string {
    if (!this.form) return '';
    const b = this.basicInfo?.value;
    const c = this.conditions?.value;
    const r = this.rules?.value;
    if (!b) return '';

    const typeStr = b.discountType === 'percentage' ? `${b.discountValue ?? 0}%` : `Rs.${b.discountValue ?? 0}`;
    const applyStr =
      b.applyTo === 'product'
        ? (b.productIds?.length ? `Selected products (${b.productIds.length})` : 'No products selected')
        : b.applyTo === 'category'
          ? 'Product Category'
          : 'Entire Invoice';
    const priceTypeStr = this.priceTypeOptions.find((o) => o.value === b.priceType)?.label ?? b.priceType;
    const custStr =
      c?.customerGroupIds?.length > 0
        ? this.customerGroups.filter((g) => c.customerGroupIds.includes(g.id)).map((g) => g.label).join(', ')
        : 'All customers';
    const dateStr =
      c?.startDate && c?.endDate
        ? `${this.formatDate(c.startDate)} to ${this.formatDate(c.endDate)}`
        : 'No date range';
    const daysStr =
      c?.validDays?.length > 0 ? c.validDays.join(', ') : 'All days';
    const minQty = c?.minimumQuantity != null && c.minimumQuantity !== '' ? `Minimum Qty: ${c.minimumQuantity}` : '';
    const maxQty = c?.maximumQuantity != null && c.maximumQuantity !== '' ? `Maximum Qty: ${c.maximumQuantity}` : '';
    const qtyStr = [minQty, maxQty].filter(Boolean).join(' | ') || 'No quantity limits';

    return [
      `${typeStr} discount on ${applyStr} for ${custStr}`,
      `Valid from ${dateStr}`,
      `Valid days: ${daysStr}`,
      `Applies to ${priceTypeStr}`,
      qtyStr,
      r?.preventPriceBelowCost ? 'Prevent price below cost: Yes' : '',
    ]
      .filter(Boolean)
      .join('\n');
  }

  /** Preview: discount amount and final price */
  get previewCalculation(): { original: number; discountAmount: number; final: number } {
    const orig = this.previewOriginalPrice();
    const b = this.basicInfo?.value;
    if (!b?.discountValue) return { original: orig, discountAmount: 0, final: orig };
    const val = Number(b.discountValue) || 0;
    const amount = b.discountType === 'percentage' ? (orig * val) / 100 : Math.min(val, orig);
    return { original: orig, discountAmount: amount, final: Math.max(0, orig - amount) };
  }

  ngOnInit(): void {
    this.buildForm();
    this.setupCrossFieldLogic();
  }

  private buildForm(): void {
    this.basicInfo = this.fb.group({
      discountName: ['', Validators.required],
      discountType: ['percentage', Validators.required],
      discountValue: [null, [Validators.required, Validators.min(0.01)]],
      applyTo: ['product', Validators.required],
      productIds: [[] as string[]],
      priceType: ['retail', Validators.required],
    });

    this.conditions = this.fb.group(
      {
        startDate: [null],
        endDate: [null],
        validDays: [[] as string[]],
        customerGroupIds: [[] as string[]],
        minimumQuantity: [null as number | null],
        maximumQuantity: [null as number | null],
      },
      { validators: endDateAfterStartDateValidator() }
    );

    this.rules = this.fb.group({
      stackable: [false],
      priority: [0, [Validators.required, Validators.min(0)]],
      maxDiscountAmountPerInvoice: [null as number | null],
      maxUsageCount: [null as number | null],
      maxUsagePerCustomer: [null as number | null],
      preventPriceBelowCost: [false],
      status: ['draft', Validators.required],
    });

    this.form = this.fb.group({
      basicInfo: this.basicInfo,
      conditions: this.conditions,
      rules: this.rules,
    });

    // Percentage cap 100
    this.basicInfo.get('discountType')?.valueChanges.subscribe((t) => {
      const ctrl = this.basicInfo.get('discountValue');
      if (t === 'percentage') {
        ctrl?.setValidators([Validators.required, Validators.min(0.01), Validators.max(100)]);
      } else {
        ctrl?.setValidators([Validators.required, Validators.min(0.01)]);
      }
      ctrl?.updateValueAndValidity();
    });
    this.basicInfo.get('discountType')?.updateValueAndValidity({ emitEvent: true });
  }

  private setupCrossFieldLogic(): void {
    this.basicInfo.get('applyTo')?.valueChanges.subscribe((applyTo) => {
      const productIds = this.basicInfo.get('productIds');
      if (applyTo !== 'product') {
        productIds?.setValue([]);
        productIds?.disable();
      } else {
        productIds?.enable();
      }
    });
  }

  toggleProduct(productId: string): void {
    const productIds = this.basicInfo.get('productIds')?.value as string[] || [];
    const set = new Set(productIds);
    if (set.has(productId)) set.delete(productId);
    else set.add(productId);
    this.basicInfo.get('productIds')?.setValue(Array.from(set));
  }

  isProductSelected(productId: string): boolean {
    return (this.basicInfo.get('productIds')?.value as string[] || []).includes(productId);
  }

  toggleDay(day: string): void {
    const validDays = this.conditions.get('validDays')?.value as string[] || [];
    const set = new Set(validDays);
    if (set.has(day)) set.delete(day);
    else set.add(day);
    this.conditions.get('validDays')?.setValue(Array.from(set));
  }

  isDaySelected(day: string): boolean {
    return (this.conditions.get('validDays')?.value as string[] || []).includes(day);
  }

  toggleCustomerGroup(id: string): void {
    const ids = this.conditions.get('customerGroupIds')?.value as string[] || [];
    const set = new Set(ids);
    if (set.has(id)) set.delete(id);
    else set.add(id);
    this.conditions.get('customerGroupIds')?.setValue(Array.from(set));
  }

  isCustomerGroupSelected(id: string): boolean {
    return (this.conditions.get('customerGroupIds')?.value as string[] || []).includes(id);
  }

  formatDate(val: string | Date | null): string {
    if (!val) return '';
    const d = new Date(val);
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  hasError(group: FormGroup, controlName: string, error: string): boolean {
    const c = group.get(controlName);
    return !!(c && (this.submitted || c.touched) && c.hasError(error));
  }

  save(): void {
    this.submitted = true;
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      this.toaster.showWarning('Please fix validation errors before saving.');
      return;
    }
    const confirmed = window.confirm('Save this discount?');
    if (!confirmed) return;
    // UI only: no API call
    this.toaster.showSuccess('Discount saved successfully.');
    this.submitted = false;
    this.form.reset({
      basicInfo: {
        discountName: '',
        discountType: 'percentage',
        discountValue: null,
        applyTo: 'product',
        productIds: [],
        priceType: 'retail',
      },
      conditions: {
        startDate: null,
        endDate: null,
        validDays: [],
        customerGroupIds: [],
        minimumQuantity: null,
        maximumQuantity: null,
      },
      rules: {
        stackable: false,
        priority: 0,
        maxDiscountAmountPerInvoice: null,
        maxUsageCount: null,
        maxUsagePerCustomer: null,
        preventPriceBelowCost: false,
        status: 'draft',
      },
    });
  }
}
