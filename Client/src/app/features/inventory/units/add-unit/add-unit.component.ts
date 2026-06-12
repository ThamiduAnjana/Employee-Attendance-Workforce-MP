import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { Subject } from 'rxjs';
import { Store } from '@ngrx/store';
import { AppState } from '../../../../store';
import { Unit, UnitsActions } from '../../../../store/units';

@Component({
  selector: 'app-add-unit',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './add-unit.component.html',
  styleUrl: './add-unit.component.scss',
})
export class AddUnitComponent implements OnInit {
  private fb = inject(FormBuilder);
  private store = inject(Store<AppState>);

  addUnitForm!: FormGroup;
  isEditing = false;
  editingUnitId: string | null = null;

  onClose: Subject<any> = new Subject();

  constructor(public bsModalRef: BsModalRef) { }

  setEditingUnit(unit: Unit): void {
    this.isEditing = true;
    this.editingUnitId = unit.id;
    this.addUnitForm.patchValue({
      code: unit.code,
      name: unit.name,
      status: unit.status === 'active',
    });
  }

  ngOnInit(): void {
    this.initForm();
  }

  private initForm(): void {
    this.addUnitForm = this.fb.group({
      code: ['', Validators.required],
      name: ['', Validators.required],
      status: [true],
    });
  }

  onAddUnit(): void {
    if (this.addUnitForm.valid) {
      const formValue = this.addUnitForm.value;
      const unit: Partial<Unit> = {
        code: formValue.code,
        name: formValue.name,
        status: formValue.status ? 'active' : 'inactive',
      };

      if (this.isEditing && this.editingUnitId) {
        this.store.dispatch(UnitsActions.updateUnit({
          id: this.editingUnitId,
          changes: unit
        }));
      } else {
        this.store.dispatch(UnitsActions.createUnit({ unit }));
      }

      this.onClose.next({
        success: true,
        isEditing: this.isEditing,
        unit: unit,
      });
      this.bsModalRef.hide();
    }
  }

  cancel(): void {
    this.bsModalRef.hide();
  }
}
