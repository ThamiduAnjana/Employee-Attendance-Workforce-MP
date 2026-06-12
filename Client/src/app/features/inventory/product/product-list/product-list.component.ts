import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { MatSortModule, Sort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { Router, RouterLink } from '@angular/router';
import { routes, SidebarService, ToastersService } from '../../../../core/core.index';
import { productList } from '../../../../shared/model/page.model';
import { PaginationService } from '../../../../shared/custom-pagination/pagination.service';
import { MatSelectModule } from '@angular/material/select';
import { CustomPaginationComponent } from '../../../../shared/custom-pagination/custom-pagination.component';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Store } from '@ngrx/store';
import { Observable, Subject, takeUntil } from 'rxjs';
import { AppState } from '../../../../store';
import { ProductsActions } from '../../../../store/products/products.actions';
import { selectAllProducts, selectProductsLoading, selectProductsError } from '../../../../store/products/products.selectors';
import { Product } from '../../../../store/products/products.model';
import { BsModalService, BsModalRef } from 'ngx-bootstrap/modal';
import { AddCategoryComponent } from '../../category/add-category/add-category.component';
import { ConfirmDialogService } from '../../../../core/service/swal/confirm-dialog.service';

interface TableProduct extends productList {
  id: string;
}

@Component({
  selector: 'app-product-list',
  templateUrl: './product-list.component.html',
  styleUrl: './product-list.component.scss',
  imports: [MatSelectModule, CustomPaginationComponent, FormsModule, MatSortModule, RouterLink, CommonModule],
})
export class ProductListComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  private toaster = inject(ToastersService);

  initChecked = false;

  public routes = routes;
  public tableData: Array<TableProduct> = [];
  private fullTableData: Array<TableProduct> = [];
  public pageSize = 10;
  public serialNumberArray: Array<number> = [];
  public totalData = 0;
  showFilter = false;
  dataSource!: MatTableDataSource<TableProduct>;
  public searchDataValue = '';
  public row = true;
  isCollapsed = false;

  // Filters (Product Type, Qty, Branch, Warehouse)
  selectedProductType = '';
  selectedQtyFilter: '' | 'less' | 'more' | 'equal' = '';
  selectedBranch = '';
  selectedWarehouse = '';
  branchOptions: string[] = ['Main Branch', 'North Branch', 'South Branch'];
  warehouseOptions: string[] = ['Main Warehouse', 'Warehouse A', 'Warehouse B'];

  get selectedQtyFilterLabel(): string {
    if (this.selectedQtyFilter === 'less') return 'Less Than 0';
    if (this.selectedQtyFilter === 'more') return 'More Than 0';
    if (this.selectedQtyFilter === 'equal') return 'Equal 0';
    return '';
  }

  // Column visibility (show/hide columns)
  columnOptions: { key: string; label: string }[] = [
    { key: 'image', label: 'Image' },
    { key: 'SKU', label: 'SKU' },
    { key: 'product', label: 'Product' },
    { key: 'sortName', label: 'Sort Name' },
    { key: 'category', label: 'Category' },
    { key: 'brand', label: 'Brand' },
    { key: 'price', label: 'Price' },
    { key: 'unit', label: 'Unit' },
    { key: 'qty', label: 'Qty' },
    { key: 'weight', label: 'Weight' },
    { key: 'rackNo', label: 'Rack No' },
    { key: 'branch', label: 'Branch' },
    { key: 'warehouse', label: 'Warehouse' },
    { key: 'productType', label: 'Product Type' },
    { key: 'createdBy', label: 'Created by' },
  ];
  columnVisibility: Record<string, boolean> = {};

  isColumnVisible(key: string): boolean {
    return this.columnVisibility[key] !== false;
  }

  toggleColumn(key: string): void {
    const next = !this.isColumnVisible(key);
    this.columnVisibility = { ...this.columnVisibility, [key]: next };
  }

  get visibleColumnCount(): number {
    return 2 + this.columnOptions.filter(c => this.isColumnVisible(c.key)).length; // checkbox + action + data cols
  }

  // NgRx observables
  products$: Observable<Product[]>;
  isLoading$: Observable<boolean>;
  error$: Observable<string | null>;

  modalRef?: BsModalRef;
  constructor(
    private store: Store<AppState>,
    private pagination: PaginationService,
    private sidebar: SidebarService,
    private modalService: BsModalService,
    private confirmDialog: ConfirmDialogService,
  ) {
    this.products$ = this.store.select(selectAllProducts);
    this.isLoading$ = this.store.select(selectProductsLoading);
    this.error$ = this.store.select(selectProductsError);
  }

  ngOnInit(): void {
    // Load products from LocalAgent
    this.store.dispatch(ProductsActions.loadProducts({}));

    // Subscribe to products and map to table format; use 3 dummy records when store has none
    this.products$.pipe(takeUntil(this.destroy$)).subscribe(products => {
      this.fullTableData = products.length > 0
        ? products.map((p, index) => this.mapProductToTableData(p, index))
        : this.getDummyTableProducts();
      this.applyFilters();
    });
  }

  /** Returns 3 dummy table rows for demo when no products from API/store. */
  private getDummyTableProducts(): TableProduct[] {
    const defaultImg = 'assets/img/products/product-default.png';
    const defaultUserImg = 'assets/img/users/user-default.png';
    return [
      {
        id: 'dummy-1',
        sNo: 1,
        SKU: 'SKU-001',
        product: 'Steel Rod 2m',
        sortName: 'Steel Rod',
        category: 'Building Materials',
        brand: 'Generic',
        price: '$80.00',
        unit: 'Pcs',
        qty: '50',
        weight: '2.5',
        rackNo: 'A-12',
        branch: 'Main Branch',
        warehouse: 'Main Warehouse',
        productType: 'single',
        createdBy: 'Admin',
        img1: defaultImg,
        img2: defaultUserImg,
        isSelected: false,
      },
      {
        id: 'dummy-2',
        sNo: 2,
        SKU: 'SKU-002',
        product: 'PVC Pipe 1/2"',
        sortName: 'PVC Pipe',
        category: 'Plumbing',
        brand: 'Generic',
        price: '$45.00',
        unit: 'Pcs',
        qty: '120',
        weight: '0.8',
        rackNo: 'B-05',
        branch: 'North Branch',
        warehouse: 'Warehouse A',
        productType: 'single',
        createdBy: 'Admin',
        img1: defaultImg,
        img2: defaultUserImg,
        isSelected: false,
      },
      {
        id: 'dummy-3',
        sNo: 3,
        SKU: 'SKU-003',
        product: 'Wire Nuts 22-10 Pack',
        sortName: 'Wire Nuts',
        category: 'Electrical',
        brand: 'Generic',
        price: '$12.00',
        unit: 'Pack',
        qty: '0',
        weight: '—',
        rackNo: 'C-08',
        branch: 'South Branch',
        warehouse: 'Warehouse B',
        productType: 'single',
        createdBy: 'Admin',
        img1: defaultImg,
        img2: defaultUserImg,
        isSelected: false,
      },
    ];
  }

  setFilter(filterName: 'productType' | 'qty' | 'branch' | 'warehouse', value: string): void {
    if (filterName === 'productType') this.selectedProductType = value;
    if (filterName === 'qty') this.selectedQtyFilter = value as '' | 'less' | 'more' | 'equal';
    if (filterName === 'branch') this.selectedBranch = value;
    if (filterName === 'warehouse') this.selectedWarehouse = value;
    this.applyFilters();
  }

  private applyFilters(): void {
    let list = this.fullTableData.slice();
    // Qty filter
    if (this.selectedQtyFilter) {
      list = list.filter(row => {
        const qty = parseFloat(row.qty) || 0;
        if (this.selectedQtyFilter === 'less') return qty < 0;
        if (this.selectedQtyFilter === 'more') return qty > 0;
        if (this.selectedQtyFilter === 'equal') return qty === 0;
        return true;
      });
    }
    this.tableData = list;
    this.totalData = this.tableData.length;
    this.serialNumberArray = this.tableData.map((_, i) => i + 1);
    this.dataSource = new MatTableDataSource<TableProduct>(this.tableData);
    this.row = this.tableData.length > 0;
    this.pagination.calculatePageSize.next({
      totalData: this.totalData,
      pageSize: this.pageSize,
      tableData: this.tableData,
      serialNumberArray: this.serialNumberArray,
    });
  }

  ngOnDestroy(): void {
    document.body.classList.remove('modal-open');
    document.body.style.overflow = '';
    this.destroy$.next();
    this.destroy$.complete();
  }

  private mapProductToTableData(product: Product, index: number): TableProduct {
    const p = product as Product & { sortName?: string; weight?: string; rackNo?: string; branchName?: string; warehouseName?: string; productType?: string };
    return {
      id: product.id,
      sNo: index + 1,
      SKU: product.sku,
      product: product.name,
      sortName: p.sortName ?? '',
      category: product.categoryName || '-',
      brand: product.brandName || '-',
      price: `$${product.price?.toFixed(2) || '0.00'}`,
      unit: product.unitName || '-',
      qty: product.quantity?.toString() || '0',
      weight: p.weight ?? '',
      rackNo: p.rackNo ?? '',
      branch: p.branchName ?? '',
      warehouse: p.warehouseName ?? '',
      productType: p.productType ?? '',
      createdBy: '-',
      img1: product.thumbnail || product.images?.[0] || 'assets/img/products/product-default.png',
      img2: 'assets/img/users/user-default.png',
      isSelected: false,
    };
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

    if (this.searchDataValue) {
      // Dispatch search action to LocalAgent
      this.store.dispatch(ProductsActions.setFilters({ filters: { search: this.searchDataValue } }));
    } else {
      // Clear filters and reload
      this.store.dispatch(ProductsActions.clearFilters());
    }
  }

  toggleCollapse() {
    this.sidebar.toggleCollapse();
    this.isCollapsed = !this.isCollapsed;
  }

  selectAll(initChecked: boolean) {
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

  deleteProduct(id: string): void {
    this.confirmDialog.confirmDelete('You want to delete this product?').then((result) => {
      if (result) {
        this.store.dispatch(ProductsActions.deleteProduct({ id }));
      }
    });
  }

  refreshProducts(): void {
    this.store.dispatch(ProductsActions.loadProducts({}));
  }
}
