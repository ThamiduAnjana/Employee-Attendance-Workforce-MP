import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddProductDiscountComponent } from './add-product-discount.component';

describe('AddProductDiscountComponent', () => {
  let component: AddProductDiscountComponent;
  let fixture: ComponentFixture<AddProductDiscountComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddProductDiscountComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddProductDiscountComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
