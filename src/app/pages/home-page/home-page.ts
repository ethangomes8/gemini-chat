import { Component, inject, signal, OnInit } from '@angular/core';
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
        <h1 class="home-title">Gemini Chat</h1>
        <p class="home-subtitle">
          Application Angular de dialogue avec le modèle Gemini.
        </p>

        <form (ngSubmit)="onSubmit()" class="user-form">
          <div class="form-group">
            <label for="usernameInput">Nom d'utilisateur :</label>
            <input
              id="usernameInput"
              type="text"
              [(ngModel)]="username"
              name="username"
              placeholder="Ex: Alice"
              class="form-input"
              [class.input-error]="errorMessage()"
              autofocus
            />
            @if (errorMessage()) {
              <span class="error-text">{{ errorMessage() }}</span>
            } @else {
              <span class="field-hint">Obligatoire, de 2 à 30 caractères.</span>
            }
          </div>

          <div class="actions-group">
            <button type="submit" class="btn btn-primary">
              {{ userService.hasUsername() ? 'Accéder aux conversations' : 'Commencer' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
  styleUrl: './home-page.css'
})
export class HomePage implements OnInit {
  readonly userService = inject(UserService);
  private readonly router = inject(Router);

  username = '';
  readonly errorMessage = signal<string | null>(null);

  ngOnInit(): void {
    // Si un nom est déjà présent dans le navigateur, on le pré-remplit
    const current = this.userService.currentUsername();
    if (current) {
      this.username = current;
    }
  }

  onSubmit(): void {
    const validation = this.userService.validate(this.username);
    if (!validation.valid) {
      this.errorMessage.set(validation.error || 'Nom invalide.');
      return;
    }

    this.errorMessage.set(null);
    this.userService.setUsername(this.username);
    this.router.navigate(['/conversations']);
  }
}
