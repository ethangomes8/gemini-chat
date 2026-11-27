import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { Conversation } from '../../models/conversation.model';
import { MessageItemComponent } from '../../components/message-item/message-item';

@Component({
  selector: 'app-share-page',
  standalone: true,
  imports: [RouterLink, DatePipe, MessageItemComponent],
  template: `
    <div class="share-container">
      <div class="share-header">
        <a routerLink="/" class="home-link">✦ Gemini Chat</a>
        <div class="share-badge">Lecture seule</div>
      </div>

      @if (sharedConversation()) {
        <div class="conversation-info">
          <h2>{{ sharedConversation()?.title }}</h2>
          <p class="meta">
            Partagé par <strong>{{ sharedConversation()?.username }}</strong> •
            {{ sharedConversation()?.createdAt | date: 'dd/MM/yyyy HH:mm' }}
          </p>
        </div>

        <div class="messages-list">
          @for (msg of sharedConversation()?.messages; track msg.id) {
            <app-message-item [message]="msg" />
          }
        </div>
      } @else {
        <div class="error-box">
          <p>⚠️ Lien de partage invalide ou expiré.</p>
          <a routerLink="/" class="btn btn-primary">Retour à l'accueil</a>
        </div>
      }
    </div>
  `,
  styleUrl: './share-page.css'
})
export class SharePage implements OnInit {
  private readonly route = inject(ActivatedRoute);

  readonly sharedConversation = signal<Conversation | null>(null);

  ngOnInit(): void {
    const encoded = this.route.snapshot.queryParamMap.get('data');
    if (!encoded) return;

    try {
      // Décodage base64 UTF-8 sécurisé
      const jsonStr = decodeURIComponent(escape(atob(encoded)));
      const parsed = JSON.parse(jsonStr) as Conversation;
      if (parsed && parsed.messages) {
        this.sharedConversation.set(parsed);
      }
    } catch {
      this.sharedConversation.set(null);
    }
  }
}
