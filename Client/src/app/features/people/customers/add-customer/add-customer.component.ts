import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { Store } from '@ngrx/store';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';

import { AppState } from '../../../../store';
import { CustomersActions } from '../../../../store/customers';

@Component({
  selector: 'app-add-customer',
  templateUrl: './add-customer.component.html',
  styleUrls: ['./add-customer.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatSelectModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatTabsModule,
  ],
})
export class AddCustomerComponent implements OnInit {
  private fb = inject(FormBuilder);
  private store = inject(Store<AppState>);
  public bsModalRef = inject(BsModalRef);

  form!: FormGroup;
  isEditMode = false;
  customerData: any = null;

  titleOptions = ['Mr.', 'Mrs.', 'Ms.', 'Dr.', 'Prof.'];
  customerGroupOptions = ['Retail', 'Wholesale', 'Corporate', 'VIP', 'Standard'];
  payTermsOptions = ['Cash', 'Net 15', 'Net 30', 'Net 60', 'Custom'];
  countryOptions = ['United States', 'Canada', 'United Kingdom', 'Australia', 'India'];
  stateOptions = ['California', 'Texas', 'Florida', 'New York', 'Pennsylvania'];
  cityOptions = ['New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix'];

  selectedFile: File | null = null;
  previewUrl: string | null = null;

  constructor() {}

  ngOnInit(): void {
    this.initializeForm();
  }

  private initializeForm(): void {
    this.form = this.fb.group({
      // Basic Details
      title: ['', Validators.required],
      firstName: ['', Validators.required],
      middleName: [''],
      lastName: ['', Validators.required],
      mobileNumber: ['', [Validators.required, Validators.pattern(/^\d{10,}$/)]],
      customerGroup: ['', Validators.required],

      // Location Details
      dateOfBirth: [''],
      alternateMobileNumber: ['', Validators.pattern(/^\d{10,}$/)],
      landLineNumber: [''],
      nic: [''],
      email: ['', [Validators.required, Validators.email]],
      businessName: [''],
      addressLine1: ['', Validators.required],
      addressLine2: [''],
      city: ['', Validators.required],
      suburb: [''],
      state: ['', Validators.required],
      zipCode: ['', Validators.required],
      country: ['', Validators.required],

      // Additional Info
      taxNumber: [''],
      tinNumber: [''],
      payTerms: [''],
      rechargeAmount: [0, Validators.min(0)],
      interestAmount: [0, Validators.min(0)],
      customField1: [''],
      customField2: [''],
    });

    if (this.isEditMode && this.customerData) {
      this.populateForm();
    }
  }

  private populateForm(): void {
    if (!this.customerData) return;

    this.form.patchValue({
      title: this.customerData.title,
      firstName: this.customerData.firstName,
      middleName: this.customerData.middleName,
      lastName: this.customerData.lastName,
      mobileNumber: this.customerData.mobileNumber,
      customerGroup: this.customerData.customerGroup,
      dateOfBirth: this.customerData.dateOfBirth,
      alternateMobileNumber: this.customerData.alternateMobileNumber,
      landLineNumber: this.customerData.landLineNumber,
      nic: this.customerData.nic,
      email: this.customerData.email,
      businessName: this.customerData.businessName,
      addressLine1: this.customerData.addressLine1,
      addressLine2: this.customerData.addressLine2,
      city: this.customerData.city,
      suburb: this.customerData.suburb,
      state: this.customerData.state,
      zipCode: this.customerData.zipCode,
      country: this.customerData.country,
      taxNumber: this.customerData.taxNumber,
      tinNumber: this.customerData.tinNumber,
      payTerms: this.customerData.payTerms,
      rechargeAmount: this.customerData.rechargeAmount,
      interestAmount: this.customerData.interestAmount,
      customField1: this.customerData.customField1,
      customField2: this.customerData.customField2,
    });

    if (this.customerData.avatar) {
      this.previewUrl = this.customerData.avatar;
    }
  }

  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      this.selectedFile = file;
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.previewUrl = e.target.result;
      };
      reader.readAsDataURL(file);
    }
  }

  onSubmit(): void {
    if (this.form.invalid) {
      return;
    }

    const formValue = this.form.value;
    const payload = {
      ...formValue,
      status: 'active',
    };

    if (this.isEditMode && this.customerData?.id) {
      this.store.dispatch(
        CustomersActions.updateCustomer({
          id: this.customerData.id,
          changes: payload,
        })
      );
    } else {
      this.store.dispatch(
        CustomersActions.createCustomer({
          customer: payload,
        })
      );
    }

    this.bsModalRef.hide();
  }

  onCancel(): void {
    this.bsModalRef.hide();
  }
}
