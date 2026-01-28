[**frontend**](../../../README.md)

***

[frontend](../../../README.md) / [lib/import](../README.md) / parseMultipleFiles

# Function: parseMultipleFiles()

> **parseMultipleFiles**(`files`): `Promise`\<[`CreateNoteInput`](../../../types/notes/interfaces/CreateNoteInput.md)[]\>

Defined in: [lib/import.ts:93](https://github.com/Namacha411/SimpleLink/blob/e97bbb57e346bbb364fd5b901b3b2b60bfb7c81a/frontend/lib/import.ts#L93)

Parse multiple markdown files for import.

Only processes .md and .txt files.

## Parameters

### files

`File`[]

Array of files to parse

## Returns

`Promise`\<[`CreateNoteInput`](../../../types/notes/interfaces/CreateNoteInput.md)[]\>

Promise resolving to array of CreateNoteInput objects
