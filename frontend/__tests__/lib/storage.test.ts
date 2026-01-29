import { describe, it, expect } from 'vitest';
import {
  validateFile,
  getFileCategory,
  generateMarkdownForFile,
  type FileCategory,
} from '@/lib/storage';

describe('storage utilities', () => {
  describe('validateFile', () => {
    it('accepts valid image file', () => {
      const file = new File(['content'], 'test.jpg', { type: 'image/jpeg' });
      const result = validateFile(file);
      expect(result.valid).toBe(true);
      expect(result.category).toBe('image');
      expect(result.maxSize).toBe(10 * 1024 * 1024);
    });

    it('accepts valid PDF file', () => {
      const file = new File(['content'], 'doc.pdf', { type: 'application/pdf' });
      const result = validateFile(file);
      expect(result.valid).toBe(true);
      expect(result.category).toBe('pdf');
      expect(result.maxSize).toBe(20 * 1024 * 1024);
    });

    it('accepts valid audio file', () => {
      const file = new File(['content'], 'song.mp3', { type: 'audio/mpeg' });
      const result = validateFile(file);
      expect(result.valid).toBe(true);
      expect(result.category).toBe('audio');
      expect(result.maxSize).toBe(50 * 1024 * 1024);
    });

    it('accepts valid video file', () => {
      const file = new File(['content'], 'video.mp4', { type: 'video/mp4' });
      const result = validateFile(file);
      expect(result.valid).toBe(true);
      expect(result.category).toBe('video');
      expect(result.maxSize).toBe(100 * 1024 * 1024);
    });

    it('rejects unsupported file type', () => {
      const file = new File(['content'], 'doc.txt', { type: 'text/plain' });
      const result = validateFile(file);
      expect(result.valid).toBe(false);
      expect(result.error).toContain('Unsupported file format');
    });

    it('rejects image file exceeding size limit', () => {
      const largeContent = new Uint8Array(11 * 1024 * 1024); // 11MB
      const file = new File([largeContent], 'large.jpg', { type: 'image/jpeg' });
      const result = validateFile(file);
      expect(result.valid).toBe(false);
      expect(result.error).toContain('File too large');
      expect(result.error).toContain('10MB');
      expect(result.category).toBe('image');
    });

    it('rejects PDF file exceeding size limit', () => {
      const largeContent = new Uint8Array(21 * 1024 * 1024); // 21MB
      const file = new File([largeContent], 'large.pdf', { type: 'application/pdf' });
      const result = validateFile(file);
      expect(result.valid).toBe(false);
      expect(result.error).toContain('File too large');
      expect(result.error).toContain('20MB');
    });

    it('accepts file at exact size limit', () => {
      const content = new Uint8Array(10 * 1024 * 1024); // Exactly 10MB
      const file = new File([content], 'exact.jpg', { type: 'image/jpeg' });
      const result = validateFile(file);
      expect(result.valid).toBe(true);
    });

    it('accepts different image formats', () => {
      const formats = [
        { ext: 'jpg', type: 'image/jpeg' },
        { ext: 'png', type: 'image/png' },
        { ext: 'gif', type: 'image/gif' },
        { ext: 'webp', type: 'image/webp' },
      ];

      formats.forEach(({ ext, type }) => {
        const file = new File(['content'], `test.${ext}`, { type });
        const result = validateFile(file);
        expect(result.valid).toBe(true);
        expect(result.category).toBe('image');
      });
    });

    it('accepts different audio formats', () => {
      const formats = [
        { ext: 'mp3', type: 'audio/mpeg' },
        { ext: 'wav', type: 'audio/wav' },
        { ext: 'ogg', type: 'audio/ogg' },
        { ext: 'webm', type: 'audio/webm' },
      ];

      formats.forEach(({ ext, type }) => {
        const file = new File(['content'], `test.${ext}`, { type });
        const result = validateFile(file);
        expect(result.valid).toBe(true);
        expect(result.category).toBe('audio');
      });
    });

    it('accepts different video formats', () => {
      const formats = [
        { ext: 'mp4', type: 'video/mp4' },
        { ext: 'webm', type: 'video/webm' },
        { ext: 'ogg', type: 'video/ogg' },
      ];

      formats.forEach(({ ext, type }) => {
        const file = new File(['content'], `test.${ext}`, { type });
        const result = validateFile(file);
        expect(result.valid).toBe(true);
        expect(result.category).toBe('video');
      });
    });
  });

  describe('getFileCategory', () => {
    it('returns image for image MIME types', () => {
      expect(getFileCategory('image/jpeg')).toBe('image');
      expect(getFileCategory('image/png')).toBe('image');
      expect(getFileCategory('image/gif')).toBe('image');
      expect(getFileCategory('image/webp')).toBe('image');
    });

    it('returns pdf for PDF MIME type', () => {
      expect(getFileCategory('application/pdf')).toBe('pdf');
    });

    it('returns audio for audio MIME types', () => {
      expect(getFileCategory('audio/mpeg')).toBe('audio');
      expect(getFileCategory('audio/wav')).toBe('audio');
      expect(getFileCategory('audio/ogg')).toBe('audio');
    });

    it('returns video for video MIME types', () => {
      expect(getFileCategory('video/mp4')).toBe('video');
      expect(getFileCategory('video/webm')).toBe('video');
    });

    it('returns null for unsupported MIME type', () => {
      expect(getFileCategory('text/plain')).toBe(null);
      expect(getFileCategory('application/json')).toBe(null);
      expect(getFileCategory('unknown/type')).toBe(null);
    });

    it('is case-sensitive', () => {
      expect(getFileCategory('image/jpeg')).toBe('image');
      expect(getFileCategory('IMAGE/JPEG')).toBe(null);
    });
  });

  describe('generateMarkdownForFile', () => {
    it('generates inline image syntax for images', () => {
      const result = generateMarkdownForFile(
        'photo.jpg',
        'https://example.com/photo.jpg',
        'image'
      );
      expect(result).toBe('![photo.jpg](https://example.com/photo.jpg)');
    });

    it('generates link syntax for PDF files', () => {
      const result = generateMarkdownForFile(
        'document.pdf',
        'https://example.com/doc.pdf',
        'pdf'
      );
      expect(result).toBe('[document.pdf](https://example.com/doc.pdf)');
    });

    it('generates link syntax for audio files', () => {
      const result = generateMarkdownForFile(
        'song.mp3',
        'https://example.com/song.mp3',
        'audio'
      );
      expect(result).toBe('[song.mp3](https://example.com/song.mp3)');
    });

    it('generates link syntax for video files', () => {
      const result = generateMarkdownForFile(
        'clip.mp4',
        'https://example.com/clip.mp4',
        'video'
      );
      expect(result).toBe('[clip.mp4](https://example.com/clip.mp4)');
    });

    it('handles filenames with special characters', () => {
      const result = generateMarkdownForFile(
        'my file (1).jpg',
        'https://example.com/file.jpg',
        'image'
      );
      expect(result).toBe('![my file (1).jpg](https://example.com/file.jpg)');
    });

    it('handles URLs with query parameters', () => {
      const result = generateMarkdownForFile(
        'image.jpg',
        'https://example.com/img.jpg?size=large&token=abc123',
        'image'
      );
      expect(result).toBe(
        '![image.jpg](https://example.com/img.jpg?size=large&token=abc123)'
      );
    });

    it('handles relative URLs', () => {
      const result = generateMarkdownForFile(
        'local.jpg',
        './assets/local.jpg',
        'image'
      );
      expect(result).toBe('![local.jpg](./assets/local.jpg)');
    });
  });
});
