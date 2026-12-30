import {
  Component,
  inject,
  Input,
  Output,
  EventEmitter,
  SimpleChanges,
  ViewChild,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { Subscription } from 'rxjs';
import { StudentService, Student } from './student.service';

@Component({
  selector: 'student-card',
  imports: [CommonModule, MatButtonModule],
  template: ` <button
    class="card"
    (click)="selected.emit(student)"
    [ngClass]="{ strong: student.marks >= 85 }"
    [title]="student.email"
  >
    <b>{{ student.studentName | uppercase }}</b>
    <span>{{ student.department }} · {{ student.marks | number: '1.0-1' }} / 100</span>
    <span [ngStyle]="{ color: student.marks >= 40 ? '#006c59' : '#a21f38' }">
      @switch (student.marks >= 40) {
        @case (true) {
          Pass
        }
        @default {
          Fail
        }
      }
    </span>
  </button>`,
})
export class StudentCard {
  @Input({ required: true }) student!: Student;
  @Output() selected = new EventEmitter<Student>();
  ngOnChanges(changes: SimpleChanges) {
    console.log('Updated input', changes['student'].currentValue.studentId);
  }
}
@Component({
  imports: [MatDialogModule, MatButtonModule],
  template: ` <h2 mat-dialog-title>Delete student?</h2>
    <mat-dialog-content>This removes the student record.</mat-dialog-content>
    <mat-dialog-actions
      ><button mat-button mat-dialog-close>Cancel</button
      ><button mat-flat-button [mat-dialog-close]="true">Delete</button></mat-dialog-actions
    >`,
})
class ConfirmDelete {}
@Component({
  imports: [
    CommonModule,
    RouterLink,
    FormsModule,
    MatTableModule,
    MatSortModule,
    MatPaginatorModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    StudentCard,
  ],
  templateUrl: './dashboard.html',
})
export class StudentComponent {
  svc = inject(StudentService);
  dialog = inject(MatDialog);
  table = new MatTableDataSource<Student>([]);
  cols = ['studentId', 'studentName', 'department', 'marks', 'actions'];
  @ViewChild(MatSort) sort!: MatSort;
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  selected?: Student;
  filter = '';
  loading = true;
  error = '';
  stamp = new Date();
  subscriptions = new Subscription();
  ngOnInit() {
    this.load();
    console.log('Dashboard initialised');
  }
  load() {
    this.loading = true;
    this.error = '';
    this.subscriptions.add(
      this.svc.getStudents().subscribe({
        next: (rows) => {
          this.table.data = rows;
          this.loading = false;
          this.applyFilter();
        },
        error: () => {
          this.error = 'Could not load students. Check the API or sign in again.';
          this.loading = false;
        },
      }),
    );
  }
  applyFilter() {
    this.table.filterPredicate = (s, q) => s.department.toLowerCase().includes(q);
    this.table.filter = this.filter.toLowerCase().trim();
    this.paginator?.firstPage();
  }
  delete(s: Student) {
    this.dialog
      .open(ConfirmDelete)
      .afterClosed()
      .subscribe((approved) => {
        if (approved)
          this.svc.deleteStudent(s.studentId).subscribe({
            next: () => {
              this.selected = undefined;
              this.load();
            },
            error: () => (this.error = 'Delete failed.'),
          });
      });
  }
  ngDoCheck() {
    console.debug('Checking the student dashboard');
  }
  ngAfterContentInit() {
    console.log('Projected content initialised');
  }
  ngAfterContentChecked() {
    console.debug('Projected content checked');
  }
  ngAfterViewInit() {
    this.table.sort = this.sort;
    this.table.paginator = this.paginator;
    console.log('Table ready');
  }
  ngAfterViewChecked() {
    console.debug('View checked');
  }
  ngOnDestroy() {
    this.subscriptions.unsubscribe();
    console.log('Dashboard destroyed');
  }
}
@Component({
  imports: [CommonModule, RouterLink, MatButtonModule],
  template: ` <a routerLink="/students">← Student list</a>
    @if (student; as s) {
      <h1>{{ s.studentName }}</h1>
      <section>
        <p>{{ s.rollNumber }} · {{ s.department }} · {{ s.marks }} marks</p>
        <p>{{ s.email | lowercase }}</p>
        <p>Gender · {{ s.gender }}</p>
        <p>Courses · {{ s.courses?.join(', ') }}</p>
        @if (svc.user()?.role === 'ADMIN') {
          <a mat-flat-button [routerLink]="['/students', s.studentId, 'edit']">Edit student</a>
        }
      </section>
    } @else {
      <p>{{ message }}</p>
    }`,
})
export class Profile {
  svc = inject(StudentService);
  student?: Student;
  message = 'Loading…';
  id = Number(inject(ActivatedRoute).snapshot.paramMap.get('id'));
  ngOnInit() {
    this.svc
      .getStudentById(this.id)
      .subscribe({
        next: (s) => (this.student = s),
        error: () => (this.message = 'Student unavailable.'),
      });
  }
}
