[**frontend**](../../../README.md)

***

[frontend](../../../README.md) / [hooks/useNotes](../README.md) / useNoteIncludingDeleted

# Function: useNoteIncludingDeleted()

> **useNoteIncludingDeleted**(`id`): `UseQueryResult`\<[`Note`](../../../types/notes/interfaces/Note.md), `Error`\>

Defined in: [hooks/useNotes.ts:65](https://github.com/Namacha411/SimpleLink/blob/e97bbb57e346bbb364fd5b901b3b2b60bfb7c81a/frontend/hooks/useNotes.ts#L65)

Fetch a single note by ID including deleted notes.

Used for displaying reply/quote context for deleted parent notes.

## Parameters

### id

Note ID to fetch

`string` | `null` | `undefined`

## Returns

`UseQueryResult`\<[`Note`](../../../types/notes/interfaces/Note.md), `Error`\>

Query result with a single Note object (may be soft-deleted)
