import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { Sort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { Editor, NgxEditorModule, Toolbar } from 'ngx-editor';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';

import { SidebarService, routes } from '../../../core/core.index';
import { PaginationService, tablePageSize } from '../../../shared/custom-pagination/pagination.service';
import { CommonModule } from '@angular/common';
import { MatSortModule } from '@angular/material/sort';
import { MatTableModule } from '@angular/material/table';
import { MatSelectModule } from '@angular/material/select';
import { CustomPaginationComponent } from '../../../shared/custom-pagination/custom-pagination.component';
import { FormsModule } from '@angular/forms';

import { AppState } from '../../../store';
import { StockTransfer, StockTransferActions } from '../../../store/stock-transfer';
import {
  selectAllStockTransfers,
  selectStockTransfersLoading,
  selectStockTransfersError,
  selectStockTransfersTotalCount,
  selectSelectedStockTransfer,
} from '../../../store/stock-transfer/stock-transfer.selectors';
import { ConfirmDialogService } from '../../../core/service/swal/confirm-dialog.service';
import { AddStockTransferComponent } from './add-stock-transfer/add-stock-transfer.component';

interface data {
  value: string;
}

@Component({
    selector: 'app-stock-transfer',
    templateUrl: './stock-transfer.component.html',
    styleUrl: './stock-transfer.component.scss',
    standalone: true,
    imports: [CommonModule,MatSortModule,MatTableModule,MatSelectModule,CustomPaginationComponent,FormsModule,NgxEditorModule]
})
export class StockTransferComponent implements OnInit, OnDestroy {
  private store = inject(Store<AppState>);
  private sidebar = inject(SidebarService);
  private modalService = inject(BsModalService);
  private confirmDialog = inject(ConfirmDialogService);
  private pagination = inject(PaginationService);

  // Observables from store
  transfers$: Observable<StockTransfer[]> = this.store.select(selectAllStockTransfers);
  loading$: Observable<boolean> = this.store.select(selectStockTransfersLoading);
  error$: Observable<string | null> = this.store.select(selectStockTransfersError);
  totalCount$: Observable<number> = this.store.select(selectStockTransfersTotalCount);
  selectedTransfer$: Observable<StockTransfer | null | undefined> = this.store.select(selectSelectedStockTransfer);

  initChecked = false;
  public routes = routes;
  public tableData: StockTransfer[] = [];
  public outgoingTransfers: StockTransfer[] = [];
  public incomingTransfers: StockTransfer[] = [];
  public pageSize = 10;
  public serialNumberArray: number[] = [];
  public totalData = 0;
  showFilter = false;
  dataSource!: MatTableDataSource<StockTransfer>;
  public searchDataValue = '';
  public row = true;
  public filter = false;
  isCollapsed = false;
  activeTab: 'outgoing' | 'incoming' = 'outgoing';
  statusOptions = ['draft', 'saved', 'dispatch', 'accepted'];

  editor!: Editor;
  toolbar: Toolbar = [
    ['bold', 'italic', 'format_clear'],
    ['underline', 'strike'],
    [{ heading: ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'] }],
    ['image'],
    ['link'],
  ];

  modalRef?: BsModalRef;

  constructor() {}

  ngOnInit(): void {
    this.editor = new Editor();
    this.loadTransfers();
    this.subscribeToStore();
  }

  ngOnDestroy(): void {
    this.editor.destroy();
  }

  private loadTransfers(): void {
    this.store.dispatch(StockTransferActions.loadStockTransfers({ limit: 100 }));
  }

  private subscribeToStore(): void {
    this.transfers$.subscribe((transfers) => {
      this.tableData = transfers;
      this.outgoingTransfers = transfers.filter(t => t.transferType === 'outgoing');
      this.incomingTransfers = transfers.filter(t => t.transferType === 'incoming');
      this.updateTableData();
    });
  }

  private updateTableData(): void {
    const displayData = this.activeTab === 'outgoing' ? this.outgoingTransfers : this.incomingTransfers;
    this.totalData = displayData.length;
    this.dataSource = new MatTableDataSource<StockTransfer>(displayData);
    this.row = displayData.length > 0;
  }

  switchTab(tab: 'outgoing' | 'incoming'): void {
    this.activeTab = tab;
    this.updateTableData();
  }

  openAddModal(): void {
    const initialState = { isEditMode: false, transferType: this.activeTab };
    this.modalRef = this.modalService.show(AddStockTransferComponent, {
      initialState,
      class: 'modal-lg',
      backdrop: 'static',
      keyboard: false,
    });
  }

  openEditModal(transfer: StockTransfer): void {
    const initialState = { isEditMode: true, transferData: transfer };
    this.modalRef = this.modalService.show(AddStockTransferComponent, {
      initialState,
      class: 'modal-xl',
      backdrop: 'static',
      keyboard: false,
    });
  }

  deleteTransfer(transfer: StockTransfer): void {
    this.confirmDialog.confirmDelete().then((result) => {
      if (result) {
        this.store.dispatch(StockTransferActions.deleteStockTransfer({ id: transfer.id }));
      }
    });
  }

  updateTransferStatus(transfer: StockTransfer, newStatus: string): void {
    this.store.dispatch(
      StockTransferActions.updateStockTransfer({
        id: transfer.id,
        changes: { status: newStatus as any },
      })
    );
  }

  getStatusBadgeClass(status: string): string {
    const statusClasses: { [key: string]: string } = {
      'draft': 'badge bg-secondary',
      'saved': 'badge bg-info',
      'dispatch': 'badge bg-warning',
      'accepted': 'badge bg-success',
    };
    return statusClasses[status] || 'badge bg-light';
  }

  public sortData(sort: Sort) {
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
    this.store.dispatch(StockTransferActions.searchStockTransfers({ query: this.searchDataValue }));
  }

  openFilter(): void {
    this.filter = !this.filter;
  }

  toggleCollapse(): void {
    this.sidebar.toggleCollapse();
    this.isCollapsed = !this.isCollapsed;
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
}
