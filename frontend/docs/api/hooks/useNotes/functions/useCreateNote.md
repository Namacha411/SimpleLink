[**frontend**](../../../README.md)

***

[frontend](../../../README.md) / [hooks/useNotes](../README.md) / useCreateNote

# Function: useCreateNote()

> **useCreateNote**(): `UseMutationResult`\<[`Note`](../../../types/notes/interfaces/Note.md), `Error`, [`CreateNoteInput`](../../../types/notes/interfaces/CreateNoteInput.md), `unknown`\>

Defined in: [hooks/useNotes.ts:91](https://github.com/Namacha411/SimpleLink/blob/e97bbb57e346bbb364fd5b901b3b2b60bfb7c81a/frontend/hooks/useNotes.ts#L91)

Create a new note mutation.

Creates a note with optional reply_to_id or repost_of_id for threads and reposts.

## Returns

`UseMutationResult`\<[`Note`](../../../types/notes/interfaces/Note.md), `Error`, [`CreateNoteInput`](../../../types/notes/interfaces/CreateNoteInput.md), `unknown`\>

Mutation function for creating notes
