import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { Subject } from 'rxjs';
import { Store } from '@ngrx/store';
import { AppState } from '../../../../store';
import { Warranty, WarrantyActions } from '../../../../store/warranty';

@Component({
  selector: 'app-add-warranty',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './add-warranty.component.html',
  styleUrl: './add-warranty.component.scss',
})
export class AddWarrantyComponent implements OnInit {
  private fb = inject(FormBuilder);
  private store = inject(Store<AppState>);

  addWarrantyForm!: FormGroup;
  isEditing = false;
  editingWarrantyId: string | null = null;

  onClose: Subject<any> = new Subject();

  constructor(public bsModalRef: BsModalRef) { }

  setEditingWarranty(warranty: Warranty): void {
    this.isEditing = true;
    this.editingWarrantyId = warranty.id;
    this.addWarrantyForm.patchValue({
      name: warranty.name,
      duration: warranty.duration,
      durationUnit: warranty.durationUnit,
      description: warranty.description || '',
      status: warranty.status === 'active',
    });
  }

  ngOnInit(): void {
    this.initForm();
  }

  private initForm(): void {
    this.addWarrantyForm = this.fb.group({
      name: ['', Validators.required],
      duration: ['', [Validators.required, Validators.min(1)]],
      durationUnit: ['Month', Validators.required],
      description: [''],
      status: [true],
    });
  }

  onAddWarranty(): void {
    if (this.addWarrantyForm.valid) {
      const formValue = this.addWarrantyForm.value;
      const warranty: Partial<Warranty> = {
        name: formValue.name,
        duration: formValue.duration,
        durationUnit: formValue.durationUnit,
        description: formValue.description,
        status: formValue.status ? 'active' : 'inactive',
      };

      if (this.isEditing && this.editingWarrantyId) {
        this.store.dispatch(WarrantyActions.updateWarranty({
          id: this.editingWarrantyId,
          changes: warranty
        }));
      } else {
        this.store.dispatch(WarrantyActions.createWarranty({ warranty }));
      }

      this.onClose.next({
        success: true,
        isEditing: this.isEditing,
        warranty: warranty,
      });
      this.bsModalRef.hide();
    }
  }

  cancel(): void {
    this.bsModalRef.hide();
  }
}
