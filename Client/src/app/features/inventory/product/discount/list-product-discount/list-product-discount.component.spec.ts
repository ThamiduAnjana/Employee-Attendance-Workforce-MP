import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ListProductDiscountComponent } from './list-product-discount.component';

describe('ListProductDiscountComponent', () => {
  let component: ListProductDiscountComponent;
  let fixture: ComponentFixture<ListProductDiscountComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ListProductDiscountComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ListProductDiscountComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
