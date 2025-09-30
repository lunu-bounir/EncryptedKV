class AsyncFileStorage {
  #handle;

  // Ask the user to pick a directory to store files
  async init() {
    this.#handle = await window.showDirectoryPicker();
  }

  // Save value to a file named after the key
  async set(key, value) {
    key = encodeURIComponent(key);
    value = JSON.stringify(value);

    if (!this.#handle) {
      throw new Error('STORAGE_NO_INIT');
    }
    const fileHandle = await this.#handle.getFileHandle(key, {
      create: true
    });
    const writable = await fileHandle.createWritable();

    await writable.write(value);
    await writable.close();
  }

  // Read value from file
  async get(key) {
    key = encodeURIComponent(key);

    if (!this.#handle) {
      throw new Error('STORAGE_NO_INIT');
    }
    try {
      const fileHandle = await this.#handle.getFileHandle(key);
      const file = await fileHandle.getFile();
      return JSON.parse(await file.text());
    }
    catch (err) {
      if (err.name === 'NotFoundError') return undefined;
      throw err;
    }
  }

  // List all keys (file names)
  async keys() {
    if (!this.#handle) {
      throw new Error('STORAGE_NO_INIT');
    }
    const keys = [];
    for await (const entry of this.#handle.values()) {
      if (entry.kind === 'file' && entry.name.startsWith('.') === false) {
        keys.push(decodeURIComponent(entry.name));
      }
    }

    return keys;
  }

  // Delete a single key (file)
  async delete(key) {
    key = encodeURIComponent(key);

    if (!this.#handle) {
      throw new Error('STORAGE_NO_INIT');
    }
    await this.#handle.removeEntry(key);
  }

  // Clear all files in the directory
  async clear() {
    if (!this.#handle) {
      throw new Error('STORAGE_NO_INIT');
    }
    for await (const entry of this.#handle.values()) {
      if (entry.kind === 'file') {
        await this.#handle.removeEntry(entry.name);
      }
    }
  }
}
