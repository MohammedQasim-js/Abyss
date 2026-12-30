import { NARRATION_CACHE_DB_NAME } from '@/lib/audio/narration-cache';

type StoreRecord = Record<string, unknown>;

interface FakeRequest {
  result?: unknown;
  error?: unknown;
  onsuccess?: (() => void) | null;
  onerror?: (() => void) | null;
  onblocked?: (() => void) | null;
  onupgradeneeded?: (() => void) | null;
}

interface FakeTransaction {
  error?: unknown;
  oncomplete?: (() => void) | null;
  onerror?: (() => void) | null;
  onabort?: (() => void) | null;
  objectStore: (name: string) => {
    get: (key: string) => FakeRequest;
    put: (value: unknown) => FakeRequest;
    delete: (key: string) => FakeRequest;
  };
}

interface FakeDatabase {
  objectStoreNames: { contains: (name: string) => boolean };
  createObjectStore: (name: string) => void;
  transaction: (name: string, mode: string) => FakeTransaction;
  close: () => void;
}

export interface FakeIndexedDBController {
  seed: (storeName: string, record: StoreRecord) => void;
  read: (storeName: string, key: string) => unknown;
  restore: () => void;
}

function createStoreMap(): Map<string, Map<string, unknown>> {
  return new Map();
}

export function installFakeIndexedDB(): FakeIndexedDBController {
  const databases = new Map<string, Map<string, Map<string, unknown>>>();
  const hadOwnIndexedDb = Object.prototype.hasOwnProperty.call(
    globalThis,
    'indexedDB'
  );
  const previousIndexedDb = (globalThis as { indexedDB?: IDBFactory }).indexedDB;

  const ensureDatabase = (name: string) => {
    let database = databases.get(name);
    if (!database) {
      database = new Map();
      databases.set(name, database);
    }
    return database;
  };

  const ensureStore = (databaseName: string, storeName: string) => {
    const database = ensureDatabase(databaseName);
    let store = database.get(storeName);
    if (!store) {
      store = createStoreMap();
      database.set(storeName, store);
    }
    return store;
  };

  const createDatabase = (
    databaseName: string,
    stores: Map<string, Map<string, unknown>>
  ): FakeDatabase => ({
    objectStoreNames: {
      contains: (name: string) => stores.has(name),
    },
    createObjectStore: (name: string) => {
      if (!stores.has(name)) stores.set(name, createStoreMap());
    },
    transaction: (storeName: string) => {
      const store = ensureStore(databaseName, storeName);
      const transaction: FakeTransaction = {
        objectStore: () => ({
          get: (key: string) => {
            const request: FakeRequest = {};
            queueMicrotask(() => {
              request.result = store.get(key);
              request.onsuccess?.();
            });
            return request;
          },
          put: (value: unknown) => {
            const request: FakeRequest = {};
            queueMicrotask(() => {
              const key =
                value && typeof value === 'object' && 'key' in value
                  ? String((value as StoreRecord).key)
                  : '';
              store.set(key, value);
              request.result = key;
              request.onsuccess?.();
              transaction.oncomplete?.();
            });
            return request;
          },
          delete: (key: string) => {
            const request: FakeRequest = {};
            queueMicrotask(() => {
              store.delete(key);
              request.result = undefined;
              request.onsuccess?.();
              transaction.oncomplete?.();
            });
            return request;
          },
        }),
      };
      return transaction;
    },
    close: () => undefined,
  });

  const factory = {
    open: (name: string, version?: number) => {
      const request: FakeRequest = {};
      queueMicrotask(() => {
        const existing = databases.has(name);
        const stores = ensureDatabase(name);
        const database = createDatabase(name, stores);
        request.result = database;
        if (!existing) request.onupgradeneeded?.();
        request.onsuccess?.();
      });
      void version;
      return request;
    },
  };

  (globalThis as { indexedDB?: IDBFactory }).indexedDB =
    factory as unknown as IDBFactory;

  return {
    seed: (storeName: string, record: StoreRecord) => {
      const store = ensureStore(NARRATION_CACHE_DB_NAME, storeName);
      store.set(String(record.key), record);
    },
    read: (storeName: string, key: string) => {
      const store = databases.get(NARRATION_CACHE_DB_NAME)?.get(storeName);
      return store?.get(key);
    },
    restore: () => {
      if (hadOwnIndexedDb) {
        (globalThis as { indexedDB?: IDBFactory }).indexedDB =
          previousIndexedDb;
      } else {
        delete (globalThis as { indexedDB?: IDBFactory }).indexedDB;
      }
    },
  };
}
