[**frontend**](../../../README.md)

***

[frontend](../../../README.md) / [hooks/useExport](../README.md) / useExportAllNotes

# Function: useExportAllNotes()

> **useExportAllNotes**(): `object`

Defined in: [hooks/useExport.ts:29](https://github.com/Namacha411/SimpleLink/blob/e97bbb57e346bbb364fd5b901b3b2b60bfb7c81a/frontend/hooks/useExport.ts#L29)

Hook for exporting all notes as ZIP archive.

Fetches all non-deleted notes and downloads them as a ZIP file.

## Returns

`object`

Export state and functions with notes list

### exportAll

> **exportAll**: `UseMutateFunction`\<`void`, `Error`, `void`, `unknown`\> = `exportMutation.mutate`

### exportError

> **exportError**: `Error` \| `null` = `exportMutation.error`

### isExporting

> **isExporting**: `boolean` = `exportMutation.isPending`

### isFetching

> **isFetching**: `boolean`

### notes

> **notes**: [`Note`](../../../types/notes/interfaces/Note.md)[] \| `undefined`

### notesCount

> **notesCount**: `number`
