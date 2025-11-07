import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ImportSalesTeamComponent } from './import-sales-team.component';

describe('ImportSalesTeamComponent', () => {
  let component: ImportSalesTeamComponent;
  let fixture: ComponentFixture<ImportSalesTeamComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ImportSalesTeamComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ImportSalesTeamComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
