import { Injectable } from '@angular/core';
import { Category } from '../../../store/categories/categories.model';
import { LocalCategory, CreateLocalCategoryRequest, UpdateLocalCategoryRequest } from '../../../store/categories/local-category.model';

/**
 * Service to map between LocalAgent DTOs and frontend Category model
 */
@Injectable({
  providedIn: 'root'
})
export class CategoryMapperService {

  /**
   * Map LocalAgent category to frontend Category model
   */
  toCategory(localCategory: LocalCategory): Category {
    return {
      id: localCategory.serverId.toString(),
      name: localCategory.name,
      slug: localCategory.slug,
      description: localCategory.description,
      imageUrl: localCategory.imageUrl,
      parentCategoryId: localCategory.parentCategoryId?.toString(),
      parentCategoryName: localCategory.parentCategoryName,
      status: localCategory.isActive ? 'active' : 'inactive',
      createdAt: localCategory.createdAt,
      shortCode: localCategory.shortCode,
      fullCode: localCategory.fullCode,
      branches: this.splitCsv(localCategory.branch),
      botKotPotEtc: this.splitCsv(localCategory.printType),
      showInMainMenu: localCategory.isMainMenu,
      excludeFromServiceCharge: localCategory.isExcludeCharge,
    };
  }

  /**
   * Map array of LocalAgent categories to frontend Category array
   */
  toCategories(localCategories: LocalCategory[]): Category[] {
    return localCategories.map(c => this.toCategory(c));
  }

  /**
   * Map frontend Category to LocalAgent CreateCategoryRequest
   */
  toCreateRequest(category: Partial<Category>): CreateLocalCategoryRequest {
    return {
      name: category.name || 'New Category',
      slug: category.slug || this.generateSlug(category.name || 'new-category'),
      description: category.description,
      imageUrl: category.imageUrl,
      parentCategoryId: category.parentCategoryId ? parseInt(category.parentCategoryId, 10) : undefined,
      shortCode: category.shortCode != null ? String(category.shortCode) : undefined,
      fullCode: category.fullCode != null ? String(category.fullCode) : undefined,
      branch: this.joinCsv(category.branches),
      printType: this.joinCsv(category.botKotPotEtc),
      isActive: category.status === undefined ? undefined : category.status === 'active',
      isMainMenu: category.showInMainMenu,
      isExcludeCharge: category.excludeFromServiceCharge,
    };
  }

  /**
   * Map frontend Category changes to LocalAgent UpdateCategoryRequest
   */
  toUpdateRequest(changes: Partial<Category>): UpdateLocalCategoryRequest {
    const request: UpdateLocalCategoryRequest = {};

    if (changes.name !== undefined) request.name = changes.name;
    if (changes.slug !== undefined) request.slug = changes.slug;
    if (changes.description !== undefined) request.description = changes.description;
    if (changes.imageUrl !== undefined) request.imageUrl = changes.imageUrl;
    if (changes.parentCategoryId !== undefined) {
      request.parentCategoryId = changes.parentCategoryId ? parseInt(changes.parentCategoryId, 10) : undefined;
    }
    if (changes.status !== undefined) request.isActive = changes.status === 'active';
    if (changes.shortCode !== undefined) {
      request.shortCode = changes.shortCode != null ? String(changes.shortCode) : '';
    }
    if (changes.fullCode !== undefined) {
      request.fullCode = changes.fullCode != null ? String(changes.fullCode) : '';
    }
    if (changes.branches !== undefined) {
      request.branch = changes.branches.length ? this.joinCsv(changes.branches)! : '';
    }
    if (changes.botKotPotEtc !== undefined) {
      request.printType = changes.botKotPotEtc.length ? this.joinCsv(changes.botKotPotEtc)! : '';
    }
    if (changes.showInMainMenu !== undefined) request.isMainMenu = changes.showInMainMenu;
    if (changes.excludeFromServiceCharge !== undefined) {
      request.isExcludeCharge = changes.excludeFromServiceCharge;
    }

    return request;
  }

  /**
   * Generate a URL-friendly slug from a name
   */
  private generateSlug(name: string): string {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }

  private joinCsv(values?: string[] | null): string | undefined {
    if (!values?.length) return undefined;
    const s = values.filter(Boolean).join(',');
    return s || undefined;
  }

  private splitCsv(value?: string | null): string[] | undefined {
    if (value == null || value === '') return undefined;
    const parts = value.split(',').map((p) => p.trim()).filter(Boolean);
    return parts.length ? parts : undefined;
  }
}
