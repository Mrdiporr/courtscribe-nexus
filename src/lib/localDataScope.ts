import { supabase } from '@/integrations/supabase/client';

const openDatabases = new Map<string, Promise<IDBDatabase>>();

export async function openAccountScopedDatabase(
  baseName: string,
  version: number,
  onUpgrade: (database: IDBDatabase) => void,
): Promise<IDBDatabase> {
  const { data, error } = await supabase.auth.getSession();
  const userId = data.session?.user.id;

  if (error || !userId) {
    throw new Error('Sign in to access locally stored court data.');
  }

  const databaseName = `${baseName}_${userId}`;
  let opening = openDatabases.get(databaseName);

  if (!opening) {
    opening = new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open(databaseName, version);

      request.onerror = () => reject(request.error ?? new Error('Could not open local storage.'));
      request.onupgradeneeded = () => onUpgrade(request.result);
      request.onsuccess = () => {
        const database = request.result;
        database.onversionchange = () => {
          database.close();
          openDatabases.delete(databaseName);
        };
        resolve(database);
      };
    });
    openDatabases.set(databaseName, opening);
  }

  try {
    return await opening;
  } catch (error) {
    if (openDatabases.get(databaseName) === opening) {
      openDatabases.delete(databaseName);
    }
    throw error;
  }
}