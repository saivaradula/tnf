import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ManageDemoDataComponent } from './manage-demo-data.component';

describe('ManageDemoDataComponent', () => {
  let component: ManageDemoDataComponent;
  let fixture: ComponentFixture<ManageDemoDataComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ManageDemoDataComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ManageDemoDataComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
