import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddEstimateBasicInfoComponent } from './add-estimate-basic-info.component';

describe('AddEstimateBasicInfoComponent', () => {
  let component: AddEstimateBasicInfoComponent;
  let fixture: ComponentFixture<AddEstimateBasicInfoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AddEstimateBasicInfoComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(AddEstimateBasicInfoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
