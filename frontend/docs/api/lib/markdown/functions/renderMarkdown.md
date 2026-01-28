[**frontend**](../../../README.md)

***

[frontend](../../../README.md) / [lib/markdown](../README.md) / renderMarkdown

# Function: renderMarkdown()

> **renderMarkdown**(`content`): `string`

Defined in: [lib/markdown.ts:66](https://github.com/Namacha411/SimpleLink/blob/e97bbb57e346bbb364fd5b901b3b2b60bfb7c81a/frontend/lib/markdown.ts#L66)

Render markdown to sanitized HTML.

Uses marked for parsing and DOMPurify for XSS protection.

## Parameters

### content

`string`

Markdown content to render

## Returns

`string`

Sanitized HTML string
