import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { addIcons } from 'ionicons';
import {
  eye,
  eyeOff,
  mail,
  lockOpen,
  person,
  alertCircle,
} from 'ionicons/icons';

addIcons({
  eye,
  eyeOff,
  mail,
  lockOpen,
  person,
  alertCircle,
});

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule],
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
})
export class LoginPage {
  email = '';
  password = '';
  username = '';
  isLogin = true;
  loading = false;
  error = '';
  showPassword = false;

  constructor(private authService: AuthService, private router: Router) {}

  toggleMode() {
    this.isLogin = !this.isLogin;
    this.error = '';
    this.email = '';
    this.password = '';
    this.username = '';
  }

  submit() {
    if (!this.email || !this.password) {
      this.error = 'Please fill all fields';
      return;
    }

    this.loading = true;
    this.error = '';

    if (this.isLogin) {
      this.authService.login(this.email, this.password).subscribe({
        next: (response: any) => {
          console.log('Login success:', response);
          this.authService.setToken(response.token, response.user);
          this.router.navigate([
            response.user.role === 'admin' ? '/admin' : '/home',
          ]);
          this.loading = false;
        },
        error: (err) => {
          console.error('Login error:', err);
          this.error = err.error?.message || 'Login failed';
          this.loading = false;
        },
      });
    } else {
      if (!this.username) {
        this.error = 'Please fill all fields';
        this.loading = false;
        return;
      }
      this.authService
        .register(this.username, this.email, this.password, 'viewer')
        .subscribe({
          next: (response: any) => {
            this.authService.setToken(response.token, response.user);
            this.router.navigate(['/home']);
            this.loading = false;
          },
          error: (err) => {
            this.error = err.error?.message || 'Registration failed';
            this.loading = false;
          },
        });
    }
  }
}
