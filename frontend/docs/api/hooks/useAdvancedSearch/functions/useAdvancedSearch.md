[**frontend**](../../../README.md)

***

[frontend](../../../README.md) / [hooks/useAdvancedSearch](../README.md) / useAdvancedSearch

# Function: useAdvancedSearch()

> **useAdvancedSearch**(`query`): \{ `data`: [`Note`](../../../types/notes/interfaces/Note.md)[]; `dataUpdatedAt`: `number`; `error`: `Error`; `errorUpdateCount`: `number`; `errorUpdatedAt`: `number`; `failureCount`: `number`; `failureReason`: `Error` \| `null`; `fetchStatus`: `FetchStatus`; `isEnabled`: `boolean`; `isError`: `true`; `isFetched`: `boolean`; `isFetchedAfterMount`: `boolean`; `isFetching`: `boolean`; `isInitialLoading`: `boolean`; `isLoading`: `false`; `isLoadingError`: `false`; `isPaused`: `boolean`; `isPending`: `false`; `isPlaceholderData`: `false`; `isRefetchError`: `true`; `isRefetching`: `boolean`; `isStale`: `boolean`; `isSuccess`: `false`; `parsedQuery`: [`ParsedQuery`](../../../types/search/interfaces/ParsedQuery.md); `promise`: `Promise`\<[`Note`](../../../types/notes/interfaces/Note.md)[]\>; `refetch`: (`options?`) => `Promise`\<`QueryObserverResult`\<[`Note`](../../../types/notes/interfaces/Note.md)[], `Error`\>\>; `searchParams`: [`AdvancedSearchParams`](../../../types/search/interfaces/AdvancedSearchParams.md); `status`: `"error"`; \} \| \{ `data`: [`Note`](../../../types/notes/interfaces/Note.md)[]; `dataUpdatedAt`: `number`; `error`: `null`; `errorUpdateCount`: `number`; `errorUpdatedAt`: `number`; `failureCount`: `number`; `failureReason`: `Error` \| `null`; `fetchStatus`: `FetchStatus`; `isEnabled`: `boolean`; `isError`: `false`; `isFetched`: `boolean`; `isFetchedAfterMount`: `boolean`; `isFetching`: `boolean`; `isInitialLoading`: `boolean`; `isLoading`: `false`; `isLoadingError`: `false`; `isPaused`: `boolean`; `isPending`: `false`; `isPlaceholderData`: `false`; `isRefetchError`: `false`; `isRefetching`: `boolean`; `isStale`: `boolean`; `isSuccess`: `true`; `parsedQuery`: [`ParsedQuery`](../../../types/search/interfaces/ParsedQuery.md); `promise`: `Promise`\<[`Note`](../../../types/notes/interfaces/Note.md)[]\>; `refetch`: (`options?`) => `Promise`\<`QueryObserverResult`\<[`Note`](../../../types/notes/interfaces/Note.md)[], `Error`\>\>; `searchParams`: [`AdvancedSearchParams`](../../../types/search/interfaces/AdvancedSearchParams.md); `status`: `"success"`; \} \| \{ `data`: `undefined`; `dataUpdatedAt`: `number`; `error`: `Error`; `errorUpdateCount`: `number`; `errorUpdatedAt`: `number`; `failureCount`: `number`; `failureReason`: `Error` \| `null`; `fetchStatus`: `FetchStatus`; `isEnabled`: `boolean`; `isError`: `true`; `isFetched`: `boolean`; `isFetchedAfterMount`: `boolean`; `isFetching`: `boolean`; `isInitialLoading`: `boolean`; `isLoading`: `false`; `isLoadingError`: `true`; `isPaused`: `boolean`; `isPending`: `false`; `isPlaceholderData`: `false`; `isRefetchError`: `false`; `isRefetching`: `boolean`; `isStale`: `boolean`; `isSuccess`: `false`; `parsedQuery`: [`ParsedQuery`](../../../types/search/interfaces/ParsedQuery.md); `promise`: `Promise`\<[`Note`](../../../types/notes/interfaces/Note.md)[]\>; `refetch`: (`options?`) => `Promise`\<`QueryObserverResult`\<[`Note`](../../../types/notes/interfaces/Note.md)[], `Error`\>\>; `searchParams`: [`AdvancedSearchParams`](../../../types/search/interfaces/AdvancedSearchParams.md); `status`: `"error"`; \} \| \{ `data`: `undefined`; `dataUpdatedAt`: `number`; `error`: `null`; `errorUpdateCount`: `number`; `errorUpdatedAt`: `number`; `failureCount`: `number`; `failureReason`: `Error` \| `null`; `fetchStatus`: `FetchStatus`; `isEnabled`: `boolean`; `isError`: `false`; `isFetched`: `boolean`; `isFetchedAfterMount`: `boolean`; `isFetching`: `boolean`; `isInitialLoading`: `boolean`; `isLoading`: `true`; `isLoadingError`: `false`; `isPaused`: `boolean`; `isPending`: `true`; `isPlaceholderData`: `false`; `isRefetchError`: `false`; `isRefetching`: `boolean`; `isStale`: `boolean`; `isSuccess`: `false`; `parsedQuery`: [`ParsedQuery`](../../../types/search/interfaces/ParsedQuery.md); `promise`: `Promise`\<[`Note`](../../../types/notes/interfaces/Note.md)[]\>; `refetch`: (`options?`) => `Promise`\<`QueryObserverResult`\<[`Note`](../../../types/notes/interfaces/Note.md)[], `Error`\>\>; `searchParams`: [`AdvancedSearchParams`](../../../types/search/interfaces/AdvancedSearchParams.md); `status`: `"pending"`; \} \| \{ `data`: `undefined`; `dataUpdatedAt`: `number`; `error`: `null`; `errorUpdateCount`: `number`; `errorUpdatedAt`: `number`; `failureCount`: `number`; `failureReason`: `Error` \| `null`; `fetchStatus`: `FetchStatus`; `isEnabled`: `boolean`; `isError`: `false`; `isFetched`: `boolean`; `isFetchedAfterMount`: `boolean`; `isFetching`: `boolean`; `isInitialLoading`: `boolean`; `isLoading`: `boolean`; `isLoadingError`: `false`; `isPaused`: `boolean`; `isPending`: `true`; `isPlaceholderData`: `false`; `isRefetchError`: `false`; `isRefetching`: `boolean`; `isStale`: `boolean`; `isSuccess`: `false`; `parsedQuery`: [`ParsedQuery`](../../../types/search/interfaces/ParsedQuery.md); `promise`: `Promise`\<[`Note`](../../../types/notes/interfaces/Note.md)[]\>; `refetch`: (`options?`) => `Promise`\<`QueryObserverResult`\<[`Note`](../../../types/notes/interfaces/Note.md)[], `Error`\>\>; `searchParams`: [`AdvancedSearchParams`](../../../types/search/interfaces/AdvancedSearchParams.md); `status`: `"pending"`; \} \| \{ `data`: [`Note`](../../../types/notes/interfaces/Note.md)[]; `dataUpdatedAt`: `number`; `error`: `null`; `errorUpdateCount`: `number`; `errorUpdatedAt`: `number`; `failureCount`: `number`; `failureReason`: `Error` \| `null`; `fetchStatus`: `FetchStatus`; `isEnabled`: `boolean`; `isError`: `false`; `isFetched`: `boolean`; `isFetchedAfterMount`: `boolean`; `isFetching`: `boolean`; `isInitialLoading`: `boolean`; `isLoading`: `false`; `isLoadingError`: `false`; `isPaused`: `boolean`; `isPending`: `false`; `isPlaceholderData`: `true`; `isRefetchError`: `false`; `isRefetching`: `boolean`; `isStale`: `boolean`; `isSuccess`: `true`; `parsedQuery`: [`ParsedQuery`](../../../types/search/interfaces/ParsedQuery.md); `promise`: `Promise`\<[`Note`](../../../types/notes/interfaces/Note.md)[]\>; `refetch`: (`options?`) => `Promise`\<`QueryObserverResult`\<[`Note`](../../../types/notes/interfaces/Note.md)[], `Error`\>\>; `searchParams`: [`AdvancedSearchParams`](../../../types/search/interfaces/AdvancedSearchParams.md); `status`: `"success"`; \}

Defined in: [hooks/useAdvancedSearch.ts:222](https://github.com/Namacha411/SimpleLink/blob/e97bbb57e346bbb364fd5b901b3b2b60bfb7c81a/frontend/hooks/useAdvancedSearch.ts#L222)

Hook for advanced search functionality.

Parses search queries and retrieves notes matching keywords, tags, and date ranges.

## Parameters

### query

`string`

Search query string

## Returns

\{ `data`: [`Note`](../../../types/notes/interfaces/Note.md)[]; `dataUpdatedAt`: `number`; `error`: `Error`; `errorUpdateCount`: `number`; `errorUpdatedAt`: `number`; `failureCount`: `number`; `failureReason`: `Error` \| `null`; `fetchStatus`: `FetchStatus`; `isEnabled`: `boolean`; `isError`: `true`; `isFetched`: `boolean`; `isFetchedAfterMount`: `boolean`; `isFetching`: `boolean`; `isInitialLoading`: `boolean`; `isLoading`: `false`; `isLoadingError`: `false`; `isPaused`: `boolean`; `isPending`: `false`; `isPlaceholderData`: `false`; `isRefetchError`: `true`; `isRefetching`: `boolean`; `isStale`: `boolean`; `isSuccess`: `false`; `parsedQuery`: [`ParsedQuery`](../../../types/search/interfaces/ParsedQuery.md); `promise`: `Promise`\<[`Note`](../../../types/notes/interfaces/Note.md)[]\>; `refetch`: (`options?`) => `Promise`\<`QueryObserverResult`\<[`Note`](../../../types/notes/interfaces/Note.md)[], `Error`\>\>; `searchParams`: [`AdvancedSearchParams`](../../../types/search/interfaces/AdvancedSearchParams.md); `status`: `"error"`; \}

### data

> **data**: [`Note`](../../../types/notes/interfaces/Note.md)[]

The last successfully resolved data for the query.

### dataUpdatedAt

> **dataUpdatedAt**: `number`

The timestamp for when the query most recently returned the `status` as `"success"`.

### error

> **error**: `Error`

The error object for the query, if an error was thrown.
- Defaults to `null`.

### errorUpdateCount

> **errorUpdateCount**: `number`

The sum of all errors.

### errorUpdatedAt

> **errorUpdatedAt**: `number`

The timestamp for when the query most recently returned the `status` as `"error"`.

### failureCount

> **failureCount**: `number`

The failure count for the query.
- Incremented every time the query fails.
- Reset to `0` when the query succeeds.

### failureReason

> **failureReason**: `Error` \| `null`

The failure reason for the query retry.
- Reset to `null` when the query succeeds.

### fetchStatus

> **fetchStatus**: `FetchStatus`

The fetch status of the query.
- `fetching`: Is `true` whenever the queryFn is executing, which includes initial `pending` as well as background refetch.
- `paused`: The query wanted to fetch, but has been `paused`.
- `idle`: The query is not fetching.
- See [Network Mode](https://tanstack.com/query/latest/docs/framework/react/guides/network-mode) for more information.

### isEnabled

> **isEnabled**: `boolean`

`true` if this observer is enabled, `false` otherwise.

### isError

> **isError**: `true`

A derived boolean from the `status` variable, provided for convenience.
- `true` if the query attempt resulted in an error.

### isFetched

> **isFetched**: `boolean`

Will be `true` if the query has been fetched.

### isFetchedAfterMount

> **isFetchedAfterMount**: `boolean`

Will be `true` if the query has been fetched after the component mounted.
- This property can be used to not show any previously cached data.

### isFetching

> **isFetching**: `boolean`

A derived boolean from the `fetchStatus` variable, provided for convenience.
- `true` whenever the `queryFn` is executing, which includes initial `pending` as well as background refetch.

### ~~isInitialLoading~~

> **isInitialLoading**: `boolean`

#### Deprecated

`isInitialLoading` is being deprecated in favor of `isLoading`
and will be removed in the next major version.

### isLoading

> **isLoading**: `false`

Is `true` whenever the first fetch for a query is in-flight.
- Is the same as `isFetching && isPending`.

### isLoadingError

> **isLoadingError**: `false`

Will be `true` if the query failed while fetching for the first time.

### isPaused

> **isPaused**: `boolean`

A derived boolean from the `fetchStatus` variable, provided for convenience.
- The query wanted to fetch, but has been `paused`.

### isPending

> **isPending**: `false`

Will be `pending` if there's no cached data and no query attempt was finished yet.

### isPlaceholderData

> **isPlaceholderData**: `false`

Will be `true` if the data shown is the placeholder data.

### isRefetchError

> **isRefetchError**: `true`

Will be `true` if the query failed while refetching.

### isRefetching

> **isRefetching**: `boolean`

Is `true` whenever a background refetch is in-flight, which _does not_ include initial `pending`.
- Is the same as `isFetching && !isPending`.

### isStale

> **isStale**: `boolean`

Will be `true` if the data in the cache is invalidated or if the data is older than the given `staleTime`.

### isSuccess

> **isSuccess**: `false`

A derived boolean from the `status` variable, provided for convenience.
- `true` if the query has received a response with no errors and is ready to display its data.

### parsedQuery

> **parsedQuery**: [`ParsedQuery`](../../../types/search/interfaces/ParsedQuery.md)

### promise

> **promise**: `Promise`\<[`Note`](../../../types/notes/interfaces/Note.md)[]\>

A stable promise that will be resolved with the data of the query.
Requires the `experimental_prefetchInRender` feature flag to be enabled.

#### Example

### Enabling the feature flag
```ts
const client = new QueryClient({
  defaultOptions: {
    queries: {
      experimental_prefetchInRender: true,
    },
  },
})
```

### Usage
```tsx
import { useQuery } from '@tanstack/react-query'
import React from 'react'
import { fetchTodos, type Todo } from './api'

function TodoList({ query }: { query: UseQueryResult<Todo[], Error> }) {
  const data = React.use(query.promise)

  return (
    <ul>
      {data.map(todo => (
        <li key={todo.id}>{todo.title}</li>
      ))}
    </ul>
  )
}

export function App() {
  const query = useQuery({ queryKey: ['todos'], queryFn: fetchTodos })

  return (
    <>
      <h1>Todos</h1>
      <React.Suspense fallback={<div>Loading...</div>}>
        <TodoList query={query} />
      </React.Suspense>
    </>
  )
}
```

### refetch()

> **refetch**: (`options?`) => `Promise`\<`QueryObserverResult`\<[`Note`](../../../types/notes/interfaces/Note.md)[], `Error`\>\>

A function to manually refetch the query.

#### Parameters

##### options?

`RefetchOptions`

#### Returns

`Promise`\<`QueryObserverResult`\<[`Note`](../../../types/notes/interfaces/Note.md)[], `Error`\>\>

### searchParams

> **searchParams**: [`AdvancedSearchParams`](../../../types/search/interfaces/AdvancedSearchParams.md)

### status

> **status**: `"error"`

The status of the query.
- Will be:
  - `pending` if there's no cached data and no query attempt was finished yet.
  - `error` if the query attempt resulted in an error.
  - `success` if the query has received a response with no errors and is ready to display its data.

\{ `data`: [`Note`](../../../types/notes/interfaces/Note.md)[]; `dataUpdatedAt`: `number`; `error`: `null`; `errorUpdateCount`: `number`; `errorUpdatedAt`: `number`; `failureCount`: `number`; `failureReason`: `Error` \| `null`; `fetchStatus`: `FetchStatus`; `isEnabled`: `boolean`; `isError`: `false`; `isFetched`: `boolean`; `isFetchedAfterMount`: `boolean`; `isFetching`: `boolean`; `isInitialLoading`: `boolean`; `isLoading`: `false`; `isLoadingError`: `false`; `isPaused`: `boolean`; `isPending`: `false`; `isPlaceholderData`: `false`; `isRefetchError`: `false`; `isRefetching`: `boolean`; `isStale`: `boolean`; `isSuccess`: `true`; `parsedQuery`: [`ParsedQuery`](../../../types/search/interfaces/ParsedQuery.md); `promise`: `Promise`\<[`Note`](../../../types/notes/interfaces/Note.md)[]\>; `refetch`: (`options?`) => `Promise`\<`QueryObserverResult`\<[`Note`](../../../types/notes/interfaces/Note.md)[], `Error`\>\>; `searchParams`: [`AdvancedSearchParams`](../../../types/search/interfaces/AdvancedSearchParams.md); `status`: `"success"`; \}

### data

> **data**: [`Note`](../../../types/notes/interfaces/Note.md)[]

The last successfully resolved data for the query.

### dataUpdatedAt

> **dataUpdatedAt**: `number`

The timestamp for when the query most recently returned the `status` as `"success"`.

### error

> **error**: `null`

The error object for the query, if an error was thrown.
- Defaults to `null`.

### errorUpdateCount

> **errorUpdateCount**: `number`

The sum of all errors.

### errorUpdatedAt

> **errorUpdatedAt**: `number`

The timestamp for when the query most recently returned the `status` as `"error"`.

### failureCount

> **failureCount**: `number`

The failure count for the query.
- Incremented every time the query fails.
- Reset to `0` when the query succeeds.

### failureReason

> **failureReason**: `Error` \| `null`

The failure reason for the query retry.
- Reset to `null` when the query succeeds.

### fetchStatus

> **fetchStatus**: `FetchStatus`

The fetch status of the query.
- `fetching`: Is `true` whenever the queryFn is executing, which includes initial `pending` as well as background refetch.
- `paused`: The query wanted to fetch, but has been `paused`.
- `idle`: The query is not fetching.
- See [Network Mode](https://tanstack.com/query/latest/docs/framework/react/guides/network-mode) for more information.

### isEnabled

> **isEnabled**: `boolean`

`true` if this observer is enabled, `false` otherwise.

### isError

> **isError**: `false`

A derived boolean from the `status` variable, provided for convenience.
- `true` if the query attempt resulted in an error.

### isFetched

> **isFetched**: `boolean`

Will be `true` if the query has been fetched.

### isFetchedAfterMount

> **isFetchedAfterMount**: `boolean`

Will be `true` if the query has been fetched after the component mounted.
- This property can be used to not show any previously cached data.

### isFetching

> **isFetching**: `boolean`

A derived boolean from the `fetchStatus` variable, provided for convenience.
- `true` whenever the `queryFn` is executing, which includes initial `pending` as well as background refetch.

### ~~isInitialLoading~~

> **isInitialLoading**: `boolean`

#### Deprecated

`isInitialLoading` is being deprecated in favor of `isLoading`
and will be removed in the next major version.

### isLoading

> **isLoading**: `false`

Is `true` whenever the first fetch for a query is in-flight.
- Is the same as `isFetching && isPending`.

### isLoadingError

> **isLoadingError**: `false`

Will be `true` if the query failed while fetching for the first time.

### isPaused

> **isPaused**: `boolean`

A derived boolean from the `fetchStatus` variable, provided for convenience.
- The query wanted to fetch, but has been `paused`.

### isPending

> **isPending**: `false`

Will be `pending` if there's no cached data and no query attempt was finished yet.

### isPlaceholderData

> **isPlaceholderData**: `false`

Will be `true` if the data shown is the placeholder data.

### isRefetchError

> **isRefetchError**: `false`

Will be `true` if the query failed while refetching.

### isRefetching

> **isRefetching**: `boolean`

Is `true` whenever a background refetch is in-flight, which _does not_ include initial `pending`.
- Is the same as `isFetching && !isPending`.

### isStale

> **isStale**: `boolean`

Will be `true` if the data in the cache is invalidated or if the data is older than the given `staleTime`.

### isSuccess

> **isSuccess**: `true`

A derived boolean from the `status` variable, provided for convenience.
- `true` if the query has received a response with no errors and is ready to display its data.

### parsedQuery

> **parsedQuery**: [`ParsedQuery`](../../../types/search/interfaces/ParsedQuery.md)

### promise

> **promise**: `Promise`\<[`Note`](../../../types/notes/interfaces/Note.md)[]\>

A stable promise that will be resolved with the data of the query.
Requires the `experimental_prefetchInRender` feature flag to be enabled.

#### Example

### Enabling the feature flag
```ts
const client = new QueryClient({
  defaultOptions: {
    queries: {
      experimental_prefetchInRender: true,
    },
  },
})
```

### Usage
```tsx
import { useQuery } from '@tanstack/react-query'
import React from 'react'
import { fetchTodos, type Todo } from './api'

function TodoList({ query }: { query: UseQueryResult<Todo[], Error> }) {
  const data = React.use(query.promise)

  return (
    <ul>
      {data.map(todo => (
        <li key={todo.id}>{todo.title}</li>
      ))}
    </ul>
  )
}

export function App() {
  const query = useQuery({ queryKey: ['todos'], queryFn: fetchTodos })

  return (
    <>
      <h1>Todos</h1>
      <React.Suspense fallback={<div>Loading...</div>}>
        <TodoList query={query} />
      </React.Suspense>
    </>
  )
}
```

### refetch()

> **refetch**: (`options?`) => `Promise`\<`QueryObserverResult`\<[`Note`](../../../types/notes/interfaces/Note.md)[], `Error`\>\>

A function to manually refetch the query.

#### Parameters

##### options?

`RefetchOptions`

#### Returns

`Promise`\<`QueryObserverResult`\<[`Note`](../../../types/notes/interfaces/Note.md)[], `Error`\>\>

### searchParams

> **searchParams**: [`AdvancedSearchParams`](../../../types/search/interfaces/AdvancedSearchParams.md)

### status

> **status**: `"success"`

The status of the query.
- Will be:
  - `pending` if there's no cached data and no query attempt was finished yet.
  - `error` if the query attempt resulted in an error.
  - `success` if the query has received a response with no errors and is ready to display its data.

\{ `data`: `undefined`; `dataUpdatedAt`: `number`; `error`: `Error`; `errorUpdateCount`: `number`; `errorUpdatedAt`: `number`; `failureCount`: `number`; `failureReason`: `Error` \| `null`; `fetchStatus`: `FetchStatus`; `isEnabled`: `boolean`; `isError`: `true`; `isFetched`: `boolean`; `isFetchedAfterMount`: `boolean`; `isFetching`: `boolean`; `isInitialLoading`: `boolean`; `isLoading`: `false`; `isLoadingError`: `true`; `isPaused`: `boolean`; `isPending`: `false`; `isPlaceholderData`: `false`; `isRefetchError`: `false`; `isRefetching`: `boolean`; `isStale`: `boolean`; `isSuccess`: `false`; `parsedQuery`: [`ParsedQuery`](../../../types/search/interfaces/ParsedQuery.md); `promise`: `Promise`\<[`Note`](../../../types/notes/interfaces/Note.md)[]\>; `refetch`: (`options?`) => `Promise`\<`QueryObserverResult`\<[`Note`](../../../types/notes/interfaces/Note.md)[], `Error`\>\>; `searchParams`: [`AdvancedSearchParams`](../../../types/search/interfaces/AdvancedSearchParams.md); `status`: `"error"`; \}

### data

> **data**: `undefined`

The last successfully resolved data for the query.

### dataUpdatedAt

> **dataUpdatedAt**: `number`

The timestamp for when the query most recently returned the `status` as `"success"`.

### error

> **error**: `Error`

The error object for the query, if an error was thrown.
- Defaults to `null`.

### errorUpdateCount

> **errorUpdateCount**: `number`

The sum of all errors.

### errorUpdatedAt

> **errorUpdatedAt**: `number`

The timestamp for when the query most recently returned the `status` as `"error"`.

### failureCount

> **failureCount**: `number`

The failure count for the query.
- Incremented every time the query fails.
- Reset to `0` when the query succeeds.

### failureReason

> **failureReason**: `Error` \| `null`

The failure reason for the query retry.
- Reset to `null` when the query succeeds.

### fetchStatus

> **fetchStatus**: `FetchStatus`

The fetch status of the query.
- `fetching`: Is `true` whenever the queryFn is executing, which includes initial `pending` as well as background refetch.
- `paused`: The query wanted to fetch, but has been `paused`.
- `idle`: The query is not fetching.
- See [Network Mode](https://tanstack.com/query/latest/docs/framework/react/guides/network-mode) for more information.

### isEnabled

> **isEnabled**: `boolean`

`true` if this observer is enabled, `false` otherwise.

### isError

> **isError**: `true`

A derived boolean from the `status` variable, provided for convenience.
- `true` if the query attempt resulted in an error.

### isFetched

> **isFetched**: `boolean`

Will be `true` if the query has been fetched.

### isFetchedAfterMount

> **isFetchedAfterMount**: `boolean`

Will be `true` if the query has been fetched after the component mounted.
- This property can be used to not show any previously cached data.

### isFetching

> **isFetching**: `boolean`

A derived boolean from the `fetchStatus` variable, provided for convenience.
- `true` whenever the `queryFn` is executing, which includes initial `pending` as well as background refetch.

### ~~isInitialLoading~~

> **isInitialLoading**: `boolean`

#### Deprecated

`isInitialLoading` is being deprecated in favor of `isLoading`
and will be removed in the next major version.

### isLoading

> **isLoading**: `false`

Is `true` whenever the first fetch for a query is in-flight.
- Is the same as `isFetching && isPending`.

### isLoadingError

> **isLoadingError**: `true`

Will be `true` if the query failed while fetching for the first time.

### isPaused

> **isPaused**: `boolean`

A derived boolean from the `fetchStatus` variable, provided for convenience.
- The query wanted to fetch, but has been `paused`.

### isPending

> **isPending**: `false`

Will be `pending` if there's no cached data and no query attempt was finished yet.

### isPlaceholderData

> **isPlaceholderData**: `false`

Will be `true` if the data shown is the placeholder data.

### isRefetchError

> **isRefetchError**: `false`

Will be `true` if the query failed while refetching.

### isRefetching

> **isRefetching**: `boolean`

Is `true` whenever a background refetch is in-flight, which _does not_ include initial `pending`.
- Is the same as `isFetching && !isPending`.

### isStale

> **isStale**: `boolean`

Will be `true` if the data in the cache is invalidated or if the data is older than the given `staleTime`.

### isSuccess

> **isSuccess**: `false`

A derived boolean from the `status` variable, provided for convenience.
- `true` if the query has received a response with no errors and is ready to display its data.

### parsedQuery

> **parsedQuery**: [`ParsedQuery`](../../../types/search/interfaces/ParsedQuery.md)

### promise

> **promise**: `Promise`\<[`Note`](../../../types/notes/interfaces/Note.md)[]\>

A stable promise that will be resolved with the data of the query.
Requires the `experimental_prefetchInRender` feature flag to be enabled.

#### Example

### Enabling the feature flag
```ts
const client = new QueryClient({
  defaultOptions: {
    queries: {
      experimental_prefetchInRender: true,
    },
  },
})
```

### Usage
```tsx
import { useQuery } from '@tanstack/react-query'
import React from 'react'
import { fetchTodos, type Todo } from './api'

function TodoList({ query }: { query: UseQueryResult<Todo[], Error> }) {
  const data = React.use(query.promise)

  return (
    <ul>
      {data.map(todo => (
        <li key={todo.id}>{todo.title}</li>
      ))}
    </ul>
  )
}

export function App() {
  const query = useQuery({ queryKey: ['todos'], queryFn: fetchTodos })

  return (
    <>
      <h1>Todos</h1>
      <React.Suspense fallback={<div>Loading...</div>}>
        <TodoList query={query} />
      </React.Suspense>
    </>
  )
}
```

### refetch()

> **refetch**: (`options?`) => `Promise`\<`QueryObserverResult`\<[`Note`](../../../types/notes/interfaces/Note.md)[], `Error`\>\>

A function to manually refetch the query.

#### Parameters

##### options?

`RefetchOptions`

#### Returns

`Promise`\<`QueryObserverResult`\<[`Note`](../../../types/notes/interfaces/Note.md)[], `Error`\>\>

### searchParams

> **searchParams**: [`AdvancedSearchParams`](../../../types/search/interfaces/AdvancedSearchParams.md)

### status

> **status**: `"error"`

The status of the query.
- Will be:
  - `pending` if there's no cached data and no query attempt was finished yet.
  - `error` if the query attempt resulted in an error.
  - `success` if the query has received a response with no errors and is ready to display its data.

\{ `data`: `undefined`; `dataUpdatedAt`: `number`; `error`: `null`; `errorUpdateCount`: `number`; `errorUpdatedAt`: `number`; `failureCount`: `number`; `failureReason`: `Error` \| `null`; `fetchStatus`: `FetchStatus`; `isEnabled`: `boolean`; `isError`: `false`; `isFetched`: `boolean`; `isFetchedAfterMount`: `boolean`; `isFetching`: `boolean`; `isInitialLoading`: `boolean`; `isLoading`: `true`; `isLoadingError`: `false`; `isPaused`: `boolean`; `isPending`: `true`; `isPlaceholderData`: `false`; `isRefetchError`: `false`; `isRefetching`: `boolean`; `isStale`: `boolean`; `isSuccess`: `false`; `parsedQuery`: [`ParsedQuery`](../../../types/search/interfaces/ParsedQuery.md); `promise`: `Promise`\<[`Note`](../../../types/notes/interfaces/Note.md)[]\>; `refetch`: (`options?`) => `Promise`\<`QueryObserverResult`\<[`Note`](../../../types/notes/interfaces/Note.md)[], `Error`\>\>; `searchParams`: [`AdvancedSearchParams`](../../../types/search/interfaces/AdvancedSearchParams.md); `status`: `"pending"`; \}

### data

> **data**: `undefined`

The last successfully resolved data for the query.

### dataUpdatedAt

> **dataUpdatedAt**: `number`

The timestamp for when the query most recently returned the `status` as `"success"`.

### error

> **error**: `null`

The error object for the query, if an error was thrown.
- Defaults to `null`.

### errorUpdateCount

> **errorUpdateCount**: `number`

The sum of all errors.

### errorUpdatedAt

> **errorUpdatedAt**: `number`

The timestamp for when the query most recently returned the `status` as `"error"`.

### failureCount

> **failureCount**: `number`

The failure count for the query.
- Incremented every time the query fails.
- Reset to `0` when the query succeeds.

### failureReason

> **failureReason**: `Error` \| `null`

The failure reason for the query retry.
- Reset to `null` when the query succeeds.

### fetchStatus

> **fetchStatus**: `FetchStatus`

The fetch status of the query.
- `fetching`: Is `true` whenever the queryFn is executing, which includes initial `pending` as well as background refetch.
- `paused`: The query wanted to fetch, but has been `paused`.
- `idle`: The query is not fetching.
- See [Network Mode](https://tanstack.com/query/latest/docs/framework/react/guides/network-mode) for more information.

### isEnabled

> **isEnabled**: `boolean`

`true` if this observer is enabled, `false` otherwise.

### isError

> **isError**: `false`

A derived boolean from the `status` variable, provided for convenience.
- `true` if the query attempt resulted in an error.

### isFetched

> **isFetched**: `boolean`

Will be `true` if the query has been fetched.

### isFetchedAfterMount

> **isFetchedAfterMount**: `boolean`

Will be `true` if the query has been fetched after the component mounted.
- This property can be used to not show any previously cached data.

### isFetching

> **isFetching**: `boolean`

A derived boolean from the `fetchStatus` variable, provided for convenience.
- `true` whenever the `queryFn` is executing, which includes initial `pending` as well as background refetch.

### ~~isInitialLoading~~

> **isInitialLoading**: `boolean`

#### Deprecated

`isInitialLoading` is being deprecated in favor of `isLoading`
and will be removed in the next major version.

### isLoading

> **isLoading**: `true`

Is `true` whenever the first fetch for a query is in-flight.
- Is the same as `isFetching && isPending`.

### isLoadingError

> **isLoadingError**: `false`

Will be `true` if the query failed while fetching for the first time.

### isPaused

> **isPaused**: `boolean`

A derived boolean from the `fetchStatus` variable, provided for convenience.
- The query wanted to fetch, but has been `paused`.

### isPending

> **isPending**: `true`

Will be `pending` if there's no cached data and no query attempt was finished yet.

### isPlaceholderData

> **isPlaceholderData**: `false`

Will be `true` if the data shown is the placeholder data.

### isRefetchError

> **isRefetchError**: `false`

Will be `true` if the query failed while refetching.

### isRefetching

> **isRefetching**: `boolean`

Is `true` whenever a background refetch is in-flight, which _does not_ include initial `pending`.
- Is the same as `isFetching && !isPending`.

### isStale

> **isStale**: `boolean`

Will be `true` if the data in the cache is invalidated or if the data is older than the given `staleTime`.

### isSuccess

> **isSuccess**: `false`

A derived boolean from the `status` variable, provided for convenience.
- `true` if the query has received a response with no errors and is ready to display its data.

### parsedQuery

> **parsedQuery**: [`ParsedQuery`](../../../types/search/interfaces/ParsedQuery.md)

### promise

> **promise**: `Promise`\<[`Note`](../../../types/notes/interfaces/Note.md)[]\>

A stable promise that will be resolved with the data of the query.
Requires the `experimental_prefetchInRender` feature flag to be enabled.

#### Example

### Enabling the feature flag
```ts
const client = new QueryClient({
  defaultOptions: {
    queries: {
      experimental_prefetchInRender: true,
    },
  },
})
```

### Usage
```tsx
import { useQuery } from '@tanstack/react-query'
import React from 'react'
import { fetchTodos, type Todo } from './api'

function TodoList({ query }: { query: UseQueryResult<Todo[], Error> }) {
  const data = React.use(query.promise)

  return (
    <ul>
      {data.map(todo => (
        <li key={todo.id}>{todo.title}</li>
      ))}
    </ul>
  )
}

export function App() {
  const query = useQuery({ queryKey: ['todos'], queryFn: fetchTodos })

  return (
    <>
      <h1>Todos</h1>
      <React.Suspense fallback={<div>Loading...</div>}>
        <TodoList query={query} />
      </React.Suspense>
    </>
  )
}
```

### refetch()

> **refetch**: (`options?`) => `Promise`\<`QueryObserverResult`\<[`Note`](../../../types/notes/interfaces/Note.md)[], `Error`\>\>

A function to manually refetch the query.

#### Parameters

##### options?

`RefetchOptions`

#### Returns

`Promise`\<`QueryObserverResult`\<[`Note`](../../../types/notes/interfaces/Note.md)[], `Error`\>\>

### searchParams

> **searchParams**: [`AdvancedSearchParams`](../../../types/search/interfaces/AdvancedSearchParams.md)

### status

> **status**: `"pending"`

The status of the query.
- Will be:
  - `pending` if there's no cached data and no query attempt was finished yet.
  - `error` if the query attempt resulted in an error.
  - `success` if the query has received a response with no errors and is ready to display its data.

\{ `data`: `undefined`; `dataUpdatedAt`: `number`; `error`: `null`; `errorUpdateCount`: `number`; `errorUpdatedAt`: `number`; `failureCount`: `number`; `failureReason`: `Error` \| `null`; `fetchStatus`: `FetchStatus`; `isEnabled`: `boolean`; `isError`: `false`; `isFetched`: `boolean`; `isFetchedAfterMount`: `boolean`; `isFetching`: `boolean`; `isInitialLoading`: `boolean`; `isLoading`: `boolean`; `isLoadingError`: `false`; `isPaused`: `boolean`; `isPending`: `true`; `isPlaceholderData`: `false`; `isRefetchError`: `false`; `isRefetching`: `boolean`; `isStale`: `boolean`; `isSuccess`: `false`; `parsedQuery`: [`ParsedQuery`](../../../types/search/interfaces/ParsedQuery.md); `promise`: `Promise`\<[`Note`](../../../types/notes/interfaces/Note.md)[]\>; `refetch`: (`options?`) => `Promise`\<`QueryObserverResult`\<[`Note`](../../../types/notes/interfaces/Note.md)[], `Error`\>\>; `searchParams`: [`AdvancedSearchParams`](../../../types/search/interfaces/AdvancedSearchParams.md); `status`: `"pending"`; \}

### data

> **data**: `undefined`

The last successfully resolved data for the query.

### dataUpdatedAt

> **dataUpdatedAt**: `number`

The timestamp for when the query most recently returned the `status` as `"success"`.

### error

> **error**: `null`

The error object for the query, if an error was thrown.
- Defaults to `null`.

### errorUpdateCount

> **errorUpdateCount**: `number`

The sum of all errors.

### errorUpdatedAt

> **errorUpdatedAt**: `number`

The timestamp for when the query most recently returned the `status` as `"error"`.

### failureCount

> **failureCount**: `number`

The failure count for the query.
- Incremented every time the query fails.
- Reset to `0` when the query succeeds.

### failureReason

> **failureReason**: `Error` \| `null`

The failure reason for the query retry.
- Reset to `null` when the query succeeds.

### fetchStatus

> **fetchStatus**: `FetchStatus`

The fetch status of the query.
- `fetching`: Is `true` whenever the queryFn is executing, which includes initial `pending` as well as background refetch.
- `paused`: The query wanted to fetch, but has been `paused`.
- `idle`: The query is not fetching.
- See [Network Mode](https://tanstack.com/query/latest/docs/framework/react/guides/network-mode) for more information.

### isEnabled

> **isEnabled**: `boolean`

`true` if this observer is enabled, `false` otherwise.

### isError

> **isError**: `false`

A derived boolean from the `status` variable, provided for convenience.
- `true` if the query attempt resulted in an error.

### isFetched

> **isFetched**: `boolean`

Will be `true` if the query has been fetched.

### isFetchedAfterMount

> **isFetchedAfterMount**: `boolean`

Will be `true` if the query has been fetched after the component mounted.
- This property can be used to not show any previously cached data.

### isFetching

> **isFetching**: `boolean`

A derived boolean from the `fetchStatus` variable, provided for convenience.
- `true` whenever the `queryFn` is executing, which includes initial `pending` as well as background refetch.

### ~~isInitialLoading~~

> **isInitialLoading**: `boolean`

#### Deprecated

`isInitialLoading` is being deprecated in favor of `isLoading`
and will be removed in the next major version.

### isLoading

> **isLoading**: `boolean`

Is `true` whenever the first fetch for a query is in-flight.
- Is the same as `isFetching && isPending`.

### isLoadingError

> **isLoadingError**: `false`

Will be `true` if the query failed while fetching for the first time.

### isPaused

> **isPaused**: `boolean`

A derived boolean from the `fetchStatus` variable, provided for convenience.
- The query wanted to fetch, but has been `paused`.

### isPending

> **isPending**: `true`

Will be `pending` if there's no cached data and no query attempt was finished yet.

### isPlaceholderData

> **isPlaceholderData**: `false`

Will be `true` if the data shown is the placeholder data.

### isRefetchError

> **isRefetchError**: `false`

Will be `true` if the query failed while refetching.

### isRefetching

> **isRefetching**: `boolean`

Is `true` whenever a background refetch is in-flight, which _does not_ include initial `pending`.
- Is the same as `isFetching && !isPending`.

### isStale

> **isStale**: `boolean`

Will be `true` if the data in the cache is invalidated or if the data is older than the given `staleTime`.

### isSuccess

> **isSuccess**: `false`

A derived boolean from the `status` variable, provided for convenience.
- `true` if the query has received a response with no errors and is ready to display its data.

### parsedQuery

> **parsedQuery**: [`ParsedQuery`](../../../types/search/interfaces/ParsedQuery.md)

### promise

> **promise**: `Promise`\<[`Note`](../../../types/notes/interfaces/Note.md)[]\>

A stable promise that will be resolved with the data of the query.
Requires the `experimental_prefetchInRender` feature flag to be enabled.

#### Example

### Enabling the feature flag
```ts
const client = new QueryClient({
  defaultOptions: {
    queries: {
      experimental_prefetchInRender: true,
    },
  },
})
```

### Usage
```tsx
import { useQuery } from '@tanstack/react-query'
import React from 'react'
import { fetchTodos, type Todo } from './api'

function TodoList({ query }: { query: UseQueryResult<Todo[], Error> }) {
  const data = React.use(query.promise)

  return (
    <ul>
      {data.map(todo => (
        <li key={todo.id}>{todo.title}</li>
      ))}
    </ul>
  )
}

export function App() {
  const query = useQuery({ queryKey: ['todos'], queryFn: fetchTodos })

  return (
    <>
      <h1>Todos</h1>
      <React.Suspense fallback={<div>Loading...</div>}>
        <TodoList query={query} />
      </React.Suspense>
    </>
  )
}
```

### refetch()

> **refetch**: (`options?`) => `Promise`\<`QueryObserverResult`\<[`Note`](../../../types/notes/interfaces/Note.md)[], `Error`\>\>

A function to manually refetch the query.

#### Parameters

##### options?

`RefetchOptions`

#### Returns

`Promise`\<`QueryObserverResult`\<[`Note`](../../../types/notes/interfaces/Note.md)[], `Error`\>\>

### searchParams

> **searchParams**: [`AdvancedSearchParams`](../../../types/search/interfaces/AdvancedSearchParams.md)

### status

> **status**: `"pending"`

The status of the query.
- Will be:
  - `pending` if there's no cached data and no query attempt was finished yet.
  - `error` if the query attempt resulted in an error.
  - `success` if the query has received a response with no errors and is ready to display its data.

\{ `data`: [`Note`](../../../types/notes/interfaces/Note.md)[]; `dataUpdatedAt`: `number`; `error`: `null`; `errorUpdateCount`: `number`; `errorUpdatedAt`: `number`; `failureCount`: `number`; `failureReason`: `Error` \| `null`; `fetchStatus`: `FetchStatus`; `isEnabled`: `boolean`; `isError`: `false`; `isFetched`: `boolean`; `isFetchedAfterMount`: `boolean`; `isFetching`: `boolean`; `isInitialLoading`: `boolean`; `isLoading`: `false`; `isLoadingError`: `false`; `isPaused`: `boolean`; `isPending`: `false`; `isPlaceholderData`: `true`; `isRefetchError`: `false`; `isRefetching`: `boolean`; `isStale`: `boolean`; `isSuccess`: `true`; `parsedQuery`: [`ParsedQuery`](../../../types/search/interfaces/ParsedQuery.md); `promise`: `Promise`\<[`Note`](../../../types/notes/interfaces/Note.md)[]\>; `refetch`: (`options?`) => `Promise`\<`QueryObserverResult`\<[`Note`](../../../types/notes/interfaces/Note.md)[], `Error`\>\>; `searchParams`: [`AdvancedSearchParams`](../../../types/search/interfaces/AdvancedSearchParams.md); `status`: `"success"`; \}

### data

> **data**: [`Note`](../../../types/notes/interfaces/Note.md)[]

The last successfully resolved data for the query.

### dataUpdatedAt

> **dataUpdatedAt**: `number`

The timestamp for when the query most recently returned the `status` as `"success"`.

### error

> **error**: `null`

The error object for the query, if an error was thrown.
- Defaults to `null`.

### errorUpdateCount

> **errorUpdateCount**: `number`

The sum of all errors.

### errorUpdatedAt

> **errorUpdatedAt**: `number`

The timestamp for when the query most recently returned the `status` as `"error"`.

### failureCount

> **failureCount**: `number`

The failure count for the query.
- Incremented every time the query fails.
- Reset to `0` when the query succeeds.

### failureReason

> **failureReason**: `Error` \| `null`

The failure reason for the query retry.
- Reset to `null` when the query succeeds.

### fetchStatus

> **fetchStatus**: `FetchStatus`

The fetch status of the query.
- `fetching`: Is `true` whenever the queryFn is executing, which includes initial `pending` as well as background refetch.
- `paused`: The query wanted to fetch, but has been `paused`.
- `idle`: The query is not fetching.
- See [Network Mode](https://tanstack.com/query/latest/docs/framework/react/guides/network-mode) for more information.

### isEnabled

> **isEnabled**: `boolean`

`true` if this observer is enabled, `false` otherwise.

### isError

> **isError**: `false`

A derived boolean from the `status` variable, provided for convenience.
- `true` if the query attempt resulted in an error.

### isFetched

> **isFetched**: `boolean`

Will be `true` if the query has been fetched.

### isFetchedAfterMount

> **isFetchedAfterMount**: `boolean`

Will be `true` if the query has been fetched after the component mounted.
- This property can be used to not show any previously cached data.

### isFetching

> **isFetching**: `boolean`

A derived boolean from the `fetchStatus` variable, provided for convenience.
- `true` whenever the `queryFn` is executing, which includes initial `pending` as well as background refetch.

### ~~isInitialLoading~~

> **isInitialLoading**: `boolean`

#### Deprecated

`isInitialLoading` is being deprecated in favor of `isLoading`
and will be removed in the next major version.

### isLoading

> **isLoading**: `false`

Is `true` whenever the first fetch for a query is in-flight.
- Is the same as `isFetching && isPending`.

### isLoadingError

> **isLoadingError**: `false`

Will be `true` if the query failed while fetching for the first time.

### isPaused

> **isPaused**: `boolean`

A derived boolean from the `fetchStatus` variable, provided for convenience.
- The query wanted to fetch, but has been `paused`.

### isPending

> **isPending**: `false`

Will be `pending` if there's no cached data and no query attempt was finished yet.

### isPlaceholderData

> **isPlaceholderData**: `true`

Will be `true` if the data shown is the placeholder data.

### isRefetchError

> **isRefetchError**: `false`

Will be `true` if the query failed while refetching.

### isRefetching

> **isRefetching**: `boolean`

Is `true` whenever a background refetch is in-flight, which _does not_ include initial `pending`.
- Is the same as `isFetching && !isPending`.

### isStale

> **isStale**: `boolean`

Will be `true` if the data in the cache is invalidated or if the data is older than the given `staleTime`.

### isSuccess

> **isSuccess**: `true`

A derived boolean from the `status` variable, provided for convenience.
- `true` if the query has received a response with no errors and is ready to display its data.

### parsedQuery

> **parsedQuery**: [`ParsedQuery`](../../../types/search/interfaces/ParsedQuery.md)

### promise

> **promise**: `Promise`\<[`Note`](../../../types/notes/interfaces/Note.md)[]\>

A stable promise that will be resolved with the data of the query.
Requires the `experimental_prefetchInRender` feature flag to be enabled.

#### Example

### Enabling the feature flag
```ts
const client = new QueryClient({
  defaultOptions: {
    queries: {
      experimental_prefetchInRender: true,
    },
  },
})
```

### Usage
```tsx
import { useQuery } from '@tanstack/react-query'
import React from 'react'
import { fetchTodos, type Todo } from './api'

function TodoList({ query }: { query: UseQueryResult<Todo[], Error> }) {
  const data = React.use(query.promise)

  return (
    <ul>
      {data.map(todo => (
        <li key={todo.id}>{todo.title}</li>
      ))}
    </ul>
  )
}

export function App() {
  const query = useQuery({ queryKey: ['todos'], queryFn: fetchTodos })

  return (
    <>
      <h1>Todos</h1>
      <React.Suspense fallback={<div>Loading...</div>}>
        <TodoList query={query} />
      </React.Suspense>
    </>
  )
}
```

### refetch()

> **refetch**: (`options?`) => `Promise`\<`QueryObserverResult`\<[`Note`](../../../types/notes/interfaces/Note.md)[], `Error`\>\>

A function to manually refetch the query.

#### Parameters

##### options?

`RefetchOptions`

#### Returns

`Promise`\<`QueryObserverResult`\<[`Note`](../../../types/notes/interfaces/Note.md)[], `Error`\>\>

### searchParams

> **searchParams**: [`AdvancedSearchParams`](../../../types/search/interfaces/AdvancedSearchParams.md)

### status

> **status**: `"success"`

The status of the query.
- Will be:
  - `pending` if there's no cached data and no query attempt was finished yet.
  - `error` if the query attempt resulted in an error.
  - `success` if the query has received a response with no errors and is ready to display its data.

Search result with parsed query, search params, and query state
