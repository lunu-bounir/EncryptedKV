/* global EncryptedKV */

(async () => {
  const salt = crypto.getRandomValues(new Uint8Array(16)); // fixed per DB
  const password = 'super-secure-password';
  const storage = new Map(); // could be async storage that supports "get", "set", and "keys"

  // Store
  {
    const db = new EncryptedKV(storage);
    await db.init(password, salt);
    await db.store({
      key: 'username-1',
      value: 'this is a long text used as a sample 1.'
    });
    await db.store({
      key: 'username-2',
      value: 'this is a long text used as a sample 2.'
    });
  }
  // Read
  {
    const db = new EncryptedKV(storage);
    await db.init(password, salt);
    const value = await db.read('username-1');
    console.log('Find by plaintext:', value);
  }
  // entries
  {
    const db = new EncryptedKV(storage);
    await db.init(password, salt);

    const keys = await db.keys();
    const values = await db.values();
    const entries = await db.entries();
    console.log('entries', keys, values, entries);
  }
  // delete
  {
    const db = new EncryptedKV(storage);
    await db.init(password, salt);
    await db.delete('username-1');
    console.log('Find by plaintext:', await db.keys());
  }
})();
