import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatSortModule, Sort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { MatSelectModule } from '@angular/material/select';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';

import { CustomPaginationComponent } from '../../../../shared/custom-pagination/custom-pagination.component';
import { SidebarService, routes } from '../../../../core/core.index';
import { AppState } from '../../../../store';
import { Category, CategoriesActions } from '../../../../store/categories';
import {
  selectAllCategories,
  selectCategoriesLoading,
  selectCategoriesError,
  selectCategoriesTotalCount,
  selectSelectedCategory,
  selectParentCategories,
} from '../../../../store/categories/categories.selectors';
import { AddCategoryComponent } from '../add-category/add-category.component';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { ConfirmDialogService } from '../../../../core/service/swal/confirm-dialog.service';

@Component({
  selector: 'app-category-list',
  templateUrl: './category-list.component.html',
  styleUrls: ['./category-list.component.scss'],
  imports: [
    CommonModule,
    MatSelectModule,
    CustomPaginationComponent,
    FormsModule,
    ReactiveFormsModule,
    MatSortModule,
  ],
})
export class CategoryListComponent implements OnInit {
  private store = inject(Store<AppState>);
  private sidebar = inject(SidebarService);
  private fb = inject(FormBuilder);

  // Observables from store
  categories$: Observable<Category[]> = this.store.select(selectAllCategories);
  loading$: Observable<boolean> = this.store.select(selectCategoriesLoading);
  error$: Observable<string | null> = this.store.select(selectCategoriesError);
  totalCount$: Observable<number> = this.store.select(selectCategoriesTotalCount);
  selectedCategory$: Observable<Category | null | undefined> = this.store.select(selectSelectedCategory);
  parentCategories$: Observable<Category[]> = this.store.select(selectParentCategories);

  // Component state
  initChecked = false;
  public routes = routes;
  public tableData: Category[] = [];
  public pageSize = 10;
  public serialNumberArray: number[] = [];
  public totalData = 0;
  showFilter = false;
  dataSource!: MatTableDataSource<Category>;
  public searchDataValue = '';
  public row = true;

  // Forms
  addCategoryForm!: FormGroup;
  editCategoryForm!: FormGroup;
  selectedCategoryId: string | null = null;

  public filter = false;
  isCollapsed = false;

  // Parent categories for dropdown
  parentCategories: Category[] = [];

  modalRef?: BsModalRef;

  constructor(
    private modalService: BsModalService,
    private confirmDialog: ConfirmDialogService,
  ) { }

  ngOnInit(): void {
    this.initForms();
    this.loadCategories();
    this.subscribeToStore();
  }

  private initForms(): void {
    this.addCategoryForm = this.fb.group({
      name: ['', Validators.required],
      slug: [''],
      description: [''],
      imageUrl: [''],
      parentCategoryId: [''],
      status: [true],
    });

    this.editCategoryForm = this.fb.group({
      name: ['', Validators.required],
      slug: [''],
      description: [''],
      imageUrl: [''],
      parentCategoryId: [''],
      status: [true],
    });

    // Auto-generate slug from name
    this.addCategoryForm.get('name')?.valueChanges.subscribe((name) => {
      if (name && !this.addCategoryForm.get('slug')?.dirty) {
        const slug = this.generateSlug(name);
        this.addCategoryForm.patchValue({ slug }, { emitEvent: false });
      }
    });
  }

  private generateSlug(name: string): string {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }

  private loadCategories(): void {
    this.store.dispatch(CategoriesActions.loadCategories({ limit: 100 }));
  }

  private subscribeToStore(): void {
    this.categories$.subscribe((categories) => {
      this.tableData = categories;
      this.totalData = categories.length;
      this.dataSource = new MatTableDataSource<Category>(this.tableData);
      this.row = this.tableData.length > 0;
    });

    this.parentCategories$.subscribe((categories) => {
      this.parentCategories = categories;
    });

    this.selectedCategory$.subscribe((category) => {
      if (category) {
        this.editCategoryForm.patchValue({
          name: category.name,
          slug: category.slug,
          description: category.description,
          imageUrl: category.imageUrl,
          parentCategoryId: category.parentCategoryId || '',
          status: category.status === 'active',
        });
      }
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
      this.store.dispatch(CategoriesActions.setFilters({ filters: { search: this.searchDataValue } }));
    } else {
      this.store.dispatch(CategoriesActions.clearFilters());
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

  addCategory(category?: Category, isEditing: boolean = false): void {
    this.modalRef = this.modalService.show(AddCategoryComponent, {
      class: 'modal-lg',
      keyboard: false
    });

    // pass data to modal
    this.modalRef.content.category = category;
    this.modalRef.content.isEditing = isEditing;

    // listen result from modal
    this.modalRef.content.onClose.subscribe((result: any) => {
      if (result && result.success) {
        const successMessage = result.isEditing ? 'Category updated successfully!' : 'Category created successfully!';
        console.log(successMessage);
      }
    });
  }

  onEditCategory(category: Category): void {
    this.modalRef = this.modalService.show(AddCategoryComponent, {
      class: 'modal-lg',
      keyboard: false,
    });

    if (this.modalRef.content) {
      this.modalRef.content.setEditingCategory(category);
      this.modalRef.content.onClose.subscribe((result: any) => {
        if (result.success) {
          this.loadCategories();
        }
      });
    }
  }

  onDeleteCategory(category: Category): void {
    this.confirmDialog.confirmDelete('You want to delete this product?').then((result) => {
      if (result) {
        this.store.dispatch(CategoriesActions.deleteCategory({ id: category.id }));
      }
    });
  }

  refreshData(): void {
    this.loadCategories();
  }

  // Filter parent categories to exclude current category being edited
  getAvailableParentCategories(): Category[] {
    if (!this.selectedCategoryId) {
      return this.parentCategories;
    }
    return this.parentCategories.filter(c => c.id !== this.selectedCategoryId);
  }
}
