import { Routes } from '@angular/router';
import { HomePage } from './pages/home-page/home-page';
import { ConversationListPage } from './pages/conversation-list-page/conversation-list-page';
import { ConversationPage } from './pages/conversation-page/conversation-page';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    component: HomePage,
    title: 'Accueil - Gemini Chat'
  },
  {
    path: 'conversations',
    component: ConversationListPage,
    canActivate: [authGuard],
    title: 'Mes Conversations - Gemini Chat'
  },
  {
    path: 'conversations/:id',
    component: ConversationPage,
    canActivate: [authGuard],
    title: 'Discussion - Gemini Chat'
  },
  {
    // Redirection de toute URL inconnue vers l'accueil
    path: '**',
    redirectTo: ''
  }
];
