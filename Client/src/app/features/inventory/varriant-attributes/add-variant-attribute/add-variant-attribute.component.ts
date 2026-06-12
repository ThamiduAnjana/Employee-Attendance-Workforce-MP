import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { Subject } from 'rxjs';
import { TagInputModule } from 'ngx-chips';
import { variantAttributes } from '../../../../shared/model/page.model';

@Component({
  selector: 'app-add-variant-attribute',
  imports: [CommonModule, ReactiveFormsModule, TagInputModule],
  templateUrl: './add-variant-attribute.component.html',
  styleUrl: './add-variant-attribute.component.scss',
})
export class AddVariantAttributeComponent implements OnInit {
  private fb = inject(FormBuilder);

  addVariantForm!: FormGroup;
  isEditing = false;
  editingVariantId: string | null = null;
  variantValues: string[] = [];

  onClose: Subject<any> = new Subject();

  constructor(public bsModalRef: BsModalRef) { }

  setEditingVariantAttribute(variant: variantAttributes): void {
    this.isEditing = true;
    this.editingVariantId = (variant as any).id || '';
    this.addVariantForm.patchValue({
      variant: variant.variant,
      status: (variant as any).status === 'active',
    });
    this.variantValues = variant.values ? variant.values.split(',').map(v => v.trim()) : [];
  }

  ngOnInit(): void {
    this.initForm();
  }

  private initForm(): void {
    this.addVariantForm = this.fb.group({
      variant: ['', Validators.required],
      status: [true],
    });
  }

  onAddVariant(): void {
    if (this.addVariantForm.valid && this.variantValues.length > 0) {
      const formValue = this.addVariantForm.value;
      const variant: Partial<variantAttributes> = {
        variant: formValue.variant,
        values: this.variantValues.join(', '),
        status: formValue.status ? 'active' : 'inactive',
      };

      if (this.isEditing && this.editingVariantId) {
        // Dispatch update action
      } else {
        // Dispatch create action
      }

      this.onClose.next({
        success: true,
        isEditing: this.isEditing,
        variant: variant,
      });
      this.bsModalRef.hide();
    }
  }

  addValue(value: string): void {
    if (value.trim() && !this.variantValues.includes(value.trim())) {
      this.variantValues.push(value.trim());
    }
  }

  removeValue(value: string): void {
    const index = this.variantValues.indexOf(value);
    if (index >= 0) {
      this.variantValues.splice(index, 1);
    }
  }

  cancel(): void {
    this.bsModalRef.hide();
  }
}
