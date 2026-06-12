import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GrnProductComponent } from './grn-product.component';

describe('GrnProductComponent', () => {
  let component: GrnProductComponent;
  let fixture: ComponentFixture<GrnProductComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GrnProductComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GrnProductComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
