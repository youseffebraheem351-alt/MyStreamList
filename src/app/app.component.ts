import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from '../commpenets/navbar/navbar.component';
import { FooterComponent } from '../commpenets/footer/footer.component';
import { ToastService } from '../servies/toast.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, NavbarComponent, FooterComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  toastService = inject(ToastService);
  title = 'Dripstore';
}
