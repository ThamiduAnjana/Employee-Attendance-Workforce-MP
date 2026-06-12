import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { Subject } from 'rxjs';
import { Store } from '@ngrx/store';
import { AppState } from '../../../../store';
import { Category, CategoriesActions } from '../../../../store/categories';
import { selectParentCategories } from '../../../../store/categories/categories.selectors';

@Component({
  selector: 'app-add-category',
  imports: [CommonModule, ReactiveFormsModule, MatSelectModule, MatOptionModule],
  templateUrl: './add-category.component.html',
  styleUrl: './add-category.component.scss',
})
export class AddCategoryComponent implements OnInit {
  private fb = inject(FormBuilder);
  private store = inject(Store<AppState>);

  addCategoryForm!: FormGroup;
  isEditing = false;
  editingCategoryId: string | null = null;
  parentCategories: Category[] = [];
  imagePreview: string | null = null;

  onClose: Subject<any> = new Subject();

  constructor(public bsModalRef: BsModalRef) { }

  setEditingCategory(category: Category): void {
    this.isEditing = true;
    this.editingCategoryId = category.id;
    this.addCategoryForm.patchValue({
      name: category.name,
      slug: category.slug,
      description: category.description,
      parentCategoryId: category.parentCategoryId || '',
      status: category.status === 'active',
      shortCode: category.shortCode || '',
      fullCode: category.fullCode || '',
      branches: category.branches || [],
      invoiceCount: category.invoiceCount || '',
      showInMainMenu: category.showInMainMenu || false,
      excludeFromServiceCharge: category.excludeFromServiceCharge || false,
      botKotPotEtc: category.botKotPotEtc || [],
    });
  }

  ngOnInit(): void {
    this.initForm();
    this.loadParentCategories();
  }

  private initForm(): void {
    this.addCategoryForm = this.fb.group({
      name: ['', Validators.required],
      slug: [''],
      description: [''],
      imageFile: [null],
      parentCategoryId: [''],
      status: [true],
      shortCode: [''],
      fullCode: [''],
      branches: [[]],
      invoiceCount: [''],
      showInMainMenu: [false],
      excludeFromServiceCharge: [false],
      botKotPotEtc: [[]],
    });

    // Auto-generate slug from name
    this.addCategoryForm.get('name')?.valueChanges.subscribe((name) => {
      if (name && !this.addCategoryForm.get('slug')?.dirty) {
        const slug = this.generateSlug(name);
        this.addCategoryForm.patchValue({ slug }, { emitEvent: false });
      }
    });
  }

  private generateSlug(name: string): string {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }

  private loadParentCategories(): void {
    this.store.select(selectParentCategories).subscribe((categories) => {
      this.parentCategories = categories;
    });
  }

  onAddCategory(): void {
    if (this.addCategoryForm.valid) {
      const formValue = this.addCategoryForm.value;
      const category: Partial<Category> = {
        name: formValue.name,
        slug: formValue.slug || this.generateSlug(formValue.name),
        description: formValue.description,
        parentCategoryId: formValue.parentCategoryId || '',
        status: formValue.status ? 'active' : 'inactive',
        shortCode: formValue.shortCode,
        fullCode: formValue.fullCode,
        branches: formValue.branches,
        invoiceCount: formValue.invoiceCount,
        showInMainMenu: formValue.showInMainMenu,
        excludeFromServiceCharge: formValue.excludeFromServiceCharge,
        botKotPotEtc: formValue.botKotPotEtc,
      };

      if (this.isEditing && this.editingCategoryId) {
        this.store.dispatch(CategoriesActions.updateCategory({
          id: this.editingCategoryId,
          changes: category
        }));
      } else {
        this.store.dispatch(CategoriesActions.createCategory({ category }));
      }

      this.onClose.next({
        success: true,
        isEditing: this.isEditing,
        category: category,
      });
      this.bsModalRef.hide();
    }
  }

  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      this.addCategoryForm.patchValue({
        imageFile: file,
      });

      // Generate image preview
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.imagePreview = e.target.result;
      };
      reader.readAsDataURL(file);
    }
  }

  removeImage(): void {
    this.imagePreview = null;
    this.addCategoryForm.patchValue({
      imageFile: null,
    });
    // Reset file input
    const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
    if (fileInput) {
      fileInput.value = '';
    }
  }

  cancel(): void {
    this.bsModalRef.hide();
  }
}
