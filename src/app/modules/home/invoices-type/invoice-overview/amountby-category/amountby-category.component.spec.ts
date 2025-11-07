import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AmountbyCategoryComponent } from './amountby-category.component';

describe('AmountbyCategoryComponent', () => {
  let component: AmountbyCategoryComponent;
  let fixture: ComponentFixture<AmountbyCategoryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AmountbyCategoryComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(AmountbyCategoryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
