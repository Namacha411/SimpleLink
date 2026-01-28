[**frontend**](../../../README.md)

***

[frontend](../../../README.md) / [hooks/useAdvancedSearch](../README.md) / filtersToParams

# Function: filtersToParams()

> **filtersToParams**(`filters`): [`AdvancedSearchParams`](../../../types/search/interfaces/AdvancedSearchParams.md)

Defined in: [hooks/useAdvancedSearch.ts:174](https://github.com/Namacha411/SimpleLink/blob/e97bbb57e346bbb364fd5b901b3b2b60bfb7c81a/frontend/hooks/useAdvancedSearch.ts#L174)

Convert parsed filters to search parameters for the RPC function.

Transforms parsed filters into the format expected by search_notes_advanced RPC.

## Parameters

### filters

[`ParsedFilter`](../../../types/search/interfaces/ParsedFilter.md)[]

Array of parsed filters from query string

## Returns

[`AdvancedSearchParams`](../../../types/search/interfaces/AdvancedSearchParams.md)

Search parameters for database query
