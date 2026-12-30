import { Injectable, inject, signal } from '@angular/core';
import { HttpClient, HttpInterceptorFn } from '@angular/common/http';
import { tap, expand, reduce, EMPTY } from 'rxjs';
export interface Student {
  studentId: number;
  studentName: string;
  rollNumber: string;
  email: string;
  department: string;
  gender: string;
  marks: number;
  address?: { city: string };
  courses?: string[];
  city?: string;
}
interface Page {
  content: Student[];
  last: boolean;
  number: number;
}
interface Login {
  token: string;
  role: string;
  username: string;
}
@Injectable({ providedIn: 'root' })
export class StudentService {
  private http = inject(HttpClient);
  user = signal<Login | null>(null);
  login(username: string, password: string) {
    return this.http
      .post<Login>('/api/auth/login', { username, password })
      .pipe(tap((data) => this.user.set(data)));
  }
  getStudents() {
    const page = (i: number) => this.http.get<Page>('/api/students?size=100&page=' + i);
    return page(0).pipe(
      expand((p) => (p.last ? EMPTY : page(p.number + 1))),
      reduce((rows, p) => rows.concat(p.content), [] as Student[]),
    );
  }
  getStudentById(id: number) {
    return this.http.get<Student>('/api/students/' + id);
  }
  addStudent(data: Partial<Student>) {
    return this.http.post<Student>('/api/students', data);
  }
  updateStudent(id: number, data: Partial<Student>) {
    return this.http.put<Student>('/api/students/' + id, data);
  }
  deleteStudent(id: number) {
    return this.http.delete<void>('/api/students/' + id);
  }
}
export const bearer: HttpInterceptorFn = (req, next) => {
  const token = inject(StudentService).user()?.token;
  return next(
    token && req.url.startsWith('/api/')
      ? req.clone({ setHeaders: { Authorization: 'Bearer ' + token } })
      : req,
  );
};
