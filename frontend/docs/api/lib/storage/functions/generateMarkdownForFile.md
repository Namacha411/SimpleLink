[**frontend**](../../../README.md)

***

[frontend](../../../README.md) / [lib/storage](../README.md) / generateMarkdownForFile

# Function: generateMarkdownForFile()

> **generateMarkdownForFile**(`filename`, `url`, `category`): `string`

Defined in: [lib/storage.ts:107](https://github.com/Namacha411/SimpleLink/blob/e97bbb57e346bbb364fd5b901b3b2b60bfb7c81a/frontend/lib/storage.ts#L107)

Generate markdown syntax for file embedding.

Images are rendered inline, other files as links.

## Parameters

### filename

`string`

Original file name

### url

`string`

Public URL of uploaded file

### category

[`FileCategory`](../type-aliases/FileCategory.md)

File category

## Returns

`string`

Markdown string for embedding the file
