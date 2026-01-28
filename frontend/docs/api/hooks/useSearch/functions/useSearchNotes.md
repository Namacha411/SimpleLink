[**frontend**](../../../README.md)

***

[frontend](../../../README.md) / [hooks/useSearch](../README.md) / useSearchNotes

# Function: useSearchNotes()

> **useSearchNotes**(`query`, `type`): `UseQueryResult`\<[`Note`](../../../types/notes/interfaces/Note.md)[], `Error`\>

Defined in: [hooks/useSearch.ts:18](https://github.com/Namacha411/SimpleLink/blob/e97bbb57e346bbb364fd5b901b3b2b60bfb7c81a/frontend/hooks/useSearch.ts#L18)

Hook for searching notes with different search types.

Supports full-text search, tag search, and title search.

## Parameters

### query

`string`

Search query string

### type

[`SearchType`](../../../types/search/type-aliases/SearchType.md)

Search type (fulltext, tag, or title)

## Returns

`UseQueryResult`\<[`Note`](../../../types/notes/interfaces/Note.md)[], `Error`\>

Query result with array of matching Note objects
