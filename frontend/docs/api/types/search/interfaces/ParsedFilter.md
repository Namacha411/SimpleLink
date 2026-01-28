[**frontend**](../../../README.md)

***

[frontend](../../../README.md) / [types/search](../README.md) / ParsedFilter

# Interface: ParsedFilter

Defined in: [types/search.ts:13](https://github.com/Namacha411/SimpleLink/blob/e97bbb57e346bbb364fd5b901b3b2b60bfb7c81a/frontend/types/search.ts#L13)

Parsed search filter from query string.

Represents a single filter condition from advanced search.

## Properties

### comparison?

> `optional` **comparison**: `"="` \| `">"` \| `"<"` \| `">="` \| `"<="`

Defined in: [types/search.ts:17](https://github.com/Namacha411/SimpleLink/blob/e97bbb57e346bbb364fd5b901b3b2b60bfb7c81a/frontend/types/search.ts#L17)

***

### endValue?

> `optional` **endValue**: `string`

Defined in: [types/search.ts:18](https://github.com/Namacha411/SimpleLink/blob/e97bbb57e346bbb364fd5b901b3b2b60bfb7c81a/frontend/types/search.ts#L18)

***

### operator?

> `optional` **operator**: `"AND"` \| `"OR"`

Defined in: [types/search.ts:16](https://github.com/Namacha411/SimpleLink/blob/e97bbb57e346bbb364fd5b901b3b2b60bfb7c81a/frontend/types/search.ts#L16)

***

### type

> **type**: `"date"` \| `"tag"` \| `"keyword"` \| `"dateRange"`

Defined in: [types/search.ts:14](https://github.com/Namacha411/SimpleLink/blob/e97bbb57e346bbb364fd5b901b3b2b60bfb7c81a/frontend/types/search.ts#L14)

***

### value

> **value**: `string`

Defined in: [types/search.ts:15](https://github.com/Namacha411/SimpleLink/blob/e97bbb57e346bbb364fd5b901b3b2b60bfb7c81a/frontend/types/search.ts#L15)
