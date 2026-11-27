import { Injectable, signal, computed } from '@angular/core';

const USER_STORAGE_KEY = 'gemini_chat_user';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private readonly userSignal = signal<string | null>(this.getStoredUser());

  readonly currentUser = this.userSignal.asReadonly();
  readonly isLoggedIn = computed(() => !!this.userSignal());

  private getStoredUser(): string | null {
    return localStorage.getItem(USER_STORAGE_KEY);
  }

  validateUsername(name: string): { valid: boolean; error?: string } {
    const trimmed = name.trim();
    if (!trimmed) {
      return { valid: false, error: 'Le nom d’utilisateur est requis.' };
    }
    if (trimmed.length < 2 || trimmed.length > 30) {
      return { valid: false, error: 'Le nom doit contenir entre 2 et 30 caractères.' };
    }
    return { valid: true };
  }

  login(name: string): boolean {
    const validation = this.validateUsername(name);
    if (!validation.valid) {
      return false;
    }
    const cleanName = name.trim();
    localStorage.setItem(USER_STORAGE_KEY, cleanName);
    this.userSignal.set(cleanName);
    return true;
  }

  logout(): void {
    localStorage.removeItem(USER_STORAGE_KEY);
    this.userSignal.set(null);
  }
}
