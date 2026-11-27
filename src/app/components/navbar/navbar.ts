import { Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink],
  template: `
    <header class="navbar">
      <div class="navbar-brand">
        <a routerLink="/conversations" class="brand-link">
          <span class="logo-icon">✦</span>
          <span class="brand-title">Gemini Chat</span>
        </a>
      </div>

      <div class="navbar-actions">
        @if (username()) {
          <div class="user-pill">
            <span class="user-avatar">👤</span>
            <span class="user-name">{{ username() }}</span>
          </div>

          <button
            type="button"
            class="nav-btn outline-btn"
            (click)="onConfigureApiKey()"
            title="Configurer la clé API"
          >
            🔑 Clé API
          </button>

          <button
            type="button"
            class="nav-btn"
            (click)="onToggleTheme()"
            title="Changer de thème"
          >
            {{ theme() === 'dark' ? '☀️' : '🌙' }}
          </button>

          <button
            type="button"
            class="nav-btn logout-btn"
            (click)="onLogout()"
            title="Changer d'utilisateur"
          >
            Déconnexion
          </button>
        }
      </div>
    </header>
  `,
  styleUrl: './navbar.css'
})
export class NavbarComponent {
  readonly username = input<string | null>(null);
  readonly theme = input<'dark' | 'light'>('light');

  readonly logout = output<void>();
  readonly toggleTheme = output<void>();
  readonly configureApiKey = output<void>();

  onLogout(): void {
    this.logout.emit();
  }

  onToggleTheme(): void {
    this.toggleTheme.emit();
  }

  onConfigureApiKey(): void {
    this.configureApiKey.emit();
  }
}
