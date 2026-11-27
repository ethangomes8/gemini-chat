import { Injectable, signal, computed } from '@angular/core';

const USER_STORAGE_KEY = 'gemini_chat_username';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private readonly usernameSignal = signal<string | null>(this.getStoredUsername());

  readonly currentUsername = this.usernameSignal.asReadonly();
  readonly hasUsername = computed(() => !!this.usernameSignal());

  private getStoredUsername(): string | null {
    return localStorage.getItem(USER_STORAGE_KEY);
  }

  validate(name: string): { valid: boolean; error?: string } {
    const trimmed = name.trim();
    if (!trimmed) {
      return { valid: false, error: 'Le nom est obligatoire.' };
    }
    if (trimmed.length < 2 || trimmed.length > 30) {
      return { valid: false, error: 'Le nom doit contenir de 2 à 30 caractères.' };
    }
    return { valid: true };
  }

  setUsername(name: string): boolean {
    const check = this.validate(name);
    if (!check.valid) return false;

    const clean = name.trim();
    localStorage.setItem(USER_STORAGE_KEY, clean);
    this.usernameSignal.set(clean);
    return true;
  }

  clearUsername(): void {
    localStorage.removeItem(USER_STORAGE_KEY);
    this.usernameSignal.set(null);
  }
}
