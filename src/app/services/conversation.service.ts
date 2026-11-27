import { Injectable, inject, signal, computed, effect } from '@angular/core';
import { Conversation } from '../models/conversation.model';
import { Message, MessageRole } from '../models/message.model';
import { UserService } from './user.service';

const CONVERSATIONS_STORAGE_KEY = 'gemini_chat_conversations';

@Injectable({
  providedIn: 'root'
})
export class ConversationService {
  private readonly userService = inject(UserService);

  // État global des conversations
  private readonly conversationsSignal = signal<Conversation[]>(this.loadConversations());

  // Recherche globale par mot-clé
  readonly globalSearchQuery = signal<string>('');

  constructor() {
    // Sauvegarde automatique dans localStorage à chaque modification
    effect(() => {
      const data = this.conversationsSignal();
      localStorage.setItem(CONVERSATIONS_STORAGE_KEY, JSON.stringify(data));
    });
  }

  private loadConversations(): Conversation[] {
    try {
      const raw = localStorage.getItem(CONVERSATIONS_STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  // Conversations de l'utilisateur actif uniquement
  readonly userConversations = computed(() => {
    const user = this.userService.currentUsername();
    if (!user) return [];

    return this.conversationsSignal()
      .filter((conv) => conv.username.toLowerCase() === user.toLowerCase())
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  });

  // Conversations filtrées par mot-clé (dans le titre ou dans le contenu des messages)
  readonly filteredConversations = computed(() => {
    const query = this.globalSearchQuery().trim().toLowerCase();
    const list = this.userConversations();

    if (!query) {
      return list;
    }

    return list.filter((conv) => {
      const matchTitle = conv.title.toLowerCase().includes(query);
      const matchMessages = conv.messages.some((msg) =>
        msg.content.toLowerCase().includes(query)
      );
      return matchTitle || matchMessages;
    });
  });

  createConversation(initialTitle?: string): Conversation {
    const user = this.userService.currentUsername();
    if (!user) {
      throw new Error('Aucun utilisateur connecté');
    }

    const newConv: Conversation = {
      id: crypto.randomUUID(),
      username: user,
      title: initialTitle?.trim() || 'Nouvelle conversation',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      messages: []
    };

    this.conversationsSignal.update((list) => [newConv, ...list]);
    return newConv;
  }

  getConversationById(id: string): Conversation | undefined {
    return this.conversationsSignal().find((c) => c.id === id);
  }

  addMessage(conversationId: string, role: MessageRole, content: string): Message {
    const message: Message = {
      id: crypto.randomUUID(),
      role,
      content,
      createdAt: new Date().toISOString()
    };

    this.conversationsSignal.update((list) =>
      list.map((conv) => {
        if (conv.id !== conversationId) return conv;

        // Si c'est le tout premier message utilisateur et que le titre est par défaut, on adapte le titre
        let updatedTitle = conv.title;
        if (conv.messages.length === 0 && role === 'user' && conv.title === 'Nouvelle conversation') {
          updatedTitle = content.slice(0, 35) + (content.length > 35 ? '...' : '');
        }

        return {
          ...conv,
          title: updatedTitle,
          updatedAt: new Date().toISOString(),
          messages: [...conv.messages, message]
        };
      })
    );

    return message;
  }

  /**
   * Modifie un message existant et tronque les messages suivants pour pouvoir relancer l'IA.
   */
  truncateAfterMessage(conversationId: string, messageId: string, newContent: string): Message[] {
    let updatedHistory: Message[] = [];

    this.conversationsSignal.update((list) =>
      list.map((conv) => {
        if (conv.id !== conversationId) return conv;

        const index = conv.messages.findIndex((m) => m.id === messageId);
        if (index === -1) return conv;

        const truncated = conv.messages.slice(0, index);
        const updatedTargetMessage: Message = {
          ...conv.messages[index],
          content: newContent,
          createdAt: new Date().toISOString()
        };

        updatedHistory = [...truncated, updatedTargetMessage];

        return {
          ...conv,
          updatedAt: new Date().toISOString(),
          messages: updatedHistory
        };
      })
    );

    return updatedHistory;
  }

  renameConversation(id: string, newTitle: string): void {
    const clean = newTitle.trim();
    if (!clean) return;

    this.conversationsSignal.update((list) =>
      list.map((conv) => (conv.id === id ? { ...conv, title: clean, updatedAt: new Date().toISOString() } : conv))
    );
  }

  deleteConversation(id: string): void {
    this.conversationsSignal.update((list) => list.filter((c) => c.id !== id));
  }

  exportAsJson(id: string): string {
    const conv = this.getConversationById(id);
    return conv ? JSON.stringify(conv, null, 2) : '';
  }

  exportAsMarkdown(id: string): string {
    const conv = this.getConversationById(id);
    if (!conv) return '';

    let md = `# ${conv.title}\n\n`;
    md += `*Créée le : ${new Date(conv.createdAt).toLocaleString()}*\n\n---\n\n`;

    for (const msg of conv.messages) {
      const author = msg.role === 'user' ? 'Utilisateur' : 'Gemini';
      md += `### ${author}\n\n${msg.content}\n\n---\n\n`;
    }

    return md;
  }

  importConversation(jsonString: string): boolean {
    try {
      const parsed = JSON.parse(jsonString) as Conversation;
      if (!parsed.id || !parsed.messages || !Array.isArray(parsed.messages)) {
        return false;
      }
      const user = this.userService.currentUsername();
      if (!user) return false;

      // On réassigne un id unique et le user actuel
      const imported: Conversation = {
        ...parsed,
        id: crypto.randomUUID(),
        username: user,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      this.conversationsSignal.update((list) => [imported, ...list]);
      return true;
    } catch {
      return false;
    }
  }
}
