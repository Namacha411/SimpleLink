import { describe, it, expect } from 'vitest';
import { parseMarkdownFile } from '@/lib/import';

describe('import utilities', () => {
  describe('parseMarkdownFile', () => {
    it('parses content without frontmatter', () => {
      const content = '# My Note\n\nThis is the content.';
      const result = parseMarkdownFile(content);
      expect(result.content).toBe('# My Note\n\nThis is the content.');
    });

    it('strips frontmatter and returns only content', () => {
      const content = `---
id: 123
created_at: 2024-01-15T10:30:45.123Z
updated_at: 2024-01-16T12:00:00.000Z
---
# My Note

This is the content.`;
      const result = parseMarkdownFile(content);
      expect(result.content).toBe('# My Note\n\nThis is the content.');
      expect(result.content).not.toContain('---');
      expect(result.content).not.toContain('id:');
    });

    it('handles frontmatter with reply_to_id', () => {
      const content = `---
id: 123
reply_to_id: parent-id
---
Content here`;
      const result = parseMarkdownFile(content);
      expect(result.content).toBe('Content here');
    });

    it('handles frontmatter with repost_of_id', () => {
      const content = `---
id: 123
repost_of_id: original-id
---
Content here`;
      const result = parseMarkdownFile(content);
      expect(result.content).toBe('Content here');
    });

    it('trims whitespace from content', () => {
      const content = `---
id: 123
---

   Content with spaces

`;
      const result = parseMarkdownFile(content);
      expect(result.content).toBe('Content with spaces');
    });

    it('handles empty content after frontmatter', () => {
      const content = `---
id: 123
---

`;
      const result = parseMarkdownFile(content);
      expect(result.content).toBe('');
    });

    it('handles frontmatter with colon in value', () => {
      const content = `---
id: 123
title: Note: Important Stuff
created_at: 2024-01-15T10:30:45.123Z
---
Content`;
      const result = parseMarkdownFile(content);
      expect(result.content).toBe('Content');
    });

    it('handles malformed frontmatter gracefully', () => {
      const content = `---
this is not valid yaml
---
Content`;
      const result = parseMarkdownFile(content);
      expect(result.content).toBe('Content');
    });

    it('does not strip code blocks with --- delimiter', () => {
      const content = `# Code Example

\`\`\`
---
some: yaml
---
\`\`\`

More content`;
      const result = parseMarkdownFile(content);
      expect(result.content).toContain('```');
      expect(result.content).toContain('some: yaml');
    });

    it('handles only frontmatter without content', () => {
      const content = `---
id: 123
---`;
      const result = parseMarkdownFile(content);
      // When there's no content after frontmatter, the regex doesn't match
      // so the whole string is returned as content, then trimmed
      expect(result.content).toBe('---\nid: 123\n---');
    });

    it('preserves newlines in content', () => {
      const content = `---
id: 123
---
Line 1

Line 2

Line 3`;
      const result = parseMarkdownFile(content);
      expect(result.content).toBe('Line 1\n\nLine 2\n\nLine 3');
    });
  });
});
