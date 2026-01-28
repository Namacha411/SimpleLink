[**frontend**](../../../README.md)

***

[frontend](../../../README.md) / [lib/export](../README.md) / notesToZip

# Function: notesToZip()

> **notesToZip**(`notes`): `Promise`\<`Blob`\>

Defined in: [lib/export.ts:74](https://github.com/Namacha411/SimpleLink/blob/e97bbb57e346bbb364fd5b901b3b2b60bfb7c81a/frontend/lib/export.ts#L74)

Convert multiple notes to ZIP archive blob.

Handles duplicate filenames by appending counter.

## Parameters

### notes

[`Note`](../../../types/notes/interfaces/Note.md)[]

Array of notes to export

## Returns

`Promise`\<`Blob`\>

Promise resolving to ZIP blob
