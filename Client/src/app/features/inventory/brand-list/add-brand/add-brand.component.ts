import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { Subject } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Store } from '@ngrx/store';
import { AppState } from '../../../../store';
import { Brand, BrandsActions, selectAllBrands } from '../../../../store/brands';

@Component({
  selector: 'app-add-brand',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './add-brand.component.html',
  styleUrl: './add-brand.component.scss',
})
export class AddBrandComponent implements OnInit {
  private fb = inject(FormBuilder);
  private store = inject(Store<AppState>);
  private destroyRef = inject(DestroyRef);

  addBrandForm!: FormGroup;
  isEditing = false;
  editingBrandId: string | null = null;
  existingBrands: Brand[] = [];

  onClose: Subject<any> = new Subject();

  constructor(public bsModalRef: BsModalRef) { }

  setEditingBrand(brand: Brand): void {
    this.isEditing = true;
    this.editingBrandId = brand.id;
    this.addBrandForm.patchValue({
      code: brand.code || '',
      name: brand.name,
      description: brand.description || '',
      imageUrl: brand.imageUrl || '',
      status: brand.status === 'active',
    });
  }

  ngOnInit(): void {
    this.initForm();
    this.store.dispatch(BrandsActions.loadBrands({ limit: 500 }));
    this.store
      .select(selectAllBrands)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((brands) => {
        this.existingBrands = brands;
      });

    this.addBrandForm
      .get('name')
      ?.valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        const control = this.addBrandForm.get('name');
        if (!control?.errors?.['duplicate']) return;
        const { duplicate, ...rest } = control.errors;
        control.setErrors(Object.keys(rest).length ? rest : null);
      });
  }

  private initForm(): void {
    this.addBrandForm = this.fb.group({
      code: [''],
      name: ['', Validators.required],
      description: [''],
      imageUrl: [''],
      status: [true],
    });
  }

  onAddBrand(): void {
    if (this.addBrandForm.valid) {
      const formValue = this.addBrandForm.value;
      const normalizedName = this.normalizeName(formValue.name);
      const duplicateBrand = this.existingBrands.find((b) => {
        const sameName = this.normalizeName(b.name) === normalizedName;
        if (!sameName) return false;
        return !this.isEditing || b.id !== this.editingBrandId;
      });

      if (duplicateBrand) {
        this.addBrandForm.get('name')?.setErrors({ duplicate: true });
        this.addBrandForm.get('name')?.markAsTouched();
        return;
      }

      const brand: Partial<Brand> = {
        code: formValue.code,
        name: formValue.name,
        description: formValue.description,
        imageUrl: formValue.imageUrl,
        status: formValue.status ? 'active' : 'inactive',
      };

      if (this.isEditing && this.editingBrandId) {
        this.store.dispatch(BrandsActions.updateBrand({
          id: this.editingBrandId,
          changes: brand
        }));
      } else {
        this.store.dispatch(BrandsActions.createBrand({ brand }));
      }

      this.onClose.next({
        success: true,
        isEditing: this.isEditing,
        brand: brand,
      });
      this.bsModalRef.hide();
    }
  }

  cancel(): void {
    this.bsModalRef.hide();
  }

  private normalizeName(name: string): string {
    return (name || '').trim().toLowerCase();
  }
}
