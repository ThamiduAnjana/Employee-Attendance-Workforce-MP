import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatSortModule, Sort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';

import { CustomPaginationComponent } from '../../../shared/custom-pagination/custom-pagination.component';
import { SidebarService, routes } from '../../../core/core.index';
import { AppState } from '../../../store';
import { Unit, UnitsActions } from '../../../store/units';
import {
  selectAllUnits,
  selectUnitsLoading,
  selectUnitsError,
  selectUnitsTotalCount,
  selectSelectedUnit,
} from '../../../store/units/units.selectors';
import { ConfirmDialogService } from '../../../core/service/swal/confirm-dialog.service';
import { AddUnitComponent } from './add-unit/add-unit.component';

@Component({
  selector: 'app-units',
  templateUrl: './units.component.html',
  styleUrls: ['./units.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    CustomPaginationComponent,
    FormsModule,
    ReactiveFormsModule,
    MatSortModule,
  ],
})
export class UnitsComponent implements OnInit {
  private store = inject(Store<AppState>);
  private sidebar = inject(SidebarService);
  private modalService = inject(BsModalService);
  private confirmDialog = inject(ConfirmDialogService);

  // Observables from store
  units$: Observable<Unit[]> = this.store.select(selectAllUnits);
  loading$: Observable<boolean> = this.store.select(selectUnitsLoading);
  error$: Observable<string | null> = this.store.select(selectUnitsError);
  totalCount$: Observable<number> = this.store.select(selectUnitsTotalCount);
  selectedUnit$: Observable<Unit | null | undefined> = this.store.select(selectSelectedUnit);

  // Component state
  initChecked = false;
  public routes = routes;
  public tableData: Unit[] = [];
  public pageSize = 10;
  public serialNumberArray: number[] = [];
  public totalData = 0;
  showFilter = false;
  dataSource!: MatTableDataSource<Unit>;
  public searchDataValue = '';
  public row = true;

  public filter = false;
  isCollapsed = false;
  modalRef?: BsModalRef;

  ngOnInit(): void {
    this.loadUnits();
    this.subscribeToStore();
  }

  private loadUnits(): void {
    this.store.dispatch(UnitsActions.loadUnits({ limit: 100 }));
  }

  private subscribeToStore(): void {
    this.units$.subscribe((units) => {
      this.tableData = units;
      this.totalData = units.length;
      this.dataSource = new MatTableDataSource<Unit>(this.tableData);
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
      this.store.dispatch(UnitsActions.setFilters({ filters: { search: this.searchDataValue } }));
    } else {
      this.store.dispatch(UnitsActions.clearFilters());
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

  addUnit(): void {
    this.modalRef = this.modalService.show(AddUnitComponent, {
      class: 'modal-dialog-centered',
      backdrop: 'static',
      keyboard: false,
    });
  }

  onEditUnit(unit: Unit): void {
    this.modalRef = this.modalService.show(AddUnitComponent, {
      class: 'modal-dialog-centered',
      backdrop: 'static',
      keyboard: false,
    });
    this.modalRef.content.setEditingUnit(unit);
  }

  onDeleteUnit(unit: Unit): void {
    this.confirmDialog.confirmDelete(`Are you sure you want to delete ${unit.name}?`).then((result: boolean) => {
      if (result) {
        this.store.dispatch(UnitsActions.deleteUnit({ id: unit.id }));
      }
    });
  }

  refreshData(): void {
    this.loadUnits();
  }
}
