import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UserCapacityPermissionComponent } from './user-capacity-permission.component';

describe('UserCapacityPermissionComponent', () => {
  let component: UserCapacityPermissionComponent;
  let fixture: ComponentFixture<UserCapacityPermissionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [UserCapacityPermissionComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(UserCapacityPermissionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
