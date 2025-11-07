import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UserGrantpermissionComponent } from './user-grantpermission.component';

describe('UserGrantpermissionComponent', () => {
  let component: UserGrantpermissionComponent;
  let fixture: ComponentFixture<UserGrantpermissionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [UserGrantpermissionComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(UserGrantpermissionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
