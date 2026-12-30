import { Component, inject } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { RouterLink, RouterOutlet, Router, provideRouter } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatButtonModule } from '@angular/material/button';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { StudentComponent, Profile } from './app/dashboard';
import { Registration } from './app/forms';
import { StudentService, bearer } from './app/student.service';

@Component({
  selector: 'app-header',
  imports: [MatToolbarModule],
  template: '<mat-toolbar>Campus Desk · Angular</mat-toolbar>',
})
class Header {}
@Component({ selector: 'app-footer', template: '<footer>WTN · Student Management System</footer>' })
class Footer {}
@Component({
  imports: [CommonModule, RouterLink, MatButtonModule],
  template: ` <h1>Welcome, {{ svc.user()?.username }}</h1>
    <section>
      <p>Open the dashboard to view student profiles and filter by department.</p>
      <a mat-flat-button routerLink="/students">Student dashboard</a>
    </section>
    <details>
      <summary>Directive and pipe examples</summary>
      <p>Sample fee · {{ 1500 | currency: 'INR' }}</p>
      <p *ngFor="let dept of ['CSE', 'ECE', 'IT']">{{ dept | lowercase }}</p>
      <div [ngSwitch]="svc.user()?.role">
        <p *ngSwitchCase="'ADMIN'">You can edit records.</p>
        <p *ngSwitchDefault>Read-only student list.</p>
      </div>
    </details>`,
})
class Home {
  svc = inject(StudentService);
}
@Component({
  selector: 'app-root',
  imports: [
    RouterOutlet,
    RouterLink,
    Header,
    Footer,
    MatSidenavModule,
    MatButtonModule,
    FormsModule,
  ],
  template: ` <app-header />
    @if (svc.user(); as user) {
      <mat-sidenav-container
        ><mat-sidenav mode="side" opened>
          <nav>
            <a routerLink="/home">Home</a><a routerLink="/students">Students</a>
            @if (user.role === 'ADMIN') {
              <a routerLink="/add-student">Register</a>
            }
            <button mat-button (click)="logout()">Sign out</button>
          </nav></mat-sidenav
        >
        <mat-sidenav-content
          ><main><router-outlet /><app-footer /></main></mat-sidenav-content
      ></mat-sidenav-container>
    } @else {
      <section class="login">
        <h1>Sign in</h1>
        <form (ngSubmit)="login()">
          <label>Username<input name="username" [(ngModel)]="username" required /></label>
          <label
            >Password<input type="password" name="password" [(ngModel)]="password" required
          /></label>
          <button mat-flat-button>Sign in</button>
          <p role="alert">{{ error }}</p>
        </form>
      </section>
    }`,
})
class App {
  svc = inject(StudentService);
  router = inject(Router);
  username = '';
  password = '';
  error = '';
  login() {
    this.svc.login(this.username, this.password).subscribe({
      next: () => {
        this.password = '';
        this.error = '';
        this.router.navigate(['/students']);
      },
      error: () => (this.error = 'Sign in failed. Check credentials and API connection.'),
    });
  }
  logout() {
    this.svc.user.set(null);
    this.router.navigate(['/home']);
  }
}
const admin = () =>
  inject(StudentService).user()?.role === 'ADMIN' || inject(Router).parseUrl('/students');
bootstrapApplication(App, {
  providers: [
    provideAnimationsAsync(),
    provideHttpClient(withInterceptors([bearer])),
    provideRouter([
      { path: 'home', component: Home },
      { path: 'students', component: StudentComponent },
      { path: 'students/:id/edit', component: Registration, canActivate: [admin] },
      { path: 'students/:id', component: Profile },
      { path: 'add-student', component: Registration, canActivate: [admin] },
      { path: '**', redirectTo: 'home' },
    ]),
  ],
}).catch(console.error);
