import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ManageExpenseListComponent } from './manage-expense-list.component';

describe('ManageExpenseListComponent', () => {
  let component: ManageExpenseListComponent;
  let fixture: ComponentFixture<ManageExpenseListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ManageExpenseListComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ManageExpenseListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
