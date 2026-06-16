"use client";

import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  ArrowLeft, 
  Edit, 
  Trash2, 
  Share2, 
  Copy, 
  ExternalLink,
  Tag,
  DollarSign,
  Calendar,
  Camera,
  Sparkles,
  CheckCircle,
  XCircle,
  MoreVertical
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useInventory } from '@/hooks/useInventory';
import { CONDITION_LABELS, STATUS_LABELS, PLATFORM_LABELS, CATEGORIES, InventoryItem } from '@/types/inventory';
import { format } from 'date-fns';
import { toast } from 'sonner';

export function ItemDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { items, updateItem, removeItem } = useInventory();
  const [item, setItem] = useState(items.find(i => i.id === id));

  useEffect(() => {
    const found = items.find(i => i.id === id);
    if (found) setItem(found);
  }, [items, id]);

  if (!item) {
    return (
      <div className="text-center py-16">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Item Not Found</h2>
        <Button onClick={() => navigate('/inventory')} className="mt-4">Go Back</Button>
      </div>
    );
  }

  const handleStatusChange = async (status: string) => {
    await updateItem(id!, { status: status as InventoryItem['status'] });
    toast.success('Status updated');
  };

  const handleDelete = async () => {
    if (confirm('Are you sure you want to delete this item?')) {
      await removeItem(id!);
      navigate('/inventory');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{item.name}</h1>
            <p className="text-gray-500 dark:text-gray-400 capitalize">
              {CATEGORIES.find(c => c.id === item.category)?.name || item.category}
              {item.subcategory && ` / ${item.subcategory}`}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" onClick={() => { /* share */ }}>
            <Share2 className="w-4 h-4" />
          </Button>
          <Button variant="outline" size="icon" asChild>
            <Link to={`/add/${id}`}>
              <Edit className="w-4 h-4" />
            </Link>
          </Button>
          <Button variant="outline" size="icon" onClick={handleDelete} className="text-red-600 hover:text-red-700">
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Photos */}
        <div className="lg:col-span-1">
          <Card>
            <CardContent className="p-4">
              {item.photos.length > 0 ? (
                <div className="space-y-3">
                  <div className="aspect-square rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-800">
                    <img src={item.photos[0]} alt={item.name} className="w-full h-full object-cover" />
                  </div>
                  {item.photos.length > 1 && (
                    <div className="grid grid-cols-4 gap-2">
                      {item.photos.slice(1).map((photo, i) => (
                        <div key={i} className="aspect-square rounded-lg overflow-hidden">
                          <img src={photo} alt={`${item.name} ${i + 2}`} className="w-full h-full object-cover" />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="aspect-square rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                  <Camera className="w-12 h-12 text-gray-400" />
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Details */}
        <div className="lg:col-span-2 space-y-6">
          <Tabs defaultValue="details">
            <TabsList>
              <TabsTrigger value="details">Details</TabsTrigger>
              <TabsTrigger value="pricing">Pricing</TabsTrigger>
              <TabsTrigger value="ai">AI Analysis</TabsTrigger>
            </TabsList>

            <TabsContent value="details" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Description</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-700 dark:text-gray-300">{item.description || 'No description provided'}</p>
                </CardContent>
              </Card>

              {item.tags.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle>Tags</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-2">
                      {item.tags.map(tag => (
                        <Badge key={tag} variant="secondary">{tag}</Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {item.notes && (
                <Card>
                  <CardHeader>
                    <CardTitle>Private Notes</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-700 dark:text-gray-300">{item.notes}</p>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="pricing" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Pricing Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-500 dark:text-gray-400">Purchase Price</p>
                      <p className="text-2xl font-bold text-gray-900 dark:text-white">${item.purchasePrice?.toLocaleString() || '—'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500 dark:text-gray-400">Suggested Price</p>
                      <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">${item.suggestedPrice.toLocaleString()}</p>
                    </div>
                  </div>
                  {item.listedPrice && (
                    <div>
                      <p className="text-sm text-gray-500 dark:text-gray-400">Listed Price</p>
                      <p className="text-xl font-semibold text-gray-900 dark:text-white">${item.listedPrice.toLocaleString()}</p>
                    </div>
                  )}
                  {item.soldPrice && (
                    <div>
                      <p className="text-sm text-gray-500 dark:text-gray-400">Sold Price</p>
                      <p className="text-xl font-semibold text-green-600 dark:text-green-400">${item.soldPrice.toLocaleString()}</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Status</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {(['draft', 'listed', 'sold', 'archived'] as const).map(status => (
                      <Button
                        key={status}
                        variant={item.status === status ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => handleStatusChange(status)}
                        className={item.status === status ? 'bg-gradient-to-r from-blue-600 to-orange-500' : ''}
                      >
                        {STATUS_LABELS[status]}
                      </Button>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="ai" className="space-y-4">
              {item.aiSuggestions ? (
                <>
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Sparkles className="w-5 h-5 text-orange-500" />
                        AI Price Analysis
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-3 gap-4 mb-4">
                        <div>
                          <p className="text-sm text-gray-500">Min</p>
                          <p className="text-xl font-bold">${item.aiSuggestions.suggestedPrice.min}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">Recommended</p>
                          <p className="text-xl font-bold text-blue-600">${item.aiSuggestions.suggestedPrice.recommended}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">Max</p>
                          <p className="text-xl font-bold">${item.aiSuggestions.suggestedPrice.max}</p>
                        </div>
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">{item.aiSuggestions.suggestedPrice.reasoning}</p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>Market Analysis</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div>
                        <p className="text-sm text-gray-500">Average Market Price</p>
                        <p className="font-semibold">${item.aiSuggestions.marketAnalysis.averagePrice}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Demand Level</p>
                        <Badge variant="outline" className="capitalize">{item.aiSuggestions.marketAnalysis.demandLevel}</Badge>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Best Platforms</p>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {item.aiSuggestions.marketAnalysis.bestPlatforms.map(p => (
                            <Badge key={p} variant="secondary">{PLATFORM_LABELS[p]}</Badge>
                          ))}
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>Selling Strategy</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">{item.aiSuggestions.sellingStrategy.timingAdvice}</p>
                      <ul className="space-y-1 text-sm">
                        {item.aiSuggestions.sellingStrategy.photoTips.map((tip, i) => (
                          <li key={i} className="flex items-start gap-2">• {tip}</li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                </>
              ) : (
                <div className="text-center py-8">
                  <Sparkles className="w-12 h-12 mx-auto text-gray-300 mb-3" />
                  <p className="text-gray-500 dark:text-gray-400">No AI analysis available</p>
                  <Button className="mt-4" onClick={() => navigate(`/add/${id}`)}>
                    Generate AI Suggestions
                  </Button>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}