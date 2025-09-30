class EncryptedKV {
  #storage;

  constructor(storage) {
    this.#storage = storage; // async storage with "get", "set", and "keys" methods
  }

  // ---------------- Base64 helpers ----------------
  #encode(bytes) {
    let binary = '';
    const chunkSize = 0x8000;
    for (let i = 0; i < bytes.length; i += chunkSize) {
      const chunk = bytes.subarray(i, i + chunkSize);
      binary += String.fromCharCode(...chunk);
    }
    return btoa(binary);
  }
  #decode(base64) {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  }

  // ---------------- Internal crypto ----------------
  async #hmacKeyDerive(key) {
    const data = new TextEncoder().encode(key);
    const sig = await crypto.subtle.sign('HMAC', this.hmacKey, data);
    return this.#encode(new Uint8Array(sig));
  }
  async #encrypt(value) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const data = new TextEncoder().encode(value);
    const enc = await crypto.subtle.encrypt({
      name: 'AES-GCM',
      iv
    }, this.aesKey, data);
    return {
      iv: this.#encode(iv),
      data: this.#encode(new Uint8Array(enc))
    };
  }
  async #decrypt(enc) {
    const iv = this.#decode(enc.iv);
    const data = this.#decode(enc.data);
    const dec = await crypto.subtle.decrypt({
      name: 'AES-GCM',
      iv
    }, this.aesKey, data);
    return new TextDecoder().decode(dec);
  }

  // ---------------- Public API ----------------
  async init(password, salt) {
    const pwKey = await crypto.subtle.importKey(
      'raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']
    );

    const baseKey = await crypto.subtle.deriveBits({
      name: 'PBKDF2',
      salt,
      iterations: 100_000,
      hash: 'SHA-256'
    }, pwKey, 512);

    const bytes = new Uint8Array(baseKey);
    const hmacKeyRaw = bytes.slice(0, 32);
    const aesKeyRaw = bytes.slice(32, 64);

    this.hmacKey = await crypto.subtle.importKey('raw', hmacKeyRaw, {
      name: 'HMAC',
      hash: 'SHA-256'
    }, false, ['sign']);

    this.aesKey = await crypto.subtle.importKey('raw', aesKeyRaw, {
      name: 'AES-GCM'
    }, false, ['encrypt', 'decrypt']);
  }
  async store({key, value}) {
    const keyHash = await this.#hmacKeyDerive(key);
    const valueEnc = await this.#encrypt(value);

    await this.#storage.set(keyHash, {
      key: await this.#encrypt(key),
      iv: valueEnc.iv, // IV for value encryption
      value: valueEnc
    });

    return keyHash;
  }
  async read(key) {
    const keyHash = await this.#hmacKeyDerive(key);
    const entry = await this.#storage.get(keyHash);
    if (entry) {
      return this.#decrypt(entry.value);
    }
  }
  async delete(key) {
    const keyHash = await this.#hmacKeyDerive(key);
    await this.#storage.delete(keyHash);
  }
  // Return a Set of all decrypted keys
  async keys() {
    const keysSet = new Set();
    const hashes = await this.#storage.keys();
    for (const hash of hashes) {
      const {key} = await this.#storage.get(hash);
      keysSet.add(await this.#decrypt(key));
    }
    return keysSet;
  }
  async clear() {
    return await this.#storage.clear();
  }
  async values() {
    const valuesSet = new Set();
    const hashes = await this.#storage.keys();
    for (const hash of hashes) {
      const {value} = await this.#storage.get(hash);
      valuesSet.add(await this.#decrypt(value));
    }
    return valuesSet;
  }
  async entries() {
    const result = new Map();
    const hashes = await this.#storage.keys();
    for (const hash of hashes) {
      const {key, value} = await this.#storage.get(hash);
      result.set(await this.#decrypt(key), await this.#decrypt(value));
    }
    return result;
  }
}
