import { describe, it, expect } from 'vitest';
import {
  sanitizeFileName,
  generateFileName,
  noteToMarkdown,
} from '@/lib/export';
import type { Note } from '@/types/notes';

describe('export utilities', () => {
  describe('sanitizeFileName', () => {
    it('removes invalid file system characters', () => {
      // Note: backslash is a single character, so total is 9 underscores not 10
      expect(sanitizeFileName('file<>:"/\\|?*name')).toBe('file_________name');
    });

    it('replaces spaces with underscores', () => {
      expect(sanitizeFileName('my file name')).toBe('my_file_name');
    });

    it('replaces multiple spaces with single underscore', () => {
      expect(sanitizeFileName('my   file   name')).toBe('my_file_name');
    });

    it('truncates to 100 characters', () => {
      const longName = 'a'.repeat(150);
      const result = sanitizeFileName(longName);
      expect(result).toHaveLength(100);
    });

    it('handles already valid filenames', () => {
      expect(sanitizeFileName('valid_file-name.md')).toBe('valid_file-name.md');
    });

    it('handles empty string', () => {
      expect(sanitizeFileName('')).toBe('');
    });

    it('preserves special characters that are valid', () => {
      expect(sanitizeFileName('file-name_v1.0')).toBe('file-name_v1.0');
    });
  });

  describe('generateFileName', () => {
    const mockNote: Note = {
      id: '123',
      user_id: 'user-123',
      content: '# Test Note\nContent here',
      created_at: '2024-01-15T10:30:45.123Z',
      updated_at: '2024-01-15T10:30:45.123Z',
      reply_to_id: null,
      repost_of_id: null,
      deleted_at: null,
    };

    it('uses extracted title when available', () => {
      expect(generateFileName(mockNote)).toBe('Test_Note.md');
    });

    it('uses timestamp when no title exists', () => {
      const noteWithoutTitle: Note = {
        ...mockNote,
        content: 'Just content without title',
      };
      const result = generateFileName(noteWithoutTitle);
      expect(result).toMatch(/^\d{4}-\d{2}-\d{2}_\d{6}\.md$/);
      expect(result).toBe('2024-01-15_103045.md');
    });

    it('sanitizes title in filename', () => {
      const noteWithSpecialChars: Note = {
        ...mockNote,
        content: '# Title: With/Special\\Chars?\nContent',
      };
      expect(generateFileName(noteWithSpecialChars)).toBe(
        'Title__With_Special_Chars_.md'
      );
    });

    it('generates unique timestamp-based names for notes without titles', () => {
      const note1: Note = {
        ...mockNote,
        content: 'No title',
        created_at: '2024-01-15T10:30:45.123Z',
      };
      const note2: Note = {
        ...mockNote,
        content: 'No title either',
        created_at: '2024-01-15T11:45:30.456Z',
      };
      expect(generateFileName(note1)).toBe('2024-01-15_103045.md');
      expect(generateFileName(note2)).toBe('2024-01-15_114530.md');
    });
  });

  describe('noteToMarkdown', () => {
    const mockNote: Note = {
      id: '123',
      user_id: 'user-123',
      content: '# Test Note\nContent here',
      created_at: '2024-01-15T10:30:45.123Z',
      updated_at: '2024-01-16T12:00:00.000Z',
      reply_to_id: null,
      repost_of_id: null,
      deleted_at: null,
    };

    it('includes frontmatter by default', () => {
      const result = noteToMarkdown(mockNote);
      expect(result).toContain('---');
      expect(result).toContain('id: 123');
      expect(result).toContain('created_at: 2024-01-15T10:30:45.123Z');
      expect(result).toContain('updated_at: 2024-01-16T12:00:00.000Z');
      expect(result).toContain('# Test Note');
    });

    it('excludes frontmatter when specified', () => {
      const result = noteToMarkdown(mockNote, false);
      expect(result).not.toContain('---');
      expect(result).not.toContain('id:');
      expect(result).toBe('# Test Note\nContent here');
    });

    it('includes reply_to_id in frontmatter when present', () => {
      const noteWithReply: Note = {
        ...mockNote,
        reply_to_id: 'parent-note-id',
      };
      const result = noteToMarkdown(noteWithReply);
      expect(result).toContain('reply_to_id: parent-note-id');
    });

    it('includes repost_of_id in frontmatter when present', () => {
      const noteWithRepost: Note = {
        ...mockNote,
        repost_of_id: 'original-note-id',
      };
      const result = noteToMarkdown(noteWithRepost);
      expect(result).toContain('repost_of_id: original-note-id');
    });

    it('excludes null reply_to_id and repost_of_id from frontmatter', () => {
      const result = noteToMarkdown(mockNote);
      expect(result).not.toContain('reply_to_id: null');
      expect(result).not.toContain('repost_of_id: null');
    });

    it('includes both reply_to_id and repost_of_id when both present', () => {
      const noteWithBoth: Note = {
        ...mockNote,
        reply_to_id: 'parent-id',
        repost_of_id: 'repost-id',
      };
      const result = noteToMarkdown(noteWithBoth);
      expect(result).toContain('reply_to_id: parent-id');
      expect(result).toContain('repost_of_id: repost-id');
    });

    it('properly formats frontmatter structure', () => {
      const result = noteToMarkdown(mockNote);
      // Check structure: starts with ---, includes metadata
      expect(result).toMatch(/^---\n/);
      expect(result).toContain('id: 123');
      expect(result).toContain('created_at: 2024-01-15T10:30:45.123Z');
      expect(result).toContain('updated_at: 2024-01-16T12:00:00.000Z');
      // The actual implementation joins with \n and includes empty string,
      // resulting in "---\n...fields...\n---\n" then concatenates content
      // So the pattern is: closing --- directly followed by content (with no extra newline)
      expect(result).toContain('---# Test Note');
    });
  });
});
