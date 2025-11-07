import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ColumnSelectorItemComponent } from './column-selector-item.component';

describe('ColumnSelectorItemComponent', () => {
  let component: ColumnSelectorItemComponent;
  let fixture: ComponentFixture<ColumnSelectorItemComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ColumnSelectorItemComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ColumnSelectorItemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
