import type { Note, NoteDraft, Tag } from '../types';
import { getToken } from './auth';

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api';

export class AuthError extends Error {}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const token = getToken();
  const res = await fetch(`${API_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...init,
  });

  if (!res.ok) {
    const body = await res.json().catch(() => null);
    const message = body?.message ?? res.statusText;
    const text = Array.isArray(message) ? message.join(', ') : message;
    if (res.status === 401) throw new AuthError(text);
    throw new Error(text);
  }

  if (res.status === 204) {
    return undefined as T;
  }

  return res.json() as Promise<T>;
}

export interface LoginResponse {
  accessToken: string;
  email: string;
}

export function login(email: string, password: string): Promise<LoginResponse> {
  return request<LoginResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export type NotesView = 'all' | 'active' | 'archived';

export function fetchNotes(view: NotesView, category?: string): Promise<Note[]> {
  const params = new URLSearchParams();
  if (view !== 'all') params.set('archived', String(view === 'archived'));
  if (category) params.set('category', category);
  const query = params.toString();
  return request<Note[]>(`/notes${query ? `?${query}` : ''}`);
}

export function fetchTags(): Promise<Tag[]> {
  return request<Tag[]>('/tags');
}

export function createNote(draft: NoteDraft): Promise<Note> {
  return request<Note>('/notes', {
    method: 'POST',
    body: JSON.stringify(draft),
  });
}

export function updateNote(id: number, draft: NoteDraft): Promise<Note> {
  return request<Note>(`/notes/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(draft),
  });
}

export function archiveNote(id: number): Promise<Note> {
  return request<Note>(`/notes/${id}/archive`, { method: 'PATCH' });
}

export function unarchiveNote(id: number): Promise<Note> {
  return request<Note>(`/notes/${id}/unarchive`, { method: 'PATCH' });
}

export function deleteNote(id: number): Promise<void> {
  return request<void>(`/notes/${id}`, { method: 'DELETE' });
}
