import { describe, it, expect } from 'vitest';
import { filtersToParams } from '@/hooks/useAdvancedSearch';
import type { ParsedFilter } from '@/types/search';

describe('useAdvancedSearch timezone behavior', () => {
  describe('Date search with exact match', () => {
    it('correctly handles date search in local timezone', () => {
      const filters: ParsedFilter[] = [
        {
          type: 'date',
          value: '2024-01-15',
          comparison: '=',
          operator: 'AND',
        },
      ];

      const params = filtersToParams(filters);

      // Parse the ISO strings back to dates
      const startDate = new Date(params.dateStart!);
      const endDate = new Date(params.dateEnd!);

      // Verify start date is at 00:00:00 local time
      expect(startDate.getFullYear()).toBe(2024);
      expect(startDate.getMonth()).toBe(0); // January is 0
      expect(startDate.getDate()).toBe(15);
      expect(startDate.getHours()).toBe(0);
      expect(startDate.getMinutes()).toBe(0);
      expect(startDate.getSeconds()).toBe(0);

      // Verify end date is at 23:59:59 local time
      expect(endDate.getFullYear()).toBe(2024);
      expect(endDate.getMonth()).toBe(0); // January is 0
      expect(endDate.getDate()).toBe(15);
      expect(endDate.getHours()).toBe(23);
      expect(endDate.getMinutes()).toBe(59);
      expect(endDate.getSeconds()).toBe(59);

      // Verify the dates are valid ISO strings
      expect(params.dateStart).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
      expect(params.dateEnd).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
    });

    it('creates a 24-hour range for the entire day', () => {
      const filters: ParsedFilter[] = [
        {
          type: 'date',
          value: '2024-06-15',
          comparison: '=',
          operator: 'AND',
        },
      ];

      const params = filtersToParams(filters);
      const startDate = new Date(params.dateStart!);
      const endDate = new Date(params.dateEnd!);

      // Calculate the difference in milliseconds
      const diffMs = endDate.getTime() - startDate.getTime();
      
      // Should be approximately 24 hours minus 1 millisecond
      // (23:59:59.999 - 00:00:00.000 = 86399999 ms)
      // Note: This could vary slightly during DST transitions, but for most dates
      // it should be within this range. We use a wider tolerance to account for edge cases.
      expect(diffMs).toBeGreaterThan(82800000); // At least 23 hours (DST spring forward)
      expect(diffMs).toBeLessThan(90000000); // Less than 25 hours (DST fall back)

      // Verify both dates are on the same day in local timezone
      // (unless there's a DST transition, but that's acceptable)
      expect(startDate.getDate()).toBe(15);
      expect(endDate.getDate()).toBe(15);
      expect(startDate.getMonth()).toBe(endDate.getMonth());
      expect(startDate.getFullYear()).toBe(endDate.getFullYear());
    });

    it('handles date search for different months', () => {
      const testCases = [
        '2024-01-01', // Start of year
        '2024-02-29', // Leap year
        '2024-06-30', // End of June
        '2024-12-31', // End of year
      ];

      for (const date of testCases) {
        const filters: ParsedFilter[] = [
          {
            type: 'date',
            value: date,
            comparison: '=',
            operator: 'AND',
          },
        ];

        const params = filtersToParams(filters);
        const startDate = new Date(params.dateStart!);
        const endDate = new Date(params.dateEnd!);

        // Parse expected date components
        const [year, month, day] = date.split('-').map(Number);

        // Verify start and end are on the correct day
        expect(startDate.getFullYear()).toBe(year);
        expect(startDate.getMonth()).toBe(month - 1); // JS months are 0-indexed
        expect(startDate.getDate()).toBe(day);
        
        expect(endDate.getFullYear()).toBe(year);
        expect(endDate.getMonth()).toBe(month - 1);
        expect(endDate.getDate()).toBe(day);

        // Verify start is at midnight
        expect(startDate.getHours()).toBe(0);
        expect(startDate.getMinutes()).toBe(0);
        expect(startDate.getSeconds()).toBe(0);

        // Verify end is at 23:59:59
        expect(endDate.getHours()).toBe(23);
        expect(endDate.getMinutes()).toBe(59);
        expect(endDate.getSeconds()).toBe(59);
      }
    });

    it('demonstrates timezone issue is fixed', () => {
      // This test demonstrates that the fix correctly handles timezones
      const filters: ParsedFilter[] = [
        {
          type: 'date',
          value: '2024-01-15',
          comparison: '=',
          operator: 'AND',
        },
      ];

      const params = filtersToParams(filters);

      // The old buggy behavior would have been:
      // dateStart = '2024-01-15T00:00:00.000Z' (always UTC)
      // dateEnd = '2024-01-15T23:59:59.999Z' (always UTC)
      
      // The new correct behavior:
      // - Creates Date objects in local timezone
      // - Converts them to ISO format which PostgreSQL can handle
      // - PostgreSQL's TIMESTAMPTZ will compare correctly

      // Verify the dates are ISO strings (include timezone info)
      expect(params.dateStart).toBeDefined();
      expect(params.dateEnd).toBeDefined();
      expect(typeof params.dateStart).toBe('string');
      expect(typeof params.dateEnd).toBe('string');

      // Verify they can be parsed back to valid dates
      const start = new Date(params.dateStart!);
      const end = new Date(params.dateEnd!);
      expect(start.toString()).not.toBe('Invalid Date');
      expect(end.toString()).not.toBe('Invalid Date');

      // Most importantly: verify they represent the correct local day
      expect(start.getDate()).toBe(15);
      expect(end.getDate()).toBe(15);
    });
  });

  describe('Date comparisons (>, <, >=, <=)', () => {
    it('does not modify date strings for comparison operators', () => {
      const testCases = [
        { comparison: '>' as const, expectedStart: '2024-01-15', expectedEnd: undefined },
        { comparison: '>=' as const, expectedStart: '2024-01-15', expectedEnd: undefined },
        { comparison: '<' as const, expectedStart: undefined, expectedEnd: '2024-01-15' },
        { comparison: '<=' as const, expectedStart: undefined, expectedEnd: '2024-01-15' },
      ];

      for (const { comparison, expectedStart, expectedEnd } of testCases) {
        const filters: ParsedFilter[] = [
          {
            type: 'date',
            value: '2024-01-15',
            comparison,
            operator: 'AND',
          },
        ];

        const params = filtersToParams(filters);
        expect(params.dateStart).toBe(expectedStart);
        expect(params.dateEnd).toBe(expectedEnd);
      }
    });
  });
});
