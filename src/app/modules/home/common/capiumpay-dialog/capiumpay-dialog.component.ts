import { Component } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';

@Component({
  selector: 'app-capiumpay-dialog',
  templateUrl: './capiumpay-dialog.component.html',
  styleUrls: ['./capiumpay-dialog.component.scss'],
})
export class CapiumpayDialogComponent {
  constructor(public dialogRef: MatDialogRef<CapiumpayDialogComponent>) {}

  onRegisterClick(): void {
    this.dialogRef.close(true);
  }
}
