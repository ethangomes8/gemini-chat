import { Component, input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-message-form',
  standalone: true,
  imports: [FormsModule],
  template: `
    <form class="message-form" (ngSubmit)="onSubmit()">
      <div class="input-wrapper">
        <textarea
          [(ngModel)]="content"
          name="message"
          rows="2"
          placeholder="Écrivez votre message... (Entrée pour envoyer, Maj+Entrée pour saut de ligne)"
          (keydown)="onKeyDown($event)"
          [disabled]="isLoading()"
          class="message-textarea"
        ></textarea>

        <button
          type="submit"
          class="send-button"
          [disabled]="isLoading() || !canSend()"
        >
          @if (isLoading()) {
            <span>Envoi...</span>
          } @else {
            <span>Envoyer</span>
          }
        </button>
      </div>
    </form>
  `,
  styleUrl: './message-form.css'
})
export class MessageFormComponent {
  readonly isLoading = input<boolean>(false);
  readonly sendMessage = output<string>();

  content = '';

  canSend(): boolean {
    return this.content.trim().length > 0;
  }

  onKeyDown(event: KeyboardEvent): void {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.onSubmit();
    }
  }

  onSubmit(): void {
    if (this.isLoading() || !this.canSend()) {
      return;
    }
    const textToSend = this.content.trim();
    this.content = '';
    this.sendMessage.emit(textToSend);
  }
}
