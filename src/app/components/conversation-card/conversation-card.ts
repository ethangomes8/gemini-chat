import { Component, input, output, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Conversation } from '../../models/conversation.model';

@Component({
  selector: 'app-conversation-card',
  standalone: true,
  imports: [DatePipe, FormsModule],
  template: `
    <div
      class="conversation-card"
      [class.active]="isActive()"
      (click)="onSelect()"
    >
      <div class="card-main">
        @if (isEditing()) {
          <div class="edit-title-group" (click)="$event.stopPropagation()">
            <input
              type="text"
              [(ngModel)]="editTitleValue"
              (keydown.enter)="saveRename()"
              (keydown.escape)="cancelRename()"
              class="edit-title-input"
            />
            <button type="button" class="action-text-btn save-btn" (click)="saveRename()">Valider</button>
            <button type="button" class="action-text-btn" (click)="cancelRename()">Annuler</button>
          </div>
        } @else {
          <h3 class="conv-title">{{ conversation().title }}</h3>
        }

        <div class="conv-meta">
          <span class="conv-date">{{ conversation().createdAt | date: 'dd/MM/yyyy HH:mm' }}</span>
          <span class="conv-count">{{ conversation().messages.length }} message(s)</span>
        </div>
      </div>

      <div class="card-actions" (click)="$event.stopPropagation()">
        @if (!isEditing()) {
          <button
            type="button"
            class="action-text-btn"
            (click)="startRename()"
            title="Renommer la conversation"
          >
            Renommer
          </button>
          <button
            type="button"
            class="action-text-btn delete-btn"
            (click)="onDelete()"
            title="Supprimer la conversation"
          >
            Supprimer
          </button>
        }
      </div>
    </div>
  `,
  styleUrl: './conversation-card.css'
})
export class ConversationCardComponent {
  readonly conversation = input.required<Conversation>();
  readonly isActive = input<boolean>(false);

  readonly selectConv = output<string>();
  readonly deleteConv = output<string>();
  readonly renameConv = output<{ id: string; newTitle: string }>();

  readonly isEditing = signal<boolean>(false);
  editTitleValue = '';

  onSelect(): void {
    if (!this.isEditing()) {
      this.selectConv.emit(this.conversation().id);
    }
  }

  startRename(): void {
    this.editTitleValue = this.conversation().title;
    this.isEditing.set(true);
  }

  saveRename(): void {
    const trimmed = this.editTitleValue.trim();
    if (trimmed && trimmed !== this.conversation().title) {
      this.renameConv.emit({ id: this.conversation().id, newTitle: trimmed });
    }
    this.isEditing.set(false);
  }

  cancelRename(): void {
    this.isEditing.set(false);
  }

  onDelete(): void {
    if (confirm(`Supprimer la conversation "${this.conversation().title}" ?`)) {
      this.deleteConv.emit(this.conversation().id);
    }
  }
}
