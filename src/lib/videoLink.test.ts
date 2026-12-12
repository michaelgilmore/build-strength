import { describe, expect, it } from 'vitest';
import { normalizeVideoUrl } from './videoLink';

describe('exercise video links', () => {
  it('accepts and trims a demonstration URL without losing video parameters', () => {
    expect(normalizeVideoUrl('  https://www.youtube.com/watch?v=9efgcAjQe7E&t=10  '))
      .toBe('https://www.youtube.com/watch?v=9efgcAjQe7E&t=10');
  });
  it('allows clearing an optional link', () => {
    expect(normalizeVideoUrl('  ')).toBeNull();
  });
  it('rejects invalid, executable and credential-bearing links', () => {
    for (const input of ['not a url', 'javascript:alert(1)', 'data:text/html,test', 'ftp://example.com/video', 'https://user:password@example.com']) {
      expect(normalizeVideoUrl(input)).toBeNull();
    }
  });
});