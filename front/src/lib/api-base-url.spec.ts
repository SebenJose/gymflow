import { describe, expect, it } from 'vitest';
import { API_BASE_URL, avatarImageUrl } from './api-base-url';

describe('avatarImageUrl', () => {
  it('prefixa o caminho da API e mantém a versão', () => {
    expect(avatarImageUrl('/users/u1/avatar?v=10')).toBe(`${API_BASE_URL}/users/u1/avatar?v=10`);
  });

  it('sem foto, null', () => {
    expect(avatarImageUrl(null)).toBeNull();
  });
});
