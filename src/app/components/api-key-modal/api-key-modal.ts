import { Component, effect, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-api-key-modal',
  standalone: true,
  imports: [FormsModule],
  template: `
    @if (isOpen()) {
      <div class="modal-backdrop" (click)="onClose()">
        <div class="modal-dialog" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3>Configuration de la Clé API Gemini</h3>
            <button type="button" class="close-btn" (click)="onClose()">✕</button>
          </div>

          <div class="modal-body">
            <p class="modal-desc">
              Vous pouvez saisir votre clé Gemini ici (stockée localement dans votre navigateur) ou
              la renseigner dans <code>src/environments/environment.ts</code>.
            </p>

            <div class="form-group">
              <label for="apiKeyInput">Clé d'API :</label>
              <input
                id="apiKeyInput"
                type="password"
                [(ngModel)]="keyInput"
                placeholder="AIzaSy..."
                class="key-input"
              />
            </div>
            <span class="help-text">
              Obtenez une clé gratuite sur <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">Google AI Studio</a>.
            </span>
          </div>

          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" (click)="onClose()">Annuler</button>
            <button type="button" class="btn btn-primary" (click)="onSave()">Enregistrer</button>
          </div>
        </div>
      </div>
    }
  `,
  styleUrl: './api-key-modal.css'
})
export class ApiKeyModalComponent {
  readonly isOpen = input<boolean>(false);
  readonly currentKey = input<string>('');

  readonly save = output<string>();
  readonly close = output<void>();

  keyInput = '';

  constructor() {
    effect(() => {
      this.keyInput = this.currentKey();
    });
  }

  onSave(): void {
    this.save.emit(this.keyInput.trim());
  }

  onClose(): void {
    this.close.emit();
  }
}
