import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EstimatesSettingsComponent } from './estimates-settings.component';

describe('EstimatesSettingsComponent', () => {
  let component: EstimatesSettingsComponent;
  let fixture: ComponentFixture<EstimatesSettingsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [EstimatesSettingsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(EstimatesSettingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
