import { Injectable, inject, signal } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, catchError, map, throwError } from 'rxjs';
import { environment } from '../../environments/environment';
import { Message } from '../models/message.model';
import {
  GeminiGenerateContentRequest,
  GeminiGenerateContentResponse
} from '../models/gemini.model';

const BASE_URL = 'https://generativelanguage.googleapis.com/v1beta/models';

@Injectable({
  providedIn: 'root'
})
export class GeminiService {
  private readonly http = inject(HttpClient);

  readonly isLoading = signal<boolean>(false);
  readonly errorMessage = signal<string | null>(null);

  /**
   * Récupère la clé d'API (définie dans environment.ts ou optionnellement dans localStorage).
   */
  getApiKey(): string {
    const customKey = localStorage.getItem('gemini_custom_api_key');
    if (customKey && customKey.trim()) {
      return customKey.trim();
    }
    return environment.geminiApiKey || '';
  }

  setCustomApiKey(key: string): void {
    if (key.trim()) {
      localStorage.setItem('gemini_custom_api_key', key.trim());
    } else {
      localStorage.removeItem('gemini_custom_api_key');
    }
  }

  /**
   * Envoie l'historique complet des messages à Gemini.
   */
  sendMessage(history: Message[]): Observable<string> {
    const apiKey = this.getApiKey();

    if (!apiKey || apiKey === 'VOTRE_CLE_API_ICI') {
      const err = "Clé d'API Gemini manquante. Veuillez renseigner votre clé dans src/environments/environment.ts ou via l'en-tête.";
      this.errorMessage.set(err);
      return throwError(() => new Error(err));
    }

    this.isLoading.set(true);
    this.errorMessage.set(null);

    const model = environment.geminiModel || 'gemini-2.5-flash';
    const url = `${BASE_URL}/${model}:generateContent`;

    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey
    });

    // Formatage strict selon la spécification Gemini REST
    const payload: GeminiGenerateContentRequest = {
      contents: history.map((msg) => ({
        role: msg.role,
        parts: [{ text: msg.content }]
      }))
    };

    return this.http.post<GeminiGenerateContentResponse>(url, payload, { headers }).pipe(
      map((response) => {
        this.isLoading.set(false);

        if (response.error) {
          throw new Error(response.error.message || 'Erreur retournée par Gemini');
        }

        const candidate = response.candidates?.[0];
        const text = candidate?.content?.parts?.[0]?.text;

        if (!text) {
          throw new Error('Réponse vide reçue du modèle Gemini.');
        }

        return text;
      }),
      catchError((error) => {
        this.isLoading.set(false);
        const message =
          error?.error?.error?.message ||
          error?.message ||
          'Une erreur est survenue lors de la communication avec Gemini.';
        this.errorMessage.set(message);
        return throwError(() => new Error(message));
      })
    );
  }
}
