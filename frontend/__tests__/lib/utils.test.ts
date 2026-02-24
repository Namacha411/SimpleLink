import { describe, it, expect } from 'vitest';
import { cn } from '@/lib/utils';

describe('utils', () => {
  describe('cn', () => {
    it('merges class names', () => {
      expect(cn('class1', 'class2')).toBe('class1 class2');
    });

    it('handles conditional classes', () => {
      expect(cn('base', true && 'conditional', false && 'excluded')).toBe(
        'base conditional'
      );
    });

    it('resolves Tailwind class conflicts', () => {
      // tailwind-merge should keep the last conflicting class
      const result = cn('p-4', 'p-2');
      expect(result).toBe('p-2');
    });

    it('handles arrays of classes', () => {
      expect(cn(['class1', 'class2'], 'class3')).toBe('class1 class2 class3');
    });

    it('handles objects with conditional classes', () => {
      const result = cn({
        base: true,
        active: true,
        disabled: false,
      });
      expect(result).toBe('base active');
    });

    it('handles undefined and null values', () => {
      expect(cn('base', undefined, null, 'end')).toBe('base end');
    });

    it('handles empty string', () => {
      expect(cn('')).toBe('');
    });

    it('handles duplicate classes', () => {
      // Note: clsx doesn't deduplicate by default, but that's okay
      const result = cn('class1', 'class1', 'class2');
      expect(result).toContain('class1');
      expect(result).toContain('class2');
    });

    it('resolves complex Tailwind conflicts', () => {
      // Last value wins for conflicting utilities
      expect(cn('bg-red-500', 'bg-blue-500')).toBe('bg-blue-500');
      expect(cn('text-lg', 'text-sm', 'text-xl')).toBe('text-xl');
    });

    it('preserves non-conflicting Tailwind classes', () => {
      const result = cn('p-4', 'bg-red-500', 'm-2');
      expect(result).toContain('p-4');
      expect(result).toContain('bg-red-500');
      expect(result).toContain('m-2');
    });

    it('handles mixed input types', () => {
      const result = cn(
        'base',
        ['array1', 'array2'],
        { conditional: true, excluded: false },
        undefined,
        'end'
      );
      expect(result).toBe('base array1 array2 conditional end');
    });
  });
});
