[**frontend**](../../../README.md)

***

[frontend](../../../README.md) / [lib/storage](../README.md) / uploadFile

# Function: uploadFile()

> **uploadFile**(`file`, `userId`): `Promise`\<[`UploadResult`](../interfaces/UploadResult.md)\>

Defined in: [lib/storage.ts:151](https://github.com/Namacha411/SimpleLink/blob/e97bbb57e346bbb364fd5b901b3b2b60bfb7c81a/frontend/lib/storage.ts#L151)

Upload file to Supabase Storage.

## Parameters

### file

`File`

File to upload

### userId

`string`

User ID for folder path

## Returns

`Promise`\<[`UploadResult`](../interfaces/UploadResult.md)\>

Upload result with URL and markdown if successful
