import { useState, useEffect, useCallback } from 'react';
import { InventoryItem, ItemStatus, AppSettings } from '@/types/inventory';
import { 
  getAllItems, 
  saveItem, 
  deleteItem, 
  getItemsByStatus,
  getSettings,
  saveSettings,
  exportData,
  importData
} from '@/lib/storage';
import { generateAISuggestions } from '@/lib/openrouter';
import { toast } from 'sonner';

export function useInventory() {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [generatingAI, setGeneratingAI] = useState<string | null>(null);

  const loadItems = useCallback(async () => {
    try {
      const data = await getAllItems();
      setItems(data.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
    } catch (error) {
      console.error('Failed to load items:', error);
      toast.error('Failed to load inventory');
    }
  }, []);

  const loadSettings = useCallback(async () => {
    const s = await getSettings();
    setSettings(s);
  }, []);

  useEffect(() => {
    Promise.all([loadItems(), loadSettings()]).finally(() => setLoading(false));
  }, [loadItems, loadSettings]);

  const addItem = useCallback(async (item: Omit<InventoryItem, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newItem: InventoryItem = {
      ...item,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    await saveItem(newItem);
    setItems(prev => [newItem, ...prev]);
    toast.success('Item added');
    return newItem;
  }, []);

  const updateItem = useCallback(async (id: string, updates: Partial<InventoryItem>) => {
    const item = items.find(i => i.id === id);
    if (!item) return;
    
    const updated = { ...item, ...updates, updatedAt: new Date().toISOString() };
    await saveItem(updated);
    setItems(prev => prev.map(i => i.id === id ? updated : i));
    toast.success('Item updated');
    return updated;
  }, [items]);

  const removeItem = useCallback(async (id: string) => {
    await deleteItem(id);
    setItems(prev => prev.filter(i => i.id !== id));
    toast.success('Item deleted');
  }, []);

  const generateSuggestions = useCallback(async (item: Partial<InventoryItem>) => {
    setGeneratingAI(item.id || 'new');
    try {
      const suggestions = await generateAISuggestions(item);
      toast.success('AI suggestions generated');
      return suggestions;
    } catch (error) {
      console.error('AI generation failed:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to generate suggestions');
      throw error;
    } finally {
      setGeneratingAI(null);
    }
  }, []);

  const updateSettings = useCallback(async (newSettings: Partial<AppSettings>) => {
    const updated = await saveSettings(newSettings);
    setSettings(updated);
    toast.success('Settings saved');
  }, []);

  const exportAllData = useCallback(async () => {
    const json = await exportData();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `inventory-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Data exported');
  }, []);

  const importAllData = useCallback(async (file: File) => {
    const text = await file.text();
    await importData(text);
    await loadItems();
    await loadSettings();
    toast.success('Data imported');
  }, [loadItems, loadSettings]);

  const getStats = useCallback(() => {
    const total = items.length;
    const draft = items.filter(i => i.status === 'draft').length;
    const listed = items.filter(i => i.status === 'listed').length;
    const sold = items.filter(i => i.status === 'sold').length;
    const totalValue = items.reduce((sum, i) => sum + (i.suggestedPrice || 0), 0);
    const soldValue = items.filter(i => i.status === 'sold').reduce((sum, i) => sum + (i.soldPrice || 0), 0);
    
    return { total, draft, listed, sold, totalValue, soldValue };
  }, [items]);

  return {
    items,
    settings,
    loading,
    generatingAI,
    addItem,
    updateItem,
    removeItem,
    generateSuggestions,
    updateSettings,
    exportAllData,
    importAllData,
    getStats,
    refresh: loadItems,
  };
}