import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormArray, Validators, ReactiveFormsModule } from '@angular/forms';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { Store } from '@ngrx/store';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

import { AppState } from '../../../../store';
import { StockRequestActions } from '../../../../store/stock-request';

@Component({
  selector: 'app-add-stock-request',
  templateUrl: './add-stock-request.component.html',
  styleUrls: ['./add-stock-request.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatSelectModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
  ],
})
export class AddStockRequestComponent implements OnInit {
  private fb = inject(FormBuilder);
  private store = inject(Store<AppState>);
  public bsModalRef = inject(BsModalRef);

  form!: FormGroup;
  isEditMode = false;
  isApprovalMode = false;
  requestData: any = null;
  requestType: 'stock-request' | 'incoming-request' = 'stock-request';

  branchOptions = ['Main Branch', 'North Branch', 'South Branch'];
  warehouseOptions = ['Main Warehouse', 'Warehouse A', 'Warehouse B'];
  productSkuOptions = ['SKU001', 'SKU002', 'SKU003', 'SKU004'];
  productNameOptions = ['Product A', 'Product B', 'Product C', 'Product D'];
  batchLotOptions = ['BATCH001', 'BATCH002', 'BATCH003'];
  uomOptions = ['PCS', 'BOX', 'KG', 'LITER'];
  priceGroupOptions = ['Standard', 'Premium', 'Wholesale'];
  reasonOptions = ['Stock Rebalancing', 'Low Stock Alert', 'Inventory Adjustment', 'Emergency Request'];
  statusOptions = ['pending', 'approved', 'rejected', 'partially-approved', 'completed'];

  totalCost = 0;
  totalPrice = 0;
  totalRequestedQty = 0;
  totalApprovedQty = 0;

  constructor() {}

  ngOnInit(): void {
    this.initializeForm();
  }

  private initializeForm(): void {
    if (this.isApprovalMode) {
      this.form = this.fb.group({
        products: this.fb.array([]),
      });
      this.populateApprovalForm();
    } else {
      this.form = this.fb.group({
        requestType: [this.requestType, Validators.required],
        requestFromBranch: ['', Validators.required],
        requestFromWarehouse: ['', Validators.required],
        requestToBranch: ['', Validators.required],
        requestToWarehouse: ['', Validators.required],
        reason: ['', Validators.required],
        refNumber: ['', Validators.required],
        products: this.fb.array([this.createProductFormGroup()]),
      });

      if (this.isEditMode && this.requestData) {
        this.populateForm();
      }
    }
  }

  private createProductFormGroup(): FormGroup {
    return this.fb.group({
      productSku: ['', Validators.required],
      productName: ['', Validators.required],
      batchLot: ['', Validators.required],
      uom: ['', Validators.required],
      requestedQty: [1, [Validators.required, Validators.min(1)]],
      cost: [0, [Validators.required, Validators.min(0)]],
      priceGroup: ['Standard', Validators.required],
      price: [0, [Validators.required, Validators.min(0)]],
    });
  }

  private createApprovalProductFormGroup(product: any): FormGroup {
    return this.fb.group({
      productSku: [product.productSku, Validators.required],
      productName: [product.productName, Validators.required],
      requestedQty: [product.requestedQty, Validators.required],
      approvedQty: [product.requestedQty, [Validators.required, Validators.min(0)]],
    });
  }

  get productsArray(): FormArray {
    return this.form.get('products') as FormArray;
  }

  addProduct(): void {
    this.productsArray.push(this.createProductFormGroup());
  }

  removeProduct(index: number): void {
    if (this.productsArray.length > 1) {
      this.productsArray.removeAt(index);
      this.calculateTotals();
    }
  }

  calculateTotals(): void {
    this.totalCost = 0;
    this.totalPrice = 0;
    this.totalRequestedQty = 0;

    this.productsArray.controls.forEach((control) => {
      const group = control as FormGroup;
      const qty = group.get('requestedQty')?.value || 0;
      const cost = group.get('cost')?.value || 0;
      const price = group.get('price')?.value || 0;

      this.totalRequestedQty += qty;
      this.totalCost += qty * cost;
      this.totalPrice += qty * price;
    });
  }

  calculateApprovalTotals(): void {
    this.totalApprovedQty = 0;
    this.productsArray.controls.forEach((control) => {
      const group = control as FormGroup;
      const approvedQty = group.get('approvedQty')?.value || 0;
      this.totalApprovedQty += approvedQty;
    });
  }

  private populateForm(): void {
    if (!this.requestData) return;

    this.requestType = this.requestData.requestType;
    this.form.patchValue({
      requestType: this.requestData.requestType,
      requestFromBranch: this.requestData.requestFromBranch,
      requestFromWarehouse: this.requestData.requestFromWarehouse,
      requestToBranch: this.requestData.requestToBranch,
      requestToWarehouse: this.requestData.requestToWarehouse,
      reason: this.requestData.reason,
      refNumber: this.requestData.refNumber,
    });

    const productsArray = this.form.get('products') as FormArray;
    productsArray.clear();

    this.requestData.products.forEach((product: any) => {
      productsArray.push(
        this.fb.group({
          productSku: [product.productSku, Validators.required],
          productName: [product.productName, Validators.required],
          batchLot: [product.batchLot, Validators.required],
          uom: [product.uom, Validators.required],
          requestedQty: [product.requestedQty, [Validators.required, Validators.min(1)]],
          cost: [product.cost, [Validators.required, Validators.min(0)]],
          priceGroup: [product.priceGroup || 'Standard', Validators.required],
          price: [product.price, [Validators.required, Validators.min(0)]],
        })
      );
    });

    this.calculateTotals();
  }

  private populateApprovalForm(): void {
    if (!this.requestData) return;

    const productsArray = this.form.get('products') as FormArray;
    productsArray.clear();

    this.requestData.products.forEach((product: any) => {
      productsArray.push(this.createApprovalProductFormGroup(product));
    });

    this.calculateApprovalTotals();
  }

  onSubmit(): void {
    if (this.form.invalid) {
      return;
    }

    const formValue = this.form.value;
    const payload = {
      ...formValue,
      totalCost: this.totalCost,
      totalPrice: this.totalPrice,
      noOfProducts: this.productsArray.length,
      totalRequestedQty: this.totalRequestedQty,
      date: new Date().toISOString().split('T')[0],
      status: 'pending',
    };

    if (this.isEditMode && this.requestData?.id) {
      this.store.dispatch(
        StockRequestActions.updateStockRequest({
          id: this.requestData.id,
          changes: payload,
        })
      );
    } else {
      this.store.dispatch(
        StockRequestActions.createStockRequest({
          request: payload,
        })
      );
    }

    this.bsModalRef.hide();
  }

  onApprove(): void {
    if (this.form.invalid) {
      return;
    }

    const approvedQtys: { [key: string]: number } = {};
    this.productsArray.controls.forEach((control, index) => {
      const group = control as FormGroup;
      approvedQtys[index] = group.get('approvedQty')?.value || 0;
    });

    this.store.dispatch(
      StockRequestActions.approveStockRequest({
        id: this.requestData.id,
        approvedQtys,
      })
    );

    this.bsModalRef.hide();
  }

  onCancel(): void {
    this.bsModalRef.hide();
  }
}
