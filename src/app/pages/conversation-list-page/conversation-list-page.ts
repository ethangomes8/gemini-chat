import { Component, ElementRef, inject, viewChild } from '@angular/core';
import { Router } from '@angular/router';
import { ConversationService } from '../../services/conversation.service';
import { UserService } from '../../services/user.service';
import { SearchBarComponent } from '../../components/search-bar/search-bar';
import { ConversationCardComponent } from '../../components/conversation-card/conversation-card';

@Component({
  selector: 'app-conversation-list-page',
  standalone: true,
  imports: [SearchBarComponent, ConversationCardComponent],
  template: `
    <div class="list-page-container">
      <div class="list-header">
        <div class="header-titles">
          <h2>Mes Conversations</h2>
          <p class="subtitle">
            Gérez vos échanges avec Gemini pour l'utilisateur <strong>{{ userService.currentUser() }}</strong>
          </p>
        </div>

        <div class="header-actions">
          <button type="button" class="btn btn-secondary" (click)="fileInput.click()">
            📥 Importer JSON
          </button>
          <input
            #fileInput
            type="file"
            accept=".json"
            style="display: none"
            (change)="onImportFile($event)"
          />

          <button type="button" class="btn btn-primary" (click)="createNewConversation()">
            + Nouvelle conversation
          </button>
        </div>
      </div>

      <!-- Barre de recherche globale par mot-clé -->
      <div class="search-section">
        <app-search-bar
          placeholder="Rechercher dans les titres ou les messages (ex: Angular)..."
          [query]="conversationService.globalSearchQuery()"
          (searchChange)="onSearchChange($event)"
        />
        @if (conversationService.globalSearchQuery()) {
          <div class="search-feedback">
            Résultats pour "<strong>{{ conversationService.globalSearchQuery() }}</strong>" :
            {{ conversationService.filteredConversations().length }} conversation(s) trouvée(s).
          </div>
        }
      </div>

      <!-- Liste des conversations -->
      <div class="conversations-grid">
        @for (conv of conversationService.filteredConversations(); track conv.id) {
          <app-conversation-card
            [conversation]="conv"
            (selectConv)="openConversation($event)"
            (deleteConv)="deleteConversation($event)"
            (renameConv)="renameConversation($event)"
          />
        } @empty {
          <div class="empty-state">
            @if (conversationService.globalSearchQuery()) {
              <p class="empty-text">Aucune conversation ne correspond à votre recherche.</p>
            } @else {
              <p class="empty-text">Vous n'avez pas encore de conversation.</p>
              <button type="button" class="btn btn-primary" (click)="createNewConversation()">
                Créer votre première conversation
              </button>
            }
          </div>
        }
      </div>
    </div>
  `,
  styleUrl: './conversation-list-page.css'
})
export class ConversationListPage {
  readonly conversationService = inject(ConversationService);
  readonly userService = inject(UserService);
  private readonly router = inject(Router);

  onSearchChange(query: string): void {
    this.conversationService.globalSearchQuery.set(query);
  }

  createNewConversation(): void {
    const newConv = this.conversationService.createConversation();
    this.router.navigate(['/conversations', newConv.id]);
  }

  openConversation(id: string): void {
    this.router.navigate(['/conversations', id]);
  }

  deleteConversation(id: string): void {
    this.conversationService.deleteConversation(id);
  }

  renameConversation(event: { id: string; newTitle: string }): void {
    this.conversationService.renameConversation(event.id, event.newTitle);
  }

  onImportFile(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) return;

    const file = input.files[0];
    const reader = new FileReader();
    reader.onload = () => {
      const content = reader.result as string;
      const success = this.conversationService.importConversation(content);
      if (success) {
        alert('Conversation importée avec succès !');
      } else {
        alert("Échec de l'importation : format JSON invalide.");
      }
      input.value = '';
    };
    reader.readAsText(file);
  }
}
