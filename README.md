# EncryptedKV

A lightweight JavaScript library for symmetric encryption of key-value data in web storage.

## Features

- Secure, client-side encryption
- Works with Map, indexedDB, and local directory-like storage
- Simple API for reading, writing, deleting, and clearing data

## Examples

- [Directory Storage](examples/directory/index.html): Uses a simulated local directory
- [IndexedDB Storage](examples/indexeddb/index.html): Uses browser indexedDB
- [Map Storage](examples/map/index.html): Uses in-memory Map

## Basic Usage

```js
const store = new EncryptedKV({
  password: 'yourPassword',
  storage: new Map() // or indexedDB/local directory 
});
await store.write('key', 'secret');
const val = await store.read('key');
```

See the [`examples/`](examples/) folder for more.

Licensed under the Mozilla Public License 2.0 (MPL v2)