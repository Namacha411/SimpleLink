import { describe, it, expect } from 'vitest';
import {
  hasTitle,
  extractTitle,
  getPreview,
  extractFirstImageUrl,
} from '@/lib/markdown';

describe('markdown utilities', () => {
  describe('hasTitle', () => {
    it('returns true for content with # heading', () => {
      expect(hasTitle('# My Title\nSome content')).toBe(true);
    });

    it('returns true for heading at any line', () => {
      expect(hasTitle('Some text\n# Title\nMore text')).toBe(true);
    });

    it('returns false for content without heading', () => {
      expect(hasTitle('Just regular text')).toBe(false);
    });

    it('returns false for # without space', () => {
      expect(hasTitle('#NoSpace')).toBe(false);
    });

    it('returns false for empty string', () => {
      expect(hasTitle('')).toBe(false);
    });

    it('returns false for ## or more hashes (only # is checked)', () => {
      // The hasTitle function only checks for single # at start
      expect(hasTitle('## Subtitle')).toBe(false);
      expect(hasTitle('### Level 3')).toBe(false);
    });
  });

  describe('extractTitle', () => {
    it('extracts title from content with heading', () => {
      expect(extractTitle('# My Title\nContent')).toBe('My Title');
    });

    it('trims whitespace from title', () => {
      expect(extractTitle('#   Spaced Title   \n')).toBe('Spaced Title');
    });

    it('returns null when no heading found', () => {
      expect(extractTitle('No heading here')).toBe(null);
    });

    it('extracts first heading when multiple exist', () => {
      expect(extractTitle('# First\n## Second')).toBe('First');
    });

    it('handles empty content', () => {
      expect(extractTitle('')).toBe(null);
    });

    it('extracts title with special characters', () => {
      expect(extractTitle('# Title: With - Special_Chars!')).toBe(
        'Title: With - Special_Chars!'
      );
    });
  });

  describe('getPreview', () => {
    it('returns content without title', () => {
      const content = '# Title\nThis is the preview content';
      expect(getPreview(content)).toBe('This is the preview content');
    });

    it('respects maxLength parameter', () => {
      const content = '# Title\n' + 'a'.repeat(200);
      const preview = getPreview(content, 50);
      expect(preview).toHaveLength(53); // 50 chars + '...'
      expect(preview.endsWith('...')).toBe(true);
    });

    it('does not add ellipsis if content is short', () => {
      const content = '# Title\nShort content';
      expect(getPreview(content, 100)).toBe('Short content');
    });

    it('handles content without title', () => {
      const content = 'No title content here';
      expect(getPreview(content)).toBe('No title content here');
    });

    it('handles empty content after title removal', () => {
      expect(getPreview('# Title\n')).toBe('');
    });

    it('uses default maxLength of 100', () => {
      const content = '# Title\n' + 'a'.repeat(150);
      const preview = getPreview(content);
      expect(preview).toHaveLength(103); // 100 chars + '...'
    });

    it('trims whitespace from preview', () => {
      const content = '# Title\n   \n  Content with spaces  \n  ';
      expect(getPreview(content)).toBe('Content with spaces');
    });
  });

  describe('extractFirstImageUrl', () => {
    it('extracts image URL from markdown syntax', () => {
      const content = 'Some text ![alt](https://example.com/image.jpg) more text';
      expect(extractFirstImageUrl(content)).toBe('https://example.com/image.jpg');
    });

    it('returns null when no image found', () => {
      expect(extractFirstImageUrl('No images here')).toBe(null);
    });

    it('extracts first image when multiple exist', () => {
      const content = '![first](url1.jpg) and ![second](url2.jpg)';
      expect(extractFirstImageUrl(content)).toBe('url1.jpg');
    });

    it('handles empty alt text', () => {
      const content = '![](https://example.com/image.jpg)';
      expect(extractFirstImageUrl(content)).toBe('https://example.com/image.jpg');
    });

    it('handles image with spaces in alt text', () => {
      const content = '![My Image Description](image.png)';
      expect(extractFirstImageUrl(content)).toBe('image.png');
    });

    it('handles relative URLs', () => {
      const content = '![logo](./assets/logo.png)';
      expect(extractFirstImageUrl(content)).toBe('./assets/logo.png');
    });

    it('returns null for empty string', () => {
      expect(extractFirstImageUrl('')).toBe(null);
    });

    it('handles URLs with query parameters', () => {
      const content = '![img](https://example.com/img.jpg?size=large&format=webp)';
      expect(extractFirstImageUrl(content)).toBe(
        'https://example.com/img.jpg?size=large&format=webp'
      );
    });
  });
});
