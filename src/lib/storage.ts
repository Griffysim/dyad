import { openDB, DBSchema, IDBPDatabase } from 'idb';
import { InventoryItem, AppSettings, DEFAULT_SETTINGS } from '@/types/inventory';

interface InventoryDB extends DBSchema {
  items: {
    key: string;
    value: InventoryItem;
    indexes: { 'by-status': string; 'by-category': string; 'by-date': string };
  };
  settings: {
    key: string;
    value: AppSettings & { key: string };
  };
  aiCache: {
    key: string;
    value: { key: string; data: unknown; timestamp: number };
    indexes: { 'by-timestamp': number };
  };
}

let dbInstance: IDBPDatabase<InventoryDB> | null = null;

export async function getDB(): Promise<IDBPDatabase<InventoryDB>> {
  if (dbInstance) return dbInstance;
  
  dbInstance = await openDB<InventoryDB>('inventory-app', 1, {
    upgrade(db) {
      const itemStore = db.createObjectStore('items', { keyPath: 'id' });
      itemStore.createIndex('by-status', 'status');
      itemStore.createIndex('by-category', 'category');
      itemStore.createIndex('by-date', 'createdAt');
      
      db.createObjectStore('settings', { keyPath: 'key' });
      
      const cacheStore = db.createObjectStore('aiCache', { keyPath: 'key' });
      cacheStore.createIndex('by-timestamp', 'timestamp');
    },
  });
  
  return dbInstance;
}

// Items
export async function getAllItems(): Promise<InventoryItem[]> {
  const db = await getDB();
  return db.getAllFromIndex('items', 'by-date');
}

export async function getItem(id: string): Promise<InventoryItem | undefined> {
  const db = await getDB();
  return db.get('items', id);
}

export async function saveItem(item: InventoryItem): Promise<void> {
  const db = await getDB();
  await db.put('items', { ...item, updatedAt: new Date().toISOString() });
}

export async function deleteItem(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('items', id);
}

export async function getItemsByStatus(status: InventoryItem['status']): Promise<InventoryItem[]> {
  const db = await getDB();
  return db.getAllFromIndex('items', 'by-status', status);
}

export async function getItemsByCategory(category: string): Promise<InventoryItem[]> {
  const db = await getDB();
  return db.getAllFromIndex('items', 'by-category', category);
}

// Settings
export async function getSettings(): Promise<AppSettings> {
  const db = await getDB();
  const settings = await db.get('settings', 'app');
  return settings || DEFAULT_SETTINGS;
}

export async function saveSettings(settings: Partial<AppSettings>): Promise<AppSettings> {
  const db = await getDB();
  const current = await getSettings();
  const updated = { ...current, ...settings };
  await db.put('settings', { key: 'app', ...updated });
  return updated;
}

// AI Cache
export async function getAICache(key: string): Promise<unknown | null> {
  const db = await getDB();
  const entry = await db.get('aiCache', key);
  if (!entry) return null;
  
  // Cache expires after 24 hours
  if (Date.now() - entry.timestamp > 24 * 60 * 60 * 1000) {
    await db.delete('aiCache', key);
    return null;
  }
  
  return entry.data;
}

export async function setAICache(key: string, data: unknown): Promise<void> {
  const db = await getDB();
  await db.put('aiCache', { key, data, timestamp: Date.now() });
}

// Export/Import
export async function exportData(): Promise<string> {
  const items = await getAllItems();
  const settings = await getSettings();
  return JSON.stringify({ items, settings, exportedAt: new Date().toISOString() }, null, 2);
}

export async function importData(json: string): Promise<void> {
  const db = await getDB();
  const { items, settings } = JSON.parse(json);
  
  const tx = db.transaction(['items', 'settings'], 'readwrite');
  await Promise.all([
    ...items.map((item: InventoryItem) => tx.objectStore('items').put(item)),
    tx.objectStore('settings').put({ key: 'app', ...settings }),
  ]);
  await tx.done;
}