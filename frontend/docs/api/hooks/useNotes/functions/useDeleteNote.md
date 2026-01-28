[**frontend**](../../../README.md)

***

[frontend](../../../README.md) / [hooks/useNotes](../README.md) / useDeleteNote

# Function: useDeleteNote()

> **useDeleteNote**(): `UseMutationResult`\<`void`, `Error`, `string`, `unknown`\>

Defined in: [hooks/useNotes.ts:164](https://github.com/Namacha411/SimpleLink/blob/e97bbb57e346bbb364fd5b901b3b2b60bfb7c81a/frontend/hooks/useNotes.ts#L164)

Soft delete a note mutation.

Marks note as deleted by setting deleted_at timestamp.
Note remains in database for potential restoration.

## Returns

`UseMutationResult`\<`void`, `Error`, `string`, `unknown`\>

Mutation function for soft deleting notes
