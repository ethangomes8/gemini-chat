import {
  Component,
  ElementRef,
  inject,
  signal,
  computed,
  viewChild,
  OnInit
} from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ConversationService } from '../../services/conversation.service';
import { GeminiService } from '../../services/gemini.service';
import { Conversation } from '../../models/conversation.model';
import { MessageItemComponent } from '../../components/message-item/message-item';
import { MessageFormComponent } from '../../components/message-form/message-form';
import { SearchBarComponent } from '../../components/search-bar/search-bar';

@Component({
  selector: 'app-conversation-page',
  standalone: true,
  imports: [RouterLink, MessageItemComponent, MessageFormComponent, SearchBarComponent],
  template: `
    <div class="chat-layout">
      <!-- En-tête de la conversation -->
      <div class="chat-header">
        <div class="chat-header-left">
          <a routerLink="/conversations" class="back-link" title="Retour à la liste">
            ← Retour
          </a>
          <h2 class="conversation-title">{{ currentConversation()?.title }}</h2>
        </div>

        <div class="chat-header-right">
          <!-- Recherche locale dans les messages de la conversation ouverte -->
          <div class="local-search">
            <app-search-bar
              placeholder="Rechercher dans ce chat..."
              [query]="localSearchQuery()"
              (searchChange)="onSearchChange($event)"
            />
          </div>

          <div class="export-dropdown">
            <button type="button" class="btn btn-secondary" (click)="shareConversation()" title="Partager un lien en lecture seule">
              🔗 {{ shareCopied() ? 'Lien copié !' : 'Partager' }}
            </button>
            <button type="button" class="btn btn-secondary" (click)="toggleExportMenu()">
              Exporter ▼
            </button>
            @if (showExportMenu()) {
              <div class="dropdown-menu">
                <button type="button" (click)="exportMarkdown()">En Markdown (.md)</button>
                <button type="button" (click)="exportJson()">En JSON (.json)</button>
              </div>
            }
          </div>
        </div>
      </div>

      <!-- Zone de défilement des messages -->
      <div #messagesContainer class="messages-container">
        @if (currentConversation()?.messages?.length === 0) {
          <div class="welcome-box">
            <h3>✦ Nouvelle discussion avec Gemini</h3>
            <p>Posez n'importe quelle question pour démarrer la conversation.</p>
          </div>
        }

        @for (msg of filteredMessages(); track msg.id) {
          <app-message-item
            [message]="msg"
            [searchQuery]="localSearchQuery()"
            (editMessage)="onEditAndResend($event)"
          />
        }

        <!-- Indicateur de chargement en attente de réponse -->
        @if (geminiService.isLoading()) {
          <div class="typing-indicator">
            <span class="dot"></span>
            <span class="dot"></span>
            <span class="dot"></span>
            <span class="typing-text">Gemini réfléchit...</span>
          </div>
        }

        <!-- Affichage d'erreur en cas d'échec -->
        @if (geminiService.errorMessage()) {
          <div class="error-banner">
            <span class="error-icon">⚠️</span>
            <span class="error-text">{{ geminiService.errorMessage() }}</span>
            <button type="button" class="retry-btn" (click)="retryLastMessage()">Réessayer</button>
          </div>
        }
      </div>

      <!-- Zone formulaire d'envoi -->
      <div class="chat-input-area">
        <app-message-form
          [isLoading]="geminiService.isLoading()"
          (sendMessage)="onSendMessage($event)"
        />
      </div>
    </div>
  `,
  styleUrl: './conversation-page.css'
})
export class ConversationPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  readonly conversationService = inject(ConversationService);
  readonly geminiService = inject(GeminiService);

  readonly messagesContainer = viewChild<ElementRef<HTMLDivElement>>('messagesContainer');

  readonly conversationId = signal<string>('');
  readonly localSearchQuery = signal<string>('');
  readonly showExportMenu = signal<boolean>(false);
  readonly shareCopied = signal<boolean>(false);

  readonly currentConversation = computed<Conversation | undefined>(() => {
    return this.conversationService.getConversationById(this.conversationId());
  });

  // Messages filtrés selon la recherche locale
  readonly filteredMessages = computed(() => {
    const conv = this.currentConversation();
    if (!conv) return [];
    const query = this.localSearchQuery().trim().toLowerCase();
    if (!query) return conv.messages;

    return conv.messages.filter((m) => m.content.toLowerCase().includes(query));
  });

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      this.router.navigate(['/conversations']);
      return;
    }

    this.conversationId.set(id);

    const conv = this.conversationService.getConversationById(id);
    if (!conv) {
      this.router.navigate(['/conversations']);
    } else {
      setTimeout(() => this.scrollToBottom(), 100);
    }
  }

  onSearchChange(query: string): void {
    this.localSearchQuery.set(query);
  }

  onSendMessage(text: string): void {
    const convId = this.conversationId();
    if (!convId) return;

    // 1. Ajouter le message utilisateur dans l'état et localStorage
    this.conversationService.addMessage(convId, 'user', text);
    this.scrollToBottom();

    // 2. Envoyer l'historique complet à Gemini via HttpClient
    const conv = this.conversationService.getConversationById(convId);
    if (!conv) return;

    this.geminiService.sendMessage(conv.messages).subscribe({
      next: (response) => {
        this.conversationService.addMessage(convId, 'model', response);
        this.scrollToBottom();
      },
      error: () => {
        this.scrollToBottom();
      }
    });
  }

  /**
   * Modifier un ancien message utilisateur et le renvoyer à l'IA :
   * les messages suivants sont tronqués et remplacés par la nouvelle réponse.
   */
  onEditAndResend(event: { messageId: string; newContent: string }): void {
    const convId = this.conversationId();
    if (!convId) return;

    const truncatedHistory = this.conversationService.truncateAfterMessage(
      convId,
      event.messageId,
      event.newContent
    );

    this.scrollToBottom();

    // Envoyer le nouvel historique à Gemini
    this.geminiService.sendMessage(truncatedHistory).subscribe({
      next: (response) => {
        this.conversationService.addMessage(convId, 'model', response);
        this.scrollToBottom();
      },
      error: () => {
        this.scrollToBottom();
      }
    });
  }

  retryLastMessage(): void {
    const conv = this.currentConversation();
    if (!conv || conv.messages.length === 0) return;

    this.geminiService.sendMessage(conv.messages).subscribe({
      next: (response) => {
        this.conversationService.addMessage(conv.id, 'model', response);
        this.scrollToBottom();
      }
    });
  }

  private scrollToBottom(): void {
    setTimeout(() => {
      const el = this.messagesContainer()?.nativeElement;
      if (el) {
        el.scrollTop = el.scrollHeight;
      }
    }, 50);
  }

  shareConversation(): void {
    const conv = this.currentConversation();
    if (!conv) return;

    try {
      const jsonStr = JSON.stringify(conv);
      const encoded = btoa(unescape(encodeURIComponent(jsonStr)));
      const shareUrl = `${window.location.origin}/share?data=${encodeURIComponent(encoded)}`;
      navigator.clipboard.writeText(shareUrl).then(() => {
        this.shareCopied.set(true);
        setTimeout(() => this.shareCopied.set(false), 2500);
      });
    } catch {
      alert('Impossible de générer le lien de partage.');
    }
  }

  toggleExportMenu(): void {
    this.showExportMenu.update((v) => !v);
  }

  exportMarkdown(): void {
    this.showExportMenu.set(false);
    const content = this.conversationService.exportAsMarkdown(this.conversationId());
    this.downloadFile(content, `${this.currentConversation()?.title || 'conversation'}.md`, 'text/markdown');
  }

  exportJson(): void {
    this.showExportMenu.set(false);
    const content = this.conversationService.exportAsJson(this.conversationId());
    this.downloadFile(content, `${this.currentConversation()?.title || 'conversation'}.json`, 'application/json');
  }

  private downloadFile(content: string, filename: string, mimeType: string): void {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }
}
