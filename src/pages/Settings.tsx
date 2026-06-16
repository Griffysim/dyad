"use client";

import { useState, useEffect } from 'react';
import { 
  Key, 
  Brain, 
  Save, 
  Loader2, 
  CheckCircle, 
  AlertCircle,
  Download,
  Upload,
  Trash2,
  Database,
  Shield,
  Info,
  Sparkles
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import { useInventory } from '@/hooks/useInventory';
import { AppSettings, DEFAULT_SETTINGS } from '@/types/inventory';
import { testAPIKey } from '@/lib/openrouter';
import { toast } from 'sonner';

const OPENROUTER_MODELS = [
  { id: 'anthropic/claude-3.5-sonnet', name: 'Claude 3.5 Sonnet', description: 'Best for analysis & reasoning' },
  { id: 'anthropic/claude-3-haiku', name: 'Claude 3 Haiku', description: 'Fast & cost-effective' },
  { id: 'openai/gpt-4o', name: 'GPT-4o', description: 'Latest OpenAI model' },
  { id: 'openai/gpt-4o-mini', name: 'GPT-4o Mini', description: 'Fast & affordable' },
  { id: 'google/gemini-pro-1.5', name: 'Gemini 1.5 Pro', description: 'Google\'s latest model' },
  { id: 'meta-llama/llama-3.1-70b-instruct', name: 'Llama 3.1 70B', description: 'Open source, good quality' },
  { id: 'mistralai/mistral-large', name: 'Mistral Large', description: 'Strong multilingual support' },
];

export function Settings() {
  const { settings, updateSettings, exportAllData, importAllData } = useInventory();
  const [apiKey, setApiKey] = useState('');
  const [selectedModel, setSelectedModel] = useState(DEFAULT_SETTINGS.openRouterModel);
  const [currency, setCurrency] = useState(DEFAULT_SETTINGS.defaultCurrency);
  const [autoBackup, setAutoBackup] = useState(DEFAULT_SETTINGS.autoBackup);
  const [theme, setTheme] = useState<'light' | 'dark' | 'system'>('system');
  const [testingKey, setTestingKey] = useState(false);
  const [keyValid, setKeyValid] = useState<null | boolean>(null);
  const [importFile, setImportFile] = useState<File | null>(null);

  useEffect(() => {
    if (settings) {
      setApiKey(settings.openRouterApiKey);
      setSelectedModel(settings.openRouterModel);
      setCurrency(settings.defaultCurrency);
      setAutoBackup(settings.autoBackup);
      setTheme(settings.theme);
    }
  }, [settings]);

  const handleSaveAPI = async () => {
    if (!apiKey.trim()) {
      toast.error('Please enter an API key');
      return;
    }
    
    setTestingKey(true);
    setKeyValid(null);
    
    const valid = await testAPIKey(apiKey.trim(), selectedModel);
    setKeyValid(valid);
    setTestingKey(false);
    
    if (valid) {
      await updateSettings({ openRouterApiKey: apiKey.trim(), openRouterModel: selectedModel });
      toast.success('API key validated and saved!');
    } else {
      toast.error('Invalid API key. Please check and try again.');
    }
  };

  const handleModelChange = async (model: string) => {
    setSelectedModel(model);
    if (apiKey.trim()) {
      await updateSettings({ openRouterModel: model });
    }
  };

  const handleCurrencyChange = async (curr: string) => {
    setCurrency(curr);
    await updateSettings({ defaultCurrency: curr });
  };

  const handleThemeChange = async (t: 'light' | 'dark' | 'system') => {
    setTheme(t);
    await updateSettings({ theme: t });
  };

  const handleBackupToggle = async (checked: boolean) => {
    setAutoBackup(checked);
    await updateSettings({ autoBackup: checked });
  };

  const handleExport = () => exportAllData();

  const handleImport = async () => {
    if (!importFile) return;
    try {
      await importAllData(importFile);
      setImportFile(null);
    } catch {
      toast.error('Failed to import data. Check file format.');
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Settings</h1>
        <p className="text-gray-500 dark:text-gray-400">Configure your preferences and AI settings</p>
      </div>

      <Tabs defaultValue="ai" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="ai"><Brain className="w-4 h-4 mr-2" /> AI Assistant</TabsTrigger>
          <TabsTrigger value="general"><Shield className="w-4 h-4 mr-2" /> General</TabsTrigger>
          <TabsTrigger value="data"><Database className="w-4 h-4 mr-2" /> Data</TabsTrigger>
        </TabsList>

        {/* AI Settings */}
        <TabsContent value="ai" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Key className="w-5 h-5" /> OpenRouter API Configuration</CardTitle>
              <CardDescription>Connect to OpenRouter for AI-powered pricing, descriptions, and market analysis</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="apiKey">API Key</Label>
                <div className="relative mt-1">
                  <Input
                    id="apiKey"
                    type="password"
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    placeholder="sk-or-v1-..."
                    className="pr-12"
                  />
                  {keyValid === true && (
                    <CheckCircle className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-green-500" />
                  )}
                  {keyValid === false && (
                    <AlertCircle className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-red-500" />
                  )}
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  Get your API key from <a href="https://openrouter.ai/keys" target="_blank" rel="noopener" className="text-blue-600 hover:underline">openrouter.ai/keys</a>
                </p>
              </div>

              <div>
                <Label htmlFor="model">AI Model</Label>
                <Select value={selectedModel} onValueChange={handleModelChange}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select model" />
                  </SelectTrigger>
                  <SelectContent>
                    {OPENROUTER_MODELS.map(model => (
                      <SelectItem key={model.id} value={model.id}>
                        <div>
                          <p className="font-medium">{model.name}</p>
                          <p className="text-xs text-gray-500">{model.description}</p>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <Button 
                onClick={handleSaveAPI} 
                disabled={testingKey || !apiKey.trim()}
                className="w-full bg-gradient-to-r from-blue-600 to-orange-500"
              >
                {testingKey ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Testing...
                  </>
                ) : keyValid === true ? (
                  <>
                    <CheckCircle className="w-4 h-4 mr-2" />
                    API Key Valid & Saved
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4 mr-2" />
                    Test & Save API Key
                  </>
                )}
              </Button>

              {keyValid === false && (
                <p className="text-sm text-red-600 dark:text-red-400 flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" /> Invalid API key. Please check your key and try again.
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Info className="w-5 h-5" /> About AI Features</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-gray-600 dark:text-gray-400">
              <div className="flex items-start gap-3">
                <Sparkles className="w-5 h-5 text-orange-500 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium">Smart Pricing</p>
                  <p>AI analyzes market data to suggest optimal price ranges</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Sparkles className="w-5 h-5 text-orange-500 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium">Auto Descriptions</p>
                  <p>Generate compelling, SEO-optimized listings automatically</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Sparkles className="w-5 h-5 text-orange-500 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium">Market Research</p>
                  <p>Get comparable sales data and platform recommendations</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Sparkles className="w-5 h-5 text-orange-500 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium">Category Suggestions</p>
                  <p>AI categorizes items for maximum visibility</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* General Settings */}
        <TabsContent value="general" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Appearance</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Theme</p>
                  <p className="text-sm text-gray-500">Choose your preferred color scheme</p>
                </div>
                <Select value={theme} onValueChange={handleThemeChange}>
                  <SelectTrigger className="w-48">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="light">Light</SelectItem>
                    <SelectItem value="dark">Dark</SelectItem>
                    <SelectItem value="system">System</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Currency & Regional</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="currency">Default Currency</Label>
                <Select value={currency} onValueChange={handleCurrencyChange}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="USD">USD ($)</SelectItem>
                    <SelectItem value="EUR">EUR (€)</SelectItem>
                    <SelectItem value="GBP">GBP (£)</SelectItem>
                    <SelectItem value="CAD">CAD ($)</SelectItem>
                    <SelectItem value="AUD">AUD ($)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Backup</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Auto Backup</p>
                  <p className="text-sm text-gray-500">Automatically backup data to browser storage</p>
                </div>
                <Switch checked={autoBackup} onCheckedChange={handleBackupToggle} />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Data Management */}
        <TabsContent value="data" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Download className="w-5 h-5" /> Export Data</CardTitle>
              <CardDescription>Download a complete backup of your inventory and settings</CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="outline" onClick={handleExport} className="w-full">
                <Download className="w-4 h-4 mr-2" />
                Export All Data (JSON)
              </Button>
              <p className="text-xs text-gray-500 dark:text-gray-400 text-center mt-2">
                Includes all items, photos, AI suggestions, and settings
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Upload className="w-5 h-5" /> Import Data</CardTitle>
              <CardDescription>Restore from a previous backup file</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Input
                type="file"
                accept=".json"
                onChange={(e) => setImportFile(e.target.files?.[0] || null)}
                className="border-dashed border-gray-300 dark:border-gray-600"
              />
              <Button 
                variant="outline" 
                onClick={handleImport} 
                disabled={!importFile}
                className="w-full"
              >
                <Upload className="w-4 h-4 mr-2" />
                Import Backup
              </Button>
              <p className="text-xs text-gray-500 dark:text-gray-400 text-center">
                Warning: This will overwrite your current data
              </p>
            </CardContent>
          </Card>

          <Card className="border-red-200 dark:border-red-800">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-red-600 dark:text-red-400"><Trash2 className="w-5 h-5" /> Danger Zone</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">These actions are irreversible</p>
              <Button variant="destructive" onClick={() => { /* clear all */ }} className="w-full">
                <Trash2 className="w-4 h-4 mr-2" />
                Clear All Data
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}