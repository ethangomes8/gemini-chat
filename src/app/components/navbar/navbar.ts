import { Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink],
  template: `
    <header class="navbar">
      <div class="navbar-brand">
        <a routerLink="/conversations" class="brand-link">Gemini Chat</a>
      </div>

      <div class="navbar-actions">
        @if (username()) {
          <div class="user-pill">
            <span class="user-label">Utilisateur :</span>
            <span class="user-name">{{ username() }}</span>
          </div>

          <button
            type="button"
            class="nav-btn change-user-btn"
            (click)="onChangeUser()"
            title="Changer d'utilisateur"
          >
            Changer d'utilisateur
          </button>
        }
      </div>
    </header>
  `,
  styleUrl: './navbar.css'
})
export class NavbarComponent {
  readonly username = input<string | null>(null);
  readonly changeUser = output<void>();

  onChangeUser(): void {
    this.changeUser.emit();
  }
}
