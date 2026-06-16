"use client";

import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { 
  Camera, 
  Sparkles, 
  Loader2, 
  ArrowLeft, 
  Save, 
  Trash2,
  Image,
  Tag,
  DollarSign,
  Tag as TagIcon,
  Smile,
  Frown,
  HelpCircle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { cn } from '@/lib/utils';
import { useInventory } from '@/hooks/useInventory';
import { CameraModal } from '@/components/ui/camera-modal';
import { AIAssistant } from '@/components/ui/ai-assistant';
import { InventoryItem, ItemCondition, ItemStatus, CATEGORIES, CONDITION_LABELS, STATUS_LABELS, PLATFORM_LABELS } from '@/types/inventory';
import { generateAISuggestions } from '@/lib/openrouter';
import { toast } from 'sonner';

export function AddItem() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEditing = !!id;
  const { items, addItem, updateItem, generateSuggestions, generatingAI } = useInventory();
  
  const [item, setItem] = useState<Partial<InventoryItem>>({
    name: '',
    description: '',
    category: '',
    subcategory: '',
    condition: 'good',
    purchasePrice: undefined,
    suggestedPrice: 0,
    listedPrice: undefined,
    status: 'draft',
    photos: [],
    tags: [],
    notes: '',
  });
  
  const [showCamera, setShowCamera] = useState(false);
  const [showAI, setShowAI] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState<InventoryItem['aiSuggestions'] | null>(null);
  const [activeTab, setActiveTab] = useState('basic');
  const [saving, setSaving] = useState(false);

  const existingItem = items.find(i => i.id === id);

  useEffect(() => {
    if (existingItem) {
      setItem(existingItem);
      setAiSuggestions(existingItem.aiSuggestions || null);
    }
  }, [existingItem]);

  const handleChange = (field: string, value: unknown) => {
    setItem(prev => ({ ...prev, [field]: value }));
  };

  const handlePhotoCapture = (photo: string) => {
    setItem(prev => ({ 
      ...prev, 
      photos: [...(prev.photos || []), photo] 
    }));
    setShowCamera(false);
  };

  const removePhoto = (index: number) => {
    setItem(prev => ({ 
      ...prev, 
      photos: prev.photos?.filter((_, i) => i !== index) || [] 
    }));
  };

  const handleGenerateAI = async () => {
    if (!item.name || !item.category) {
      toast.error('Please enter item name and category first');
      return;
    }
    
    try {
      const suggestions = await generateSuggestions(item);
      setAiSuggestions(suggestions);
      setShowAI(true);
      
      // Auto-apply suggestions
      setItem(prev => ({
        ...prev,
        suggestedPrice: suggestions.suggestedPrice.recommended,
        description: suggestions.suggestedDescription,
        category: suggestions.suggestedCategory,
        subcategory: suggestions.suggestedSubcategory || prev.subcategory,
        tags: [...new Set([...(prev.tags || []), ...suggestions.suggestedTags])],
        aiSuggestions: suggestions,
      }));
      
      toast.success('AI suggestions applied!');
    } catch (error) {
      // Error handled in hook
    }
  };

  const handleSave = async () => {
    if (!item.name.trim()) {
      toast.error('Please enter an item name');
      return;
    }
    if (!item.category) {
      toast.error('Please select a category');
      return;
    }

    setSaving(true);
    try {
      const itemData: Omit<InventoryItem, 'id' | 'createdAt' | 'updatedAt'> = {
        name: item.name.trim(),
        description: item.description.trim(),
        category: item.category,
        subcategory: item.subcategory,
        condition: item.condition as ItemCondition,
        purchasePrice: item.purchasePrice,
        suggestedPrice: item.suggestedPrice || 0,
        listedPrice: item.listedPrice,
        status: item.status as ItemStatus,
        photos: item.photos || [],
        tags: item.tags || [],
        notes: item.notes || '',
        aiSuggestions: aiSuggestions || undefined,
      };

      if (isEditing) {
        await updateItem(id!, itemData);
      } else {
        await addItem(itemData);
      }
      
      toast.success(isEditing ? 'Item updated' : 'Item added');
      navigate('/inventory');
    } catch (error) {
      toast.error('Failed to save item');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (confirm('Are you sure you want to delete this item?')) {
      await updateItem(id!, { status: 'archived' });
      navigate('/inventory');
    }
  };

  const subcategories = CATEGORIES.find(c => c.id === item.category)?.subcategories || [];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="lg:hidden">
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{isEditing ? 'Edit Item' : 'Add New Item'}</h1>
          <p className="text-gray-500 dark:text-gray-400">Fill in the details below. Use AI to get smart suggestions.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => setShowAI(true)} disabled={generatingAI === (id || 'new')}>
            <Sparkles className="w-4 h-4 mr-2" />
            AI Assistant
          </Button>
          <Button onClick={handleSave} disabled={saving} className="bg-gradient-to-r from-blue-600 to-orange-500">
            <Save className="w-4 h-4 mr-2" />
            {saving ? 'Saving...' : (isEditing ? 'Update' : 'Save')}
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="basic">Basic Info</TabsTrigger>
          <TabsTrigger value="pricing">Pricing</TabsTrigger>
          <TabsTrigger value="details">Details</TabsTrigger>
        </TabsList>

        {/* Basic Info Tab */}
        <TabsContent value="basic" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">Photos</CardTitle>
              <CardDescription>Add up to 10 photos. Good photos increase sales by 40%</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 mb-4">
                {item.photos?.map((photo, index) => (
                  <div key={index} className="relative aspect-square rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700 group">
                    <img src={photo} alt={`${item.name} ${index + 1}`} className="w-full h-full object-cover" />
                    <button
                      onClick={() => removePhoto(index)}
                      className="absolute top-1 right-1 w-6 h-6 bg-red-500/90 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                    <span className="absolute bottom-1 left-1 text-xs bg-black/50 text-white px-1.5 rounded">{index + 1}</span>
                  </div>
                ))}
                {(item.photos?.length || 0) < 10 && (
                  <Button 
                    variant="outline" 
                    className="aspect-square flex flex-col items-center justify-center gap-2 border-dashed border-gray-300 dark:border-gray-600 hover:border-orange-400 hover:bg-orange-50 dark:hover:bg-orange-900/20"
                    onClick={() => setShowCamera(true)}
                  >
                    <Camera className="w-6 h-6 text-gray-400" />
                    <span className="text-xs text-gray-500">Add Photo</span>
                  </Button>
                )}
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400">{item.photos?.length || 0}/10 photos</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">Basic Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="name">Item Name *</Label>
                <Input
                  id="name"
                  value={item.name || ''}
                  onChange={(e) => handleChange('name', e.target.value)}
                  placeholder="e.g., iPhone 13 Pro Max 256GB Graphite"
                  className="mt-1"
                />
              </div>
              
              <div>
                <Label htmlFor="category">Category *</Label>
                <Select value={item.category || ''} onValueChange={(v) => { handleChange('category', v); handleChange('subcategory', ''); }}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map(cat => (
                      <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {subcategories.length > 0 && (
                <div>
                  <Label htmlFor="subcategory">Subcategory</Label>
                  <Select value={item.subcategory || ''} onValueChange={(v) => handleChange('subcategory', v)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select subcategory" />
                    </SelectTrigger>
                    <SelectContent>
                      {subcategories.map(sub => (
                        <SelectItem key={sub} value={sub}>{sub}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div>
                <Label htmlFor="condition">Condition *</Label>
                <div className="grid grid-cols-5 gap-2 mt-2">
                  {(['new', 'like-new', 'good', 'fair', 'poor'] as ItemCondition[]).map(cond => (
                    <button
                      key={cond}
                      type="button"
                      onClick={() => handleChange('condition', cond)}
                      className={cn(
                        'p-3 rounded-lg border-2 text-center transition-all',
                        item.condition === cond
                          ? 'border-orange-500 bg-orange-50 dark:bg-orange-900/20'
                          : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                      )}
                    >
                      <p className="text-xs font-medium capitalize">{CONDITION_LABELS[cond]}</p>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={item.description || ''}
                  onChange={(e) => handleChange('description', e.target.value)}
                  .target.value)}
                  placeholder="Describe the item... (AI can help write this)"
                  rows={4}
                  className="mt-1"
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Pricing Tab */}
        <TabsContent value="pricing" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">Pricing</CardTitle>
              <CardDescription>Set your prices. AI can suggest optimal pricing based on market data.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="purchasePrice">Purchase Price (Optional)</Label>
                  <Input
                    id="purchasePrice"
                    type="number"
                    step="0.01"
                    min="0"
                    value={item.purchasePrice || ''}
                    onChange={(e) => handleChange('purchasePrice', e.target.value ? parseFloat(e.target.value) : undefined)}
                    placeholder="0.00"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="suggestedPrice">AI Suggested Price *</Label>
                  <Input
                    id="suggestedPrice"
                    type="number"
                    step="0.01"
                    min="0"
                    value={item.suggestedPrice || ''}
                    onChange={(e) => handleChange('suggestedPrice', e.target.value ? parseFloat(e.target.value) : 0)}
                    placeholder="0.00"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="listedPrice">Listed Price (Optional)</Label>
                  <Input
                    id="listedPrice"
                    type="number"
                    step="0.01"
                    min="0"
                    value={item.listedPrice || ''}
                    onChange={(e) => handleChange('listedPrice', e.target.value ? parseFloat(e.target.value) : undefined)}
                    placeholder="0.00"
                    className="mt-1"
                  />
                </div>
              </div>

              {aiSuggestions && (
                <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                  <h4 className="font-medium text-blue-900 dark:text-blue-100 mb-3 flex items-center gap-2">
                    <Sparkles className="w-4 h-4" /> AI Price Analysis
                  </h4>
                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <p className="text-blue-600 dark:text-blue-400">Min</p>
                      <p className="font-semibold">${aiSuggestions.suggestedPrice.min}</p>
                    </div>
                    <div>
                      <p className="text-blue-600 dark:text-blue-400">Recommended</p>
                      <p className="font-semibold text-lg">${aiSuggestions.suggestedPrice.recommended}</p>
                    </div>
                    <div>
                      <p className="text-blue-600 dark:text-blue-400">Max</p>
                      <p className="font-semibold">${aiSuggestions.suggestedPrice.max}</p>
                    </div>
                  </div>
                  <p className="text-sm text-blue-700 dark:text-blue-300 mt-2">{aiSuggestions.suggestedPrice.reasoning}</p>
                </div>
              )}

              <div>
                <Label htmlFor="status">Status</Label>
                <div className="grid grid-cols-4 gap-2 mt-2">
                  {(['draft', 'listed', 'sold', 'archived'] as ItemStatus[]).map(status => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => handleChange('status', status)}
                      className={cn(
                        'p-3 rounded-lg border-2 text-center transition-all text-sm',
                        item.status === status
                          ? 'border-orange-500 bg-orange-50 dark:bg-orange-900/20 text-orange-700 dark:text-orange-400'
                          : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                      )}
                    >
                      {STATUS_LABELS[status]}
                    </button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {aiSuggestions && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">Market Analysis</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    <p className="text-xs text-gray-500 dark:text-gray-400">Avg Price</p>
                    <p className="font-bold text-lg">${aiSuggestions.marketAnalysis.averagePrice}</p>
                  </div>
                  <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    <p className="text-xs text-gray-500 dark:text-gray-400">Demand</p>
                    <Badge variant="outline" className={cn(
                      'capitalize',
                      aiSuggestions.marketAnalysis.demandLevel === 'high' && 'bg-green-100 text-green-700',
                      aiSuggestions.marketAnalysis.demandLevel === 'medium' && 'bg-yellow-100 text-yellow-700',
                      aiSuggestions.marketAnalysis.demandLevel === 'low' && 'bg-red-100 text-red-700'
                    )}>
                      {aiSuggestions.marketAnalysis.demandLevel}
                    </Badge>
                  </div>
                  <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    <p className="text-xs text-gray-500 dark:text-gray-400">Competition</p>
                    <Badge variant="outline" className={cn(
                      'capitalize',
                      aiSuggestions.marketAnalysis.competitionLevel === 'high' && 'bg-red-100 text-red-700',
                      aiSuggestions.marketAnalysis.competitionLevel === 'medium' && 'bg-yellow-100 text-yellow-700',
                      aiSuggestions.marketAnalysis.competitionLevel === 'low' && 'bg-green-100 text-green-700'
                    )}>
                      {aiSuggestions.marketAnalysis.competitionLevel}
                    </Badge>
                  </div>
                  <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    <p className="text-xs text-gray-500 dark:text-gray-400">Best Platform</p>
                    <p className="font-medium capitalize">{PLATFORM_LABELS[aiSuggestions.sellingStrategy.recommendedPlatform]}</p>
                  </div>
                </div>

                <div>
                  <h5 className="font-medium mb-2">Recent Comparable Sales</h5>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {aiSuggestions.marketAnalysis.recentSales.map((sale, i) => (
                      <div key={i} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                        <div>
                          <p className="text-sm font-medium">{sale.title}</p>
                          <p className="text-xs text-gray-500">{PLATFORM_LABELS[sale.platform]} • {sale.condition} • {format(new Date(sale.date), 'MMM d, yyyy')}</p>
                        </div>
                        <span className="font-bold text-green-600 dark:text-green-400">${sale.price}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h5 className="font-medium mb-2">Selling Strategy</h5>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-500 dark:text-gray-400">Pricing Strategy</p>
                      <Badge variant="outline" className="capitalize">{aiSuggestions.sellingStrategy.pricingStrategy.replace('-', ' ')}</Badge>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500 dark:text-gray-400">Timing</p>
                      <p className="text-sm">{aiSuggestions.sellingStrategy.timingAdvice}</p>
                    </div>
                  </div>
                  <div className="mt-4 space-y-2">
                    <h6 className="font-medium text-sm">Photo Tips</h6>
                    <ul className="space-y-1 text-sm text-gray-600 dark:text-gray-400">
                      {aiSuggestions.sellingStrategy.photoTips.map((tip, i) => (
                        <li key={i} className="flex items-start gap-2">• {tip}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Details Tab */}
        <TabsContent value="details" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">Tags & Keywords</CardTitle>
              <CardDescription>Add relevant tags to help buyers find your item</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {item.tags?.map((tag, index) => (
                  <Badge key={index} variant="secondary" className="gap-1">
                    {tag}
                    <button type="button" onClick={() => handleChange('tags', item.tags?.filter((_, i) => i !== index))} className="ml-1">
                      <X className="w-3 h-3" />
                    </button>
                  </Badge>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    const newTag = prompt('Enter a tag:');
                    if (newTag) handleChange('tags', [...(item.tags || []), newTag.trim()]);
                  }}
                  className="px-3 py-1 border border-dashed border-gray-300 dark:border-gray-600 rounded-full text-sm text-gray-500 hover:border-orange-400 hover:text-orange-500 transition-colors"
                >
                  + Add Tag
                </button>
              </div>
              {aiSuggestions?.suggestedTags.length && (
                <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                  <p className="text-sm text-blue-700 dark:text-blue-300 mb-2">AI Suggested Tags:</p>
                  <div className="flex flex-wrap gap-2">
                    {aiSuggestions.suggestedTags.map(tag => (
                      <Badge key={tag} variant="outline" className="cursor-pointer hover:bg-blue-100 dark:hover:bg-blue-900/30" 
                        onClick={() => handleChange('tags', [...new Set([...(item.tags || []), tag])])}>
                        + {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Private Notes</CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                value={item.notes || ''}
                onChange={(e) => handleChange('notes', e.target.value)}
                placeholder="Internal notes (not visible to buyers)..."
                rows={4}
                className="w-full"
              />
            </CardContent>
          </Card>

          {isEditing && (
            <Card className="border-red-200 dark:border-red-800">
              <CardContent className="pt-6">
                <Button variant="destructive" onClick={handleDelete} className="w-full">
                  <Trash2 className="w-4 h-4 mr-2" />
                  Archive Item
                </Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>

      {/* Camera Modal */}
      <CameraModal
        isOpen={showCamera}
        onClose={() => setShowCamera(false)}
        onCapture={handlePhotoCapture}
        existingPhotos={item.photos}
      />

      {/* AI Assistant Modal */}
      <AIAssistant
        isOpen={showAI}
        onClose={() => setShowAI(false)}
        settings={{ openRouterApiKey: '', openRouterModel: '', defaultCurrency: 'USD', autoBackup: true, theme: 'system' }}
        contextItem={item.name ? { name: item.name, category: item.category, description: item.description || '' } : null}
      />
    </div>
  );
}