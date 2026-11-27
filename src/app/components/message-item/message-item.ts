import {
  Component,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  viewChild
} from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Message } from '../../models/message.model';
import { MarkdownService } from '../../services/markdown.service';

@Component({
  selector: 'app-message-item',
  standalone: true,
  imports: [DatePipe, FormsModule],
  template: `
    <div
      class="message-row"
      [class.user-row]="message().role === 'user'"
      [class.model-row]="message().role === 'model'"
    >
      <div class="avatar">
        {{ message().role === 'user' ? '👤' : '✦' }}
      </div>

      <div class="message-bubble" [class.highlighted]="isMatchSearch()">
        <div class="message-header">
          <span class="author-name">
            {{ message().role === 'user' ? 'Vous' : 'Gemini' }}
          </span>
          <span class="message-date">{{ message().createdAt | date: 'HH:mm' }}</span>

          @if (message().role === 'user' && !isEditing()) {
            <button
              type="button"
              class="edit-msg-btn"
              (click)="startEditing()"
              title="Modifier ce message et régénérer la suite"
            >
              ✏️ Modifier
            </button>
          }
        </div>

        @if (isEditing()) {
          <div class="edit-box">
            <textarea
              [(ngModel)]="editContent"
              rows="3"
              class="edit-textarea"
            ></textarea>
            <div class="edit-actions">
              <button type="button" class="btn btn-primary" (click)="saveEdit()">
                Envoyer et régénérer
              </button>
              <button type="button" class="btn btn-secondary" (click)="cancelEditing()">
                Annuler
              </button>
            </div>
          </div>
        } @else {
          <!-- Rendu du Markdown avec safe innerHTML (sanitized sans bypassSecurityTrustHtml) -->
          <div
            #contentContainer
            class="message-content markdown-body"
            [innerHTML]="renderedContent()"
          ></div>
        }
      </div>
    </div>
  `,
  styleUrl: './message-item.css'
})
export class MessageItemComponent {
  private readonly markdownService = inject(MarkdownService);

  readonly message = input.required<Message>();
  readonly searchQuery = input<string>('');
  readonly editMessage = output<{ messageId: string; newContent: string }>();

  readonly contentContainer = viewChild<ElementRef<HTMLDivElement>>('contentContainer');

  readonly isEditing = signal<boolean>(false);
  editContent = '';

  // Rendu Markdown sécurisé
  readonly renderedContent = computed(() => {
    const raw = this.message().content;
    return this.markdownService.render(raw);
  });

  readonly isMatchSearch = computed(() => {
    const q = this.searchQuery().trim().toLowerCase();
    if (!q) return false;
    return this.message().content.toLowerCase().includes(q);
  });

  constructor() {
    // Après chaque changement de contenu rendu, attacher le bouton "Copier" aux blocs <pre>
    effect(() => {
      const el = this.contentContainer()?.nativeElement;
      // On s'abonne à renderedContent()
      this.renderedContent();

      if (el) {
        setTimeout(() => this.attachCopyButtons(el), 50);
      }
    });
  }

  private attachCopyButtons(container: HTMLElement): void {
    const preBlocks = container.querySelectorAll('pre');
    preBlocks.forEach((pre) => {
      if (pre.querySelector('.code-copy-btn')) return;

      const codeElement = pre.querySelector('code');
      const copyBtn = document.createElement('button');
      copyBtn.className = 'code-copy-btn';
      copyBtn.type = 'button';
      copyBtn.textContent = 'Copier';

      copyBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const textToCopy = codeElement ? codeElement.innerText : pre.innerText;
        navigator.clipboard.writeText(textToCopy).then(() => {
          copyBtn.textContent = 'Copié !';
          copyBtn.classList.add('copied');
          setTimeout(() => {
            copyBtn.textContent = 'Copier';
            copyBtn.classList.remove('copied');
          }, 2000);
        });
      });

      pre.style.position = 'relative';
      pre.appendChild(copyBtn);
    });
  }

  startEditing(): void {
    this.editContent = this.message().content;
    this.isEditing.set(true);
  }

  saveEdit(): void {
    const trimmed = this.editContent.trim();
    if (trimmed && trimmed !== this.message().content) {
      this.editMessage.emit({
        messageId: this.message().id,
        newContent: trimmed
      });
    }
    this.isEditing.set(false);
  }

  cancelEditing(): void {
    this.isEditing.set(false);
  }
}
