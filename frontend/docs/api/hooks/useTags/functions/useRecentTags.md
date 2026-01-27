[**frontend**](../../../README.md)

***

[frontend](../../../README.md) / [hooks/useTags](../README.md) / useRecentTags

# Function: useRecentTags()

> **useRecentTags**(`limit`): `UseQueryResult`\<[`TagInfo`](../interfaces/TagInfo.md)[], `Error`\>

Defined in: [hooks/useTags.ts:29](https://github.com/Namacha411/SimpleLink/blob/e97bbb57e346bbb364fd5b901b3b2b60bfb7c81a/frontend/hooks/useTags.ts#L29)

Fetch recent tags with usage frequency.

## Parameters

### limit

`number` = `10`

Maximum number of tags to return

## Returns

`UseQueryResult`\<[`TagInfo`](../interfaces/TagInfo.md)[], `Error`\>

Query result with array of TagInfo objects
