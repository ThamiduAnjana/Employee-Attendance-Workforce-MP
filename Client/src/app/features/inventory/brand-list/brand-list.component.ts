import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatSortModule, Sort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { MatSelectModule } from '@angular/material/select';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';

import { CustomPaginationComponent } from '../../../shared/custom-pagination/custom-pagination.component';
import { SidebarService, routes } from '../../../core/core.index';
import { AppState } from '../../../store';
import { Brand, BrandsActions } from '../../../store/brands';
import {
  selectAllBrands,
  selectBrandsLoading,
  selectBrandsError,
  selectBrandsTotalCount,
  selectSelectedBrand,
} from '../../../store/brands/brands.selectors';
import { ConfirmDialogService } from '../../../core/service/swal/confirm-dialog.service';
import { AddBrandComponent } from './add-brand/add-brand.component';

@Component({
  selector: 'app-brand-list',
  templateUrl: './brand-list.component.html',
  styleUrl: './brand-list.component.scss',
  imports: [
    CommonModule,
    MatSelectModule,
    CustomPaginationComponent,
    FormsModule,
    ReactiveFormsModule,
    MatSortModule,
  ],
})
export class BrandListComponent implements OnInit {
  private store = inject(Store<AppState>);
  private sidebar = inject(SidebarService);
  private modalService = inject(BsModalService);
  private confirmDialog = inject(ConfirmDialogService);

  // Observables from store
  brands$: Observable<Brand[]> = this.store.select(selectAllBrands);
  loading$: Observable<boolean> = this.store.select(selectBrandsLoading);
  error$: Observable<string | null> = this.store.select(selectBrandsError);
  totalCount$: Observable<number> = this.store.select(selectBrandsTotalCount);
  selectedBrand$: Observable<Brand | null | undefined> = this.store.select(selectSelectedBrand);

  // Component state
  initChecked = false;
  public routes = routes;
  public tableData: Brand[] = [];
  public pageSize = 10;
  public serialNumberArray: number[] = [];
  public totalData = 0;
  showFilter = false;
  dataSource!: MatTableDataSource<Brand>;
  public searchDataValue = '';
  public row = true;

  public filter = false;
  isCollapsed = false;
  modalRef?: BsModalRef;

  ngOnInit(): void {
    this.loadBrands();
    this.subscribeToStore();
  }

  private loadBrands(): void {
    this.store.dispatch(BrandsActions.loadBrands({ limit: 100 }));
  }

  private subscribeToStore(): void {
    this.brands$.subscribe((brands) => {
      this.tableData = brands;
      this.totalData = brands.length;
      this.dataSource = new MatTableDataSource<Brand>(this.tableData);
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
    if (this.searchDataValue) {
      this.store.dispatch(BrandsActions.setFilters({ filters: { search: this.searchDataValue } }));
    } else {
      this.store.dispatch(BrandsActions.clearFilters());
    }
  }

  openFilter(): void {
    this.filter = !this.filter;
  }

  toggleCollapse(): void {
    this.sidebar.toggleCollapse();
    this.isCollapsed = !this.isCollapsed;
  }

  selectAll(initChecked: boolean): void {
    this.tableData.forEach((f) => {
      f.isSelected = !initChecked;
    });
  }

  addBrand(): void {
    this.modalRef = this.modalService.show(AddBrandComponent, {
      class: 'modal-dialog-centered',
      backdrop: 'static',
      keyboard: false,
    });
  }

  onEditBrand(brand: Brand): void {
    this.modalRef = this.modalService.show(AddBrandComponent, {
      class: 'modal-dialog-centered',
      backdrop: 'static',
      keyboard: false,
    });
    this.modalRef.content.setEditingBrand(brand);
  }

  onDeleteBrand(brand: Brand): void {
    this.confirmDialog.confirmDelete(`Are you sure you want to delete ${brand.name}?`).then((result: boolean) => {
      if (result) {
        this.store.dispatch(BrandsActions.deleteBrand({ id: brand.id }));
      }
    });
  }

  refreshData(): void {
    this.loadBrands();
  }
}
