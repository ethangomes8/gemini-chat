import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { UserService } from '../../services/user.service';

@Component({
  selector: 'app-home-page',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="home-container">
      <div class="card home-card">
        <div class="brand-badge">✦ Gemini Chat</div>
        <h1 class="home-title">Bienvenue sur votre ChatGPT en Angular</h1>
        <p class="home-subtitle">
          Discutez avec l'IA Gemini de Google, gérez vos conversations et retrouvez vos échanges à tout moment.
        </p>

        @if (userService.isLoggedIn()) {
          <div class="current-user-box">
            <p>
              Connecté en tant que <strong>{{ userService.currentUser() }}</strong>
            </p>
            <div class="btn-group">
              <button type="button" class="btn btn-primary" (click)="goToConversations()">
                Accéder aux conversations ➔
              </button>
              <button type="button" class="btn btn-secondary" (click)="switchUser()">
                Changer d'utilisateur
              </button>
            </div>
          </div>
        } @else {
          <form (ngSubmit)="onSubmit()" class="login-form">
            <div class="form-group">
              <label for="usernameInput">Choisissez votre nom d'utilisateur :</label>
              <input
                id="usernameInput"
                type="text"
                [(ngModel)]="username"
                name="username"
                placeholder="Ex: Alice, Bob..."
                class="form-input"
                [class.input-error]="errorMessage()"
                autofocus
              />
              @if (errorMessage()) {
                <span class="error-text">{{ errorMessage() }}</span>
              } @else {
                <span class="field-hint">Obligatoire, entre 2 et 30 caractères.</span>
              }
            </div>

            <button type="submit" class="btn btn-primary submit-btn">
              Commencer ➔
            </button>
          </form>
        }
      </div>
    </div>
  `,
  styleUrl: './home-page.css'
})
export class HomePage {
  readonly userService = inject(UserService);
  private readonly router = inject(Router);

  username = '';
  readonly errorMessage = signal<string | null>(null);

  onSubmit(): void {
    const validation = this.userService.validateUsername(this.username);
    if (!validation.valid) {
      this.errorMessage.set(validation.error || 'Nom invalide.');
      return;
    }

    this.errorMessage.set(null);
    this.userService.login(this.username);
    this.router.navigate(['/conversations']);
  }

  goToConversations(): void {
    this.router.navigate(['/conversations']);
  }

  switchUser(): void {
    this.userService.logout();
    this.username = '';
    this.errorMessage.set(null);
  }
}
