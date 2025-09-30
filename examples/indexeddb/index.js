/* global AsyncStorage, EncryptedKV */

const salt = new Uint8Array([1, 1, 12, 12, 0, 0, 0, 0, 0, 12, 15, 65, 4, 1, 2, 3]); // fixed per DB
const password = 'super-secure-password';

document.getElementById('write').onclick = async () => {
  const storage = new AsyncStorage();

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
};

document.getElementById('read').onclick = async () => {
  const storage = new AsyncStorage();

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
};

document.getElementById('clear').onclick = () => {
  const storage = new AsyncStorage();
  const db = new EncryptedKV(storage);
  db.clear();
};

document.getElementById('delete').onclick = async () => {
  const storage = new AsyncStorage();
  const db = new EncryptedKV(storage);
  await db.init(password, salt);

  db.delete('username-1');
};
