import { Component, OnInit, inject } from '@angular/core';
import { Sort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { Router } from '@angular/router';
import {
  routes,
  DataService,
  SidebarService,
  pageSelection,
  apiResultFormat,
} from '../../../core/core.index'; 
import { manageStocks } from '../../../shared/model/page.model';
import { PaginationService, tablePageSize } from '../../../shared/custom-pagination/pagination.service';
import { CommonModule } from '@angular/common';
import { MatSortModule } from '@angular/material/sort';
import { MatTableModule } from '@angular/material/table';
import { MatSelectModule } from '@angular/material/select';
import { CustomPaginationComponent } from '../../../shared/custom-pagination/custom-pagination.component';
import { FormsModule } from '@angular/forms';

interface data {
  value: string;
}

@Component({
    selector: 'app-manage-stocks',
    templateUrl: './manage-stocks.component.html',
    styleUrl: './manage-stocks.component.scss',
    standalone: true,
    imports: [CommonModule,MatSortModule,MatTableModule,MatSelectModule,CustomPaginationComponent,FormsModule]
})
export class ManageStocksComponent implements OnInit {
  private sidebar = inject(SidebarService);
  
  initChecked = false;
  public cartValue = [2,2];

  public addPos(i: number): void {
    this.cartValue[i]++;
  }
  public reducePos(i: number): void {
    this.cartValue[i]--;
  }
  
  public routes = routes;
  // pagination variables
  public tableData: Array<manageStocks> = [];
  private fullTableData: Array<manageStocks> = [];
  public pageSize = 10;
  public serialNumberArray: Array<number> = [];
  public totalData = 0;
  showFilter = false;
  dataSource!: MatTableDataSource<manageStocks>;
  public searchDataValue = '';
  public row = true;
  isCollapsed = false;

  // Filters (Branch, Warehouse)
  selectedBranch = '';
  selectedWarehouse = '';
  branchOptions: string[] = ['Main Branch', 'North Branch', 'South Branch'];
  warehouseOptions: string[] = ['Main Warehouse', 'Warehouse A', 'Warehouse B'];

  constructor(
    private data: DataService,
    private pagination: PaginationService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.data.getDataTable().subscribe((apiRes: apiResultFormat) => {
      this.totalData = apiRes.totalData;
      this.pagination.tablePageSize.subscribe((res: tablePageSize) => {
        if (this.router.url == this.routes.manageStocks) {
          this.getTableData({ skip: res.skip, limit: this.totalData  });
          this.pageSize = res.pageSize;
        }
      });
    });
  }

  private getTableData(pageOption: pageSelection): void {
    this.data.getManageStocks().subscribe((apiRes: apiResultFormat) => {
      this.fullTableData = [];
      this.serialNumberArray = [];
      this.totalData = apiRes.totalData;
      apiRes.data.map((res: manageStocks, index: number) => {
        const serialNumber = index + 1;
        if (index >= pageOption.skip && serialNumber <= pageOption.limit) {
          res.sNo = serialNumber;
          this.fullTableData.push(res);
          this.serialNumberArray.push(serialNumber);
        }
      });
      this.applyFilters();
    });
  }

  private applyFilters(): void {
    let list = this.fullTableData.slice();
    
    // Branch filter
    if (this.selectedBranch) {
      list = list.filter(row => (row as any).branch === this.selectedBranch);
    }
    
    // Warehouse filter
    if (this.selectedWarehouse) {
      list = list.filter(row => (row as any).warehouse === this.selectedWarehouse);
    }
    
    this.tableData = list;
    this.totalData = this.tableData.length;
    this.dataSource = new MatTableDataSource<manageStocks>(this.tableData);
    this.row = this.tableData.length > 0;
    this.pagination.calculatePageSize.next({
      totalData: this.totalData,
      pageSize: this.pageSize,
      tableData: this.tableData,
      serialNumberArray: this.tableData.map((_, i) => i + 1),
    });
  }

  setFilter(filterName: 'branch' | 'warehouse', value: string): void {
    if (filterName === 'branch') this.selectedBranch = value;
    if (filterName === 'warehouse') this.selectedWarehouse = value;
    this.applyFilters();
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
    this.dataSource.filter = this.searchDataValue;
    this.tableData = this.dataSource.filteredData;
    this.row = this.tableData.length > 0;
  
    if (this.searchDataValue !== '') {
      // Handle filtered data
      this.pagination.calculatePageSize.next({
        totalData: this.tableData.length,
        pageSize: this.pageSize,
        tableData: this.tableData,
        serialNumberArray: this.tableData.map((_, i) => i + 1), // Generates serials like [1, 2, 3...]
      });
    } else {
      // Handle reset to full data
      this.pagination.calculatePageSize.next({
        totalData: this.totalData,
        pageSize: this.pageSize,
        tableData: this.tableData,
        serialNumberArray: this.serialNumberArray,
      });
    }
  }
  toggleCollapse() {
    this.sidebar.toggleCollapse();
    this.isCollapsed = !this.isCollapsed;
  }

  public filter = false;
  openFilter() {
    this.filter = !this.filter;
  }


  public selectedValue1 = '';
  public selectedValue2 = '';
  public selectedValue3 = '';
  public selectedValue4 = '';
  public selectedValue5 = '';
  public selectedValue6 = '';
  public selectedValue7 = '';
  public selectedValue8 = '';
  public selectedValue9 = '';
  public selectedValue10 = '';

  selectedList1: data[] = [
    { value: 'Sort by Date' },
    { value: 'Newest' },
    { value: 'Oldest' },
  ];
  selectedList2: data[] = [
    { value: 'Choose Warehouse' },
    { value: 'Lobar Handy' },
    { value: 'Quaint Warehouse' },
    { value: 'Traditional Warehouse' },
    { value: 'Cool Warehouse' },
  ];
  selectedList3: data[] = [
    { value: 'Choose Product' },
    { value: 'Nike Jordan' },
    { value: 'Apple Series 5 Watch' },
    { value: 'Amazon Echo Dot' },
    { value: 'Lobar Handy' },
  ];
  selectedList4: data[] = [
    { value: 'Choose Person' },
    { value: 'Steven' },
    { value: 'Gravely' },
  ];
  selectedList5: data[] = [
    { value: 'Choose' },
    { value: 'Lobar Handy' },
    { value: 'Quaint Warehouse' },
  ];
  selectedList6: data[] = [
    { value: 'Choose' },
    { value: 'Selosy' },
    { value: 'Logerro' },
  ];
  selectedList7: data[] = [
    { value: 'Choose' },
    { value: 'Steven' },
    { value: 'Gravely' },
  ];
  selectedList8: data[] = [
    { value: 'Lobar Handy' },
    { value: 'Quaint Warehouse' },
  ];
  selectedList9: data[] = [{ value: 'Selosy' }, { value: 'Logerro' }];
  selectedList10: data[] = [{ value: 'Steven' }, { value: 'Gravely' }];
  showBox = false;
  toggleBox() {
    this.showBox = !this.showBox;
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
}
