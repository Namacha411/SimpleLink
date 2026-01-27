[**frontend**](../../../README.md)

***

[frontend](../../../README.md) / [hooks/useImport](../README.md) / useImportNotes

# Function: useImportNotes()

> **useImportNotes**(): `object`

Defined in: [hooks/useImport.ts:26](https://github.com/Namacha411/SimpleLink/blob/e97bbb57e346bbb364fd5b901b3b2b60bfb7c81a/frontend/hooks/useImport.ts#L26)

Hook for importing notes from files.

Supports importing multiple markdown files with preview functionality.

## Returns

`object`

Import state and functions

### clearPreview()

> **clearPreview**: () => `void`

#### Returns

`void`

### importError

> **importError**: `Error` \| `null` = `importMutation.error`

### importNotes

> **importNotes**: `UseMutateFunction`\<`ImportResult`, `Error`, [`CreateNoteInput`](../../../types/notes/interfaces/CreateNoteInput.md)[], `unknown`\> = `importMutation.mutate`

### importNotesAsync

> **importNotesAsync**: `UseMutateAsyncFunction`\<`ImportResult`, `Error`, [`CreateNoteInput`](../../../types/notes/interfaces/CreateNoteInput.md)[], `unknown`\> = `importMutation.mutateAsync`

### importResult

> **importResult**: `ImportResult` \| `undefined` = `importMutation.data`

### isImporting

> **isImporting**: `boolean` = `importMutation.isPending`

### preview

> **preview**: [`CreateNoteInput`](../../../types/notes/interfaces/CreateNoteInput.md)[]

### previewFiles()

> **previewFiles**: (`files`) => `Promise`\<[`CreateNoteInput`](../../../types/notes/interfaces/CreateNoteInput.md)[]\>

#### Parameters

##### files

`File`[]

#### Returns

`Promise`\<[`CreateNoteInput`](../../../types/notes/interfaces/CreateNoteInput.md)[]\>
