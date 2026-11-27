import { Injectable, inject, signal } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, catchError, map, throwError, timeout } from 'rxjs';
import { environment } from '../../environments/environment';
import { Message } from '../models/message.model';
import {
  GeminiContent,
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
   * Envoie l'historique de la conversation à Gemini.
   */
  sendMessage(history: Message[]): Observable<string> {
    const apiKey = environment.geminiApiKey;

    if (!apiKey || apiKey === 'VOTRE_CLE_API_ICI') {
      const err = "Clé d'API Gemini non configurée. Veuillez renseigner votre clé dans src/environments/environment.ts.";
      this.errorMessage.set(err);
      return throwError(() => new Error(err));
    }

    this.isLoading.set(true);
    this.errorMessage.set(null);

    const model = environment.geminiModel || 'gemini-3.5-flash';
    const url = `${BASE_URL}/${model}:generateContent`;

    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey
    });

    // L'API Gemini exige que les messages alternent strictement entre user et model.
    // On fusionne les messages consécutifs du même rôle en un seul objet avec plusieurs parts.
    const contents: GeminiContent[] = [];
    for (const msg of history) {
      const last = contents[contents.length - 1];
      if (last && last.role === msg.role) {
        last.parts.push({ text: msg.content });
      } else {
        contents.push({
          role: msg.role,
          parts: [{ text: msg.content }]
        });
      }
    }

    const payload: GeminiGenerateContentRequest = { contents };

    return this.http.post<GeminiGenerateContentResponse>(url, payload, { headers }).pipe(
      timeout(15000),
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
        let message = 'Une erreur est survenue lors de la communication avec Gemini.';

        if (error.name === 'TimeoutError') {
          message = "Le serveur Gemini a mis trop de temps à répondre (délai d'attente dépassé).";
        } else if (error?.error?.error?.message) {
          message = error.error.error.message;
        } else if (error?.message) {
          message = error.message;
        }

        this.errorMessage.set(message);
        return throwError(() => new Error(message));
      })
    );
  }
}
