[**frontend**](../../../README.md)

***

[frontend](../../../README.md) / [lib/import](../README.md) / parseMarkdownFile

# Function: parseMarkdownFile()

> **parseMarkdownFile**(`fileContent`): [`CreateNoteInput`](../../../types/notes/interfaces/CreateNoteInput.md)

Defined in: [lib/import.ts:62](https://github.com/Namacha411/SimpleLink/blob/e97bbb57e346bbb364fd5b901b3b2b60bfb7c81a/frontend/lib/import.ts#L62)

Parse markdown file content to note input.

Extracts and parses frontmatter, returns only content.

## Parameters

### fileContent

`string`

Raw markdown file content

## Returns

[`CreateNoteInput`](../../../types/notes/interfaces/CreateNoteInput.md)

CreateNoteInput with parsed content
