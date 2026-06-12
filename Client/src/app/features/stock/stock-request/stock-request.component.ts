import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { Sort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';

import { SidebarService, routes } from '../../../core/core.index';
import { PaginationService } from '../../../shared/custom-pagination/pagination.service';
import { CommonModule } from '@angular/common';
import { MatSortModule } from '@angular/material/sort';
import { MatTableModule } from '@angular/material/table';
import { MatSelectModule } from '@angular/material/select';
import { CustomPaginationComponent } from '../../../shared/custom-pagination/custom-pagination.component';
import { FormsModule } from '@angular/forms';

import { AppState } from '../../../store';
import { StockRequest, StockRequestActions } from '../../../store/stock-request';
import { StockTransferActions } from '../../../store/stock-transfer';
import {
  selectAllStockRequests,
  selectStockRequestsLoading,
  selectStockRequestsError,
  selectStockRequestsTotalCount,
  selectSelectedStockRequest,
} from '../../../store/stock-request/stock-request.selectors';
import { ConfirmDialogService } from '../../../core/service/swal/confirm-dialog.service';
import { ToastersService } from '../../../core/service/toastr/toasters.service';
import { AddStockRequestComponent } from './add-stock-request/add-stock-request.component';

@Component({
  selector: 'app-stock-request',
  templateUrl: './stock-request.component.html',
  styleUrl: './stock-request.component.scss',
  standalone: true,
  imports: [CommonModule, MatSortModule, MatTableModule, MatSelectModule, CustomPaginationComponent, FormsModule]
})
export class StockRequestComponent implements OnInit, OnDestroy {
  private store = inject(Store<AppState>);
  private sidebar = inject(SidebarService);
  private modalService = inject(BsModalService);
  private confirmDialog = inject(ConfirmDialogService);
  private pagination = inject(PaginationService);
  private toastr = inject(ToastersService);

  // Observables from store
  requests$: Observable<StockRequest[]> = this.store.select(selectAllStockRequests);
  loading$: Observable<boolean> = this.store.select(selectStockRequestsLoading);
  error$: Observable<string | null> = this.store.select(selectStockRequestsError);
  totalCount$: Observable<number> = this.store.select(selectStockRequestsTotalCount);
  selectedRequest$: Observable<StockRequest | null | undefined> = this.store.select(selectSelectedStockRequest);

  public routes = routes;
  public tableData: StockRequest[] = [];
  public stockRequests: StockRequest[] = [];
  public incomingRequests: StockRequest[] = [];
  public pageSize = 10;
  public serialNumberArray: number[] = [];
  public totalData = 0;
  showFilter = false;
  dataSource!: MatTableDataSource<StockRequest>;
  public searchDataValue = '';
  public row = true;
  public filter = false;
  isCollapsed = false;
  activeTab: 'stock-request' | 'incoming-request' = 'stock-request';
  statusOptions = ['pending', 'approved', 'rejected', 'partially-approved', 'completed'];

  modalRef?: BsModalRef;

  constructor() {}

  ngOnInit(): void {
    this.loadRequests();
    this.subscribeToStore();
  }

  ngOnDestroy(): void {
  }

  private loadRequests(): void {
    this.store.dispatch(StockRequestActions.loadStockRequests({ limit: 100 }));
  }

  private subscribeToStore(): void {
    this.requests$.subscribe((requests) => {
      this.tableData = requests;
      this.stockRequests = requests.filter(r => r.requestType === 'stock-request');
      this.incomingRequests = requests.filter(r => r.requestType === 'incoming-request');
      this.updateTableData();
    });
  }

  private updateTableData(): void {
    const displayData = this.activeTab === 'stock-request' ? this.stockRequests : this.incomingRequests;
    this.totalData = displayData.length;
    this.dataSource = new MatTableDataSource<StockRequest>(displayData);
    this.row = displayData.length > 0;
  }

  switchTab(tab: 'stock-request' | 'incoming-request'): void {
    this.activeTab = tab;
    this.updateTableData();
  }

  openAddModal(): void {
    const initialState = { isEditMode: false, isApprovalMode: false, requestType: this.activeTab };
    this.modalRef = this.modalService.show(AddStockRequestComponent, {
      initialState,
      class: 'modal-lg',
      backdrop: 'static',
      keyboard: false,
    });
  }

  openEditModal(request: StockRequest): void {
    const initialState = { isEditMode: true, isApprovalMode: false, requestData: request };
    this.modalRef = this.modalService.show(AddStockRequestComponent, {
      initialState,
      class: 'modal-lg',
      backdrop: 'static',
      keyboard: false,
    });
  }

  openApprovalModal(request: StockRequest): void {
    const initialState = { isEditMode: false, isApprovalMode: true, requestData: request };
    this.modalRef = this.modalService.show(AddStockRequestComponent, {
      initialState,
      class: 'modal-lg',
      backdrop: 'static',
      keyboard: false,
    });
  }

  deleteRequest(request: StockRequest): void {
    this.confirmDialog.confirmDelete().then((result) => {
      if (result) {
        this.store.dispatch(StockRequestActions.deleteStockRequest({ id: request.id }));
      }
    });
  }

  rejectRequest(request: StockRequest): void {
    this.confirmDialog.confirmDelete('Are you sure you want to reject this request?').then((result) => {
      if (result) {
        this.store.dispatch(
          StockRequestActions.rejectStockRequest({
            id: request.id,
            reason: 'Rejected by user',
          })
        );
      }
    });
  }

  updateRequestStatus(request: StockRequest, newStatus: string): void {
    this.store.dispatch(
      StockRequestActions.updateStockRequest({
        id: request.id,
        changes: { status: newStatus as any },
      })
    );
  }

  getStatusBadgeClass(status: string): string {
    const statusClasses: { [key: string]: string } = {
      'pending': 'badge bg-warning',
      'approved': 'badge bg-success',
      'rejected': 'badge bg-danger',
      'partially-approved': 'badge bg-info',
      'completed': 'badge bg-primary',
    };
    return statusClasses[status] || 'badge bg-light';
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
    this.store.dispatch(StockRequestActions.searchStockRequests({ query: this.searchDataValue }));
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
      this.tableData.forEach((r) => {
        r.isSelected = true;
      });
    } else {
      this.tableData.forEach((r) => {
        r.isSelected = false;
      });
    }
  }

  convertToTransfer(request: StockRequest): void {
    if (request.status !== 'approved' && request.status !== 'partially-approved') {
      this.toastr.showError('Only approved or partially approved requests can be converted to transfers.');
      return;
    }

    this.confirmDialog.confirmDelete('Convert this request to a stock transfer?').then((result) => {
      if (result) {
        const transferData: any = {
          transferType: request.requestType === 'stock-request' ? 'outgoing' : 'incoming',
          transferFromBranch: request.requestFromBranch,
          transferFromWarehouse: request.requestFromWarehouse,
          transferToBranch: request.requestToBranch,
          transferToWarehouse: request.requestToWarehouse,
          reason: request.reason,
          refNumber: `TRF-${request.refNumber}`,
          products: request.products.map((p) => ({
            productSku: p.productSku,
            productName: p.productName,
            batchLot: p.batchLot,
            uom: p.uom,
            qty: p.approvedQty || p.requestedQty,
            cost: p.cost,
            price: p.price,
            priceGroup: p.priceGroup,
          })),
          totalCost: request.totalCost,
          totalPrice: request.totalPrice,
          noOfProducts: request.noOfProducts,
          quantityTransferred: (request.totalApprovedQty || request.totalRequestedQty),
          date: new Date().toISOString().split('T')[0],
          status: 'saved',
        };

        this.store.dispatch(
          StockTransferActions.createStockTransfer({
            transfer: transferData,
          })
        );

        this.toastr.showSuccess(`Stock request "${request.refNumber}" converted to transfer successfully.`);
      }
    });
  }
}
