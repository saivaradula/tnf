import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SideListActionsComponent } from './side-list-actions.component';

describe('SideListActionsComponent', () => {
  let component: SideListActionsComponent;
  let fixture: ComponentFixture<SideListActionsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SideListActionsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(SideListActionsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
