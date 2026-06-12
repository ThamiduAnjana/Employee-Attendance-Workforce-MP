import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Pos8Component } from './pos-8.component';

describe('Pos8Component', () => {
  let component: Pos8Component;
  let fixture: ComponentFixture<Pos8Component>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Pos8Component]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Pos8Component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
