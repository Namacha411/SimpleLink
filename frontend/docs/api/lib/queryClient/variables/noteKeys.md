[**frontend**](../../../README.md)

***

[frontend](../../../README.md) / [lib/queryClient](../README.md) / noteKeys

# Variable: noteKeys

> `const` **noteKeys**: `object`

Defined in: [lib/queryClient.ts:22](https://github.com/Namacha411/SimpleLink/blob/e97bbb57e346bbb364fd5b901b3b2b60bfb7c81a/frontend/lib/queryClient.ts#L22)

Query key factory for note-related queries.

Provides structured query keys for React Query cache management.

## Type Declaration

### activity()

> **activity**: () => readonly \[`"notes"`, `"activity"`\]

#### Returns

readonly \[`"notes"`, `"activity"`\]

### advancedSearch()

> **advancedSearch**: (`query`) => readonly \[`"notes"`, `"search"`, `"advanced"`, `string`\]

#### Parameters

##### query

`string`

#### Returns

readonly \[`"notes"`, `"search"`, `"advanced"`, `string`\]

### all

> **all**: readonly \[`"notes"`\]

### detail()

> **detail**: (`id`) => readonly \[`"notes"`, `"detail"`, `string`\]

#### Parameters

##### id

`string`

#### Returns

readonly \[`"notes"`, `"detail"`, `string`\]

### details()

> **details**: () => readonly \[`"notes"`, `"detail"`\]

#### Returns

readonly \[`"notes"`, `"detail"`\]

### list()

> **list**: (`filters`) => readonly \[`"notes"`, `"list"`, `Record`\<`string`, `unknown`\>\]

#### Parameters

##### filters

`Record`\<`string`, `unknown`\>

#### Returns

readonly \[`"notes"`, `"list"`, `Record`\<`string`, `unknown`\>\]

### lists()

> **lists**: () => readonly \[`"notes"`, `"list"`\]

#### Returns

readonly \[`"notes"`, `"list"`\]

### search()

> **search**: (`query`, `type`) => readonly \[`"notes"`, `"search"`, `string`, `string`\]

#### Parameters

##### query

`string`

##### type

`string`

#### Returns

readonly \[`"notes"`, `"search"`, `string`, `string`\]
