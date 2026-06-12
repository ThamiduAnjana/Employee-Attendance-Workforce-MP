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
import { StockTransferActions } from '../../../../store/stock-transfer';

@Component({
  selector: 'app-add-stock-transfer',
  templateUrl: './add-stock-transfer.component.html',
  styleUrls: ['./add-stock-transfer.component.scss'],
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
export class AddStockTransferComponent implements OnInit {
  private fb = inject(FormBuilder);
  private store = inject(Store<AppState>);
  public bsModalRef = inject(BsModalRef);

  form!: FormGroup;
  isEditMode = false;
  transferData: any = null;
  transferType: 'outgoing' | 'incoming' = 'outgoing';

  branchOptions = ['Main Branch', 'North Branch', 'South Branch'];
  warehouseOptions = ['Main Warehouse', 'Warehouse A', 'Warehouse B'];
  productSkuOptions = ['SKU001', 'SKU002', 'SKU003', 'SKU004'];
  productNameOptions = ['Product A', 'Product B', 'Product C', 'Product D'];
  batchLotOptions = ['BATCH001', 'BATCH002', 'BATCH003'];
  uomOptions = ['PCS', 'BOX', 'KG', 'LITER'];
  priceGroupOptions = ['Standard', 'Premium', 'Wholesale'];
  reasonOptions = ['Stock Rebalancing', 'Damaged Goods', 'Inventory Adjustment', 'Transfer Request'];
  statusOptions = ['draft', 'saved', 'dispatch', 'accepted'];

  totalCost = 0;
  totalPrice = 0;
  totalQty = 0;

  constructor() {}

  ngOnInit(): void {
    this.initializeForm();
  }

  private initializeForm(): void {
    this.form = this.fb.group({
      transferType: [this.transferType, Validators.required],
      transferFromBranch: ['', Validators.required],
      transferFromWarehouse: ['', Validators.required],
      transferToBranch: ['', Validators.required],
      transferToWarehouse: ['', Validators.required],
      reason: ['', Validators.required],
      refNumber: ['', Validators.required],
      status: ['draft', Validators.required],
      products: this.fb.array([this.createProductFormGroup()]),
    });

    if (this.isEditMode && this.transferData) {
      this.populateForm();
    }
  }

  private createProductFormGroup(): FormGroup {
    return this.fb.group({
      productSku: ['', Validators.required],
      productName: ['', Validators.required],
      batchLot: ['', Validators.required],
      uom: ['', Validators.required],
      qty: [1, [Validators.required, Validators.min(1)]],
      cost: [0, [Validators.required, Validators.min(0)]],
      priceGroup: ['Standard', Validators.required],
      price: [0, [Validators.required, Validators.min(0)]],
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

  onProductChange(index: number): void {
    const productGroup = this.productsArray.at(index) as FormGroup;
    
    productGroup.get('qty')?.valueChanges.subscribe(() => {
      this.calculateTotals();
    });
    
    productGroup.get('cost')?.valueChanges.subscribe(() => {
      this.calculateTotals();
    });
    
    productGroup.get('price')?.valueChanges.subscribe(() => {
      this.calculateTotals();
    });
  }

  calculateTotals(): void {
    this.totalCost = 0;
    this.totalPrice = 0;
    this.totalQty = 0;

    this.productsArray.controls.forEach((control) => {
      const group = control as FormGroup;
      const qty = group.get('qty')?.value || 0;
      const cost = group.get('cost')?.value || 0;
      const price = group.get('price')?.value || 0;

      this.totalQty += qty;
      this.totalCost += qty * cost;
      this.totalPrice += qty * price;
    });
  }

  private populateForm(): void {
    if (!this.transferData) return;

    this.transferType = this.transferData.transferType;
    this.form.patchValue({
      transferType: this.transferData.transferType,
      transferFromBranch: this.transferData.transferFromBranch,
      transferFromWarehouse: this.transferData.transferFromWarehouse,
      transferToBranch: this.transferData.transferToBranch,
      transferToWarehouse: this.transferData.transferToWarehouse,
      reason: this.transferData.reason,
      refNumber: this.transferData.refNumber,
      status: this.transferData.status,
    });

    const productsArray = this.form.get('products') as FormArray;
    productsArray.clear();

    this.transferData.products.forEach((product: any) => {
      productsArray.push(
        this.fb.group({
          productSku: [product.productSku, Validators.required],
          productName: [product.productName, Validators.required],
          batchLot: [product.batchLot, Validators.required],
          uom: [product.uom, Validators.required],
          qty: [product.qty, [Validators.required, Validators.min(1)]],
          cost: [product.cost, [Validators.required, Validators.min(0)]],
          priceGroup: [product.priceGroup || 'Standard', Validators.required],
          price: [product.price, [Validators.required, Validators.min(0)]],
        })
      );
    });

    this.calculateTotals();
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
      quantityTransferred: this.totalQty,
      date: new Date().toISOString().split('T')[0],
    };

    if (this.isEditMode && this.transferData?.id) {
      this.store.dispatch(
        StockTransferActions.updateStockTransfer({
          id: this.transferData.id,
          changes: payload,
        })
      );
    } else {
      this.store.dispatch(
        StockTransferActions.createStockTransfer({
          transfer: payload,
        })
      );
    }

    this.bsModalRef.hide();
  }

  onCancel(): void {
    this.bsModalRef.hide();
  }
}
