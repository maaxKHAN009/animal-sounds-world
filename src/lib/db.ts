import { openDB, DBSchema, IDBPDatabase } from 'idb';

interface GameDB extends DBSchema {
  animals: {
    key: number;
    value: {
      id?: number;
      user_id: number;
      x: number;
      y: number;
      real_name: string;
      custom_name: string;
      sound_data: string;
      image_data: string;
      synced: boolean;
    };
  };
  user: {
    key: string;
    value: any;
  };
}

let dbPromise: Promise<IDBPDatabase<GameDB>> | null = null;

export async function getDB() {
  if (!dbPromise) {
    dbPromise = openDB<GameDB>('game-db', 1, {
      upgrade(db) {
        db.createObjectStore('animals', { keyPath: 'id', autoIncrement: true });
        db.createObjectStore('user');
      },
    });
  }
  return dbPromise;
}

export async function saveAnimalLocal(animal: any) {
  const db = await getDB();
  return db.put('animals', { ...animal, synced: false });
}

export async function getUnsyncedAnimals() {
  const db = await getDB();
  const all = await db.getAll('animals');
  return all.filter(a => !a.synced);
}

export async function markAnimalsSynced(ids: number[]) {
  const db = await getDB();
  const tx = db.transaction('animals', 'readwrite');
  for (const id of ids) {
    const animal = await tx.store.get(id);
    if (animal) {
      animal.synced = true;
      await tx.store.put(animal);
    }
  }
  await tx.done;
}

export async function saveUserLocal(user: any) {
  const db = await getDB();
  await db.put('user', user, 'current_user');
}

export async function getUserLocal() {
  const db = await getDB();
  return db.get('user', 'current_user');
}

export async function clearUserLocal() {
  const db = await getDB();
  await db.delete('user', 'current_user');
}
