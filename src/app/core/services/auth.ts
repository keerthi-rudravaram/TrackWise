import { Injectable, computed, signal } from '@angular/core';
import { LocalStorage } from './local-storage';

const AUTH_KEY = 'et_auth_user';

@Injectable({ providedIn: 'root' })
export class Auth {
  private _isAuthenticated = signal<boolean>(false);
  isAuthenticated = computed(() => this._isAuthenticated());

  constructor(private ls: LocalStorage) {
    const saved = this.ls.get<boolean>(AUTH_KEY, false);
    this._isAuthenticated.set(saved);
  }

  login(username: string, password: string): boolean {
    // fake validation
    if (username && password) {
      this._isAuthenticated.set(true);
      this.ls.set(AUTH_KEY, true);
      return true;
    }
    return false;
  }

  logout(): void {
    this._isAuthenticated.set(false);
    this.ls.set(AUTH_KEY, false);
  }
}
