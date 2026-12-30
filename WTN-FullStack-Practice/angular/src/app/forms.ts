import { Component, inject } from '@angular/core';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators, NgForm } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { Student, StudentService } from './student.service';

@Component({
  imports: [
    FormsModule,
    ReactiveFormsModule,
    RouterLink,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
  ],
  templateUrl: './forms.html',
})
export class Registration {
  svc = inject(StudentService);
  router = inject(Router);
  id = Number(inject(ActivatedRoute).snapshot.paramMap.get('id'));
  original?: Student;
  error = '';
  busy = false;
  template = false;
  entry = { studentName: '', email: '', rollNumber: '', department: '', gender: '', marks: 0 };
  form = inject(FormBuilder).nonNullable.group({
    studentName: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    rollNumber: ['', [Validators.required, Validators.pattern(/^[A-Za-z0-9-]{2,20}$/)]],
    department: ['', Validators.required],
    gender: ['', Validators.required],
    marks: [0, [Validators.required, Validators.min(0), Validators.max(100)]],
  });
  ngOnInit() {
    if (this.id)
      this.svc.getStudentById(this.id).subscribe({
        next: (s) => {
          this.original = s;
          this.form.patchValue(s);
        },
        error: () => (this.error = 'Could not load student.'),
      });
  }
  save(f?: NgForm) {
    if (f ? f.invalid : this.form.invalid) {
      this.error = 'Correct the required fields before saving.';
      return;
    }
    this.busy = true;
    const data: Partial<Student> = {
      ...(f ? this.entry : this.form.getRawValue()),
      city: this.original?.address?.city,
      courses: this.original?.courses,
    };
    const action = this.id ? this.svc.updateStudent(this.id, data) : this.svc.addStudent(data);
    action.subscribe({
      next: (row) => this.router.navigate(['/students', row.studentId]),
      error: (e) => {
        this.busy = false;
        this.error = e.error?.message || 'Could not save student.';
      },
    });
  }
}
