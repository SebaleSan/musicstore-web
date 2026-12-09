import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, map, tap } from 'rxjs';
import { LoginResponse, Profile } from '../models/profile';

interface Session {
  profile: Profile;
  token: string;
  expiresAt: string;
}

const STORAGE_KEY = 'music-store-session';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly session = signal<Session | null>(this.restore());

  readonly profile = computed(() => this.session()?.profile ?? null);
  readonly isLoggedIn = computed(() => this.session() !== null);
  readonly isAdmin = computed(() => this.profile()?.role === 'ADMIN');
  readonly authorization = computed(() => {
    const session = this.session();
    return session ? `Bearer ${session.token}` : null;
  });

  login(username: string, password: string): Observable<Profile> {
    return this.http.post<LoginResponse>('/api/auth/login', { username, password }).pipe(
      tap(response => this.save({ profile: response.user, token: response.token, expiresAt: response.expiresAt })),
      map(response => response.user),
    );
  }

  updateSession(profile: Profile): void {
    const current = this.session();
    if (current) {
      this.save({ ...current, profile });
    }
  }

  logout(): void {
    this.save(null);
  }

  private save(session: Session | null): void {
    this.session.set(session);
    if (session) {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    } else {
      sessionStorage.removeItem(STORAGE_KEY);
    }
  }

  private restore(): Session | null {
    try {
      const stored = sessionStorage.getItem(STORAGE_KEY);
      const session: Session | null = stored ? JSON.parse(stored) : null;
      if (session && Date.parse(session.expiresAt) > Date.now()) {
        return session;
      }
      sessionStorage.removeItem(STORAGE_KEY);
      return null;
    } catch {
      return null;
    }
  }
}
