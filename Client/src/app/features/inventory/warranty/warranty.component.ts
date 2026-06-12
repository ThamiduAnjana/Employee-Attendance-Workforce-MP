import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatSortModule, Sort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { MatSelectModule } from '@angular/material/select';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';

import { CustomPaginationComponent } from '../../../shared/custom-pagination/custom-pagination.component';
import { SidebarService, routes } from '../../../core/core.index';
import { AppState } from '../../../store';
import { Warranty, WarrantyActions } from '../../../store/warranty';
import {
  selectAllWarranties,
  selectWarrantiesLoading,
  selectWarrantiesError,
  selectWarrantiesTotalCount,
  selectSelectedWarranty,
} from '../../../store/warranty/warranty.selectors';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { ConfirmDialogService } from '../../../core/service/swal/confirm-dialog.service';
import { AddWarrantyComponent } from './add-warranty/add-warranty.component';

@Component({
  selector: 'app-warranty',
  templateUrl: './warranty.component.html',
  styleUrls: ['./warranty.component.scss'],
  imports: [
    CommonModule,
    MatSelectModule,
    CustomPaginationComponent,
    FormsModule,
    ReactiveFormsModule,
    MatSortModule,
  ],
})
export class WarrantyComponent implements OnInit {
  private store = inject(Store<AppState>);
  private sidebar = inject(SidebarService);
  private fb = inject(FormBuilder);
  private modalService = inject(BsModalService);
  private confirmDialog = inject(ConfirmDialogService);

  // Observables from store
  warranties$: Observable<Warranty[]> = this.store.select(selectAllWarranties);
  loading$: Observable<boolean> = this.store.select(selectWarrantiesLoading);
  error$: Observable<string | null> = this.store.select(selectWarrantiesError);
  totalCount$: Observable<number> = this.store.select(selectWarrantiesTotalCount);
  selectedWarranty$: Observable<Warranty | null | undefined> = this.store.select(selectSelectedWarranty);

  // Component state
  initChecked = false;
  public routes = routes;
  public tableData: Warranty[] = [];
  public pageSize = 10;
  public serialNumberArray: number[] = [];
  public totalData = 0;
  showFilter = false;
  dataSource!: MatTableDataSource<Warranty>;
  public searchDataValue = '';
  public row = true;

  public filter = false;
  isCollapsed = false;

  modalRef?: BsModalRef;

  constructor() { }

  ngOnInit(): void {
    this.loadWarranties();
    this.subscribeToStore();
  }

  private loadWarranties(): void {
    this.store.dispatch(WarrantyActions.loadWarranties({ limit: 100 }));
  }

  private subscribeToStore(): void {
    this.warranties$.subscribe((warranties) => {
      this.tableData = warranties;
      this.totalData = warranties.length;
      this.dataSource = new MatTableDataSource<Warranty>(this.tableData);
      this.row = this.tableData.length > 0;
    });
  }

  public sortData(sort: Sort): void {
    const data = this.tableData.slice();
    if (!sort.active || sort.direction === '') {
      this.tableData = data;
    } else {
      this.tableData = data.sort((a, b) => {
        const aValue = (a as never)[sort.active];
        const bValue = (b as never)[sort.active];
        return (aValue < bValue ? -1 : 1) * (sort.direction === 'asc' ? 1 : -1);
      });
    }
  }

  public searchData(value: string): void {
    this.searchDataValue = value.trim().toLowerCase();
    this.dataSource.filter = this.searchDataValue;
    this.tableData = this.dataSource.filteredData;
    this.row = this.tableData.length > 0;
  }

  toggleCollapse(): void {
    this.sidebar.toggleCollapse();
    this.isCollapsed = !this.isCollapsed;
  }

  openFilter(): void {
    this.filter = !this.filter;
  }

  selectAll(initChecked: boolean): void {
    if (!initChecked) {
      this.tableData.forEach((f) => {
        f.isSelected = true;
      });
    } else {
      this.tableData.forEach((f) => {
        f.isSelected = false;
      });
    }
  }

  addWarranty(): void {
    this.modalRef = this.modalService.show(AddWarrantyComponent, {
      class: 'modal-lg',
      keyboard: false,
    });

    if (this.modalRef.content) {
      this.modalRef.content.onClose.subscribe((result: any) => {
        if (result && result.success) {
          this.loadWarranties();
        }
      });
    }
  }

  onEditWarranty(warranty: Warranty): void {
    this.modalRef = this.modalService.show(AddWarrantyComponent, {
      class: 'modal-lg',
      keyboard: false,
    });

    if (this.modalRef.content) {
      this.modalRef.content.setEditingWarranty(warranty);
      this.modalRef.content.onClose.subscribe((result: any) => {
        if (result.success) {
          this.loadWarranties();
        }
      });
    }
  }

  onDeleteWarranty(warranty: Warranty): void {
    this.confirmDialog.confirmDelete('You want to delete this warranty?').then((result) => {
      if (result) {
        this.store.dispatch(WarrantyActions.deleteWarranty({ id: warranty.id }));
      }
    });
  }

  refreshData(): void {
    this.loadWarranties();
  }
}
