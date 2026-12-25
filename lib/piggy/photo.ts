import { API_BASE_URL } from './client';
import type { Account } from './types';

/** Profile pictures are served by the backend from /profile. */
export function photoUrl(user: Account): string | null {
  return user.profile_picture
    ? `${API_BASE_URL.replace(/\/api\/?$/, '')}/profile/${encodeURIComponent(user.profile_picture)}`
    : null;
}
