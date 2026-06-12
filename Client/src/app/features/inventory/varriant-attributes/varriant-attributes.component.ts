import { MatSortModule, Sort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import {COMMA, ENTER} from '@angular/cdk/keycodes';
import {MatChipEditedEvent, MatChipInputEvent} from '@angular/material/chips';
import { TagInputModule } from 'ngx-chips';

import { CustomPaginationComponent } from '../../../shared/custom-pagination/custom-pagination.component';
import { SidebarService, routes } from '../../../core/core.index';
import { AppState } from '../../../store';
import { ConfirmDialogService } from '../../../core/service/swal/confirm-dialog.service';
import { variantAttributes } from '../../../shared/model/page.model';
import { AddVariantAttributeComponent } from './add-variant-attribute/add-variant-attribute.component';

export interface Fruit {
  name: string;
}

@Component({
    selector: 'app-varriant-attributes',
    templateUrl: './varriant-attributes.component.html',
    styleUrls: ['./varriant-attributes.component.scss'],
    standalone: true,
    imports: [TagInputModule, CustomPaginationComponent, FormsModule, ReactiveFormsModule, MatSortModule, CommonModule]
})
export class VarriantAttributesComponent implements OnInit {
  private sidebar = inject(SidebarService);
  private modalService = inject(BsModalService);
  private confirmDialog = inject(ConfirmDialogService);

  initChecked = false;
  selectedValue1 = '';
  selectedValue2 = '';
  selectedValue3 = '';
  tags = ['PointOfSale', 'RetailTech', 'POSIntegration'];
  public routes = routes;
  
  // pagination variables
  public tableData: Array<variantAttributes> = [];
  public pageSize = 10;
  public serialNumberArray: Array<number> = [];
  public totalData = 0;
  showFilter = false;
  dataSource!: MatTableDataSource<variantAttributes>;
  public searchDataValue = '';
  public row = true;

  public filter = false;
  isCollapsed = false;
  modalRef?: BsModalRef;

  addOnBlur = true;
  readonly separatorKeysCodes = [ENTER, COMMA] as const;
  fruits: Fruit[] = [{name: 'S'}, {name: 'M'}, {name: 'XL'}];

  ngOnInit(): void {
    this.loadVariantAttributes();
    this.subscribeToStore();
  }

  private loadVariantAttributes(): void {
    // Load variant attributes from store or API
  }

  private subscribeToStore(): void {
    // Subscribe to store for variant attributes data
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

  add(event: MatChipInputEvent): void {
    const value = (event.value || '').trim();
    if (value) {
      this.fruits.push({ name: value });
    }
    event.chipInput?.clear();
  }

  remove(fruit: Fruit): void {
    const index = this.fruits.indexOf(fruit);
    if (index >= 0) {
      this.fruits.splice(index, 1);
    }
  }

  edit(fruit: Fruit, event: MatChipEditedEvent): void {
    const value = event.value.trim();
    if (!value) {
      this.remove(fruit);
      return;
    }
    const index = this.fruits.indexOf(fruit);
    if (index >= 0) {
      this.fruits[index].name = value;
    }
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

  addVariantAttribute(): void {
    this.modalRef = this.modalService.show(AddVariantAttributeComponent, {
      class: 'modal-dialog-centered',
      backdrop: 'static',
      keyboard: false,
    });
  }

  onEditVariantAttribute(attribute: variantAttributes): void {
    this.modalRef = this.modalService.show(AddVariantAttributeComponent, {
      class: 'modal-dialog-centered',
      backdrop: 'static',
      keyboard: false,
    });
    this.modalRef.content.setEditingVariantAttribute(attribute);
  }

  onDeleteVariantAttribute(attribute: variantAttributes): void {
    this.confirmDialog.confirmDelete(`Are you sure you want to delete this variant attribute?`).then((result: boolean) => {
      if (result) {
        // Dispatch delete action to store
      }
    });
  }

  refreshData(): void {
    this.loadVariantAttributes();
  }
}
