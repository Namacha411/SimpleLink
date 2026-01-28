[**frontend**](../../../README.md)

***

[frontend](../../../README.md) / [hooks/useActivity](../README.md) / useActivityData

# Function: useActivityData()

> **useActivityData**(): `UseQueryResult`\<\{ `activeDays`: `number`; `activities`: [`ActivityDay`](../interfaces/ActivityDay.md)[]; `totalNotes`: `number`; \}, `Error`\>

Defined in: [hooks/useActivity.ts:40](https://github.com/Namacha411/SimpleLink/blob/e97bbb57e346bbb364fd5b901b3b2b60bfb7c81a/frontend/hooks/useActivity.ts#L40)

Hook for activity data over the past year.

Fetches daily note counts and calculates activity levels for calendar display.

## Returns

`UseQueryResult`\<\{ `activeDays`: `number`; `activities`: [`ActivityDay`](../interfaces/ActivityDay.md)[]; `totalNotes`: `number`; \}, `Error`\>

Query result with activity data, total notes, and active days
