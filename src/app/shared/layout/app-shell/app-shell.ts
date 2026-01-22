import { Component, inject } from '@angular/core';
import { RouterOutlet, RouterLink } from '@angular/router';
import { Auth } from '../../../core/services/auth';

@Component({
  standalone: true,
  selector: 'app-shell',
  imports: [RouterOutlet, RouterLink],
  templateUrl: './app-shell.html',
})
export class AppShell {
  auth = inject(Auth);

  logout() {
    this.auth.logout();
  }
}
