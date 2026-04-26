import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../servies/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css'
})
export class RegisterComponent implements OnInit {
  userData = {
    username: '',
    email: '',
    password: ''
  };

  returnUrl: string | null = null;

  private authService = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  ngOnInit() {
    this.returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
  }

  onRegister() {
    if (this.userData.email && this.userData.password) {
      const ok = this.authService.register(this.userData);
      if (!ok) return;
      this.router.navigate(['/Login'], {
        queryParams: {
          email: this.userData.email,
          returnUrl: this.returnUrl || undefined,
        }
      });
    }
  }
}
