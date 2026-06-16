"use client";

   import { useState, useMemo } from 'react';
   import { Link } from 'react-router-dom';
   import { 
     Package, 
     Search, 
     Filter, 
     Plus, 
     Eye, 
     Edit, 
     Trash2,
     MoreVertical,
     Grid,
     List,
     SortAsc,
     SortDesc
   } from 'lucide-react';
   import { Button } from '@/components/ui/button';
   import { Input } from '@/components/ui/input';
   import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
   import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
   import { Badge } from '@/components/ui/badge';
   import { Separator } from '@/components/ui/separator';
   import { ScrollArea } from '@/components/ui/scroll-area';
   import { cn } from '@/lib/utils';
   import { useInventory } from '@/hooks/useInventory';
   import { CATEGORIES, CONDITION_LABELS, STATUS_LABELS, ItemStatus } from '@/types/inventory';
   import { format } from 'date-fns';

   const conditionColors: Record<string, string> = {
     'new': 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
     'like-new': 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
     'good': 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
     'fair': 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
     'poor': 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
   };

   const statusColors: Record<ItemStatus, string> = {
     draft: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
     listed: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
     sold: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
     archived: 'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-500',
   };

   export function Inventory() {
     const { items, loading } = useInventory();
     const [searchQuery, setSearchQuery] = useState('');
     const [statusFilter, setStatusFilter] = useState<ItemStatus | 'all'>('all');
     const [categoryFilter, setCategoryFilter] = useState<string>('all');
     const [sortBy, setSortBy] = useState<'date' | 'price' | 'name'>('date');
     const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
     const [viewMode, setViewMode] = useState<'grid' | 'list'>('list');

     const filteredItems = useMemo(() => {
       return items
         .filter(item => {
           if (searchQuery && !item.name.toLowerCase().includes(searchQuery.toLowerCase()) && 
               !item.description.toLowerCase().includes(searchQuery.toLowerCase())) {
             return false;
           }
           if (statusFilter !== 'all' && item.status !== statusFilter) return false;
           if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
           return true;
         })
         .sort((a, b) => {
           let comparison = 0;
           switch (sortBy) {
             case 'price': comparison = (b.suggestedPrice || 0) - (a.suggestedPrice || 0); break;
             case 'name': comparison = a.name.localeCompare(b.name); break;
             default: comparison = new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
           }
           return sortOrder === 'asc' ? -comparison : comparison;
         });
     }, [items, searchQuery, statusFilter, categoryFilter, sortBy, sortOrder]);

     if (loading) {
       return (
         <div className="flex items-center justify-center h-64">
           <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
         </div>
       );
     }

     return (
       <div className="space-y-6">
         <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
           <div>
             <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Inventory</h1>
             <p className="text-gray-500 dark:text-gray-400 mt-1">{items.length} items in your collection</p>
           </div>
           <Button asChild className="bg-gradient-to-r from-blue-600 to-orange-500">
             <Link to="/add">
               <Plus className="w-4 h-4 mr-2" />
               Add Item
             </Link>
           </Button>
         </div>

         <Card className="border-gray-200 dark:border-gray-700">
           <CardContent className="p-4">
             <div className="flex flex-col sm:flex-row gap-4">
               <div className="relative flex-1">
                 <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                 <Input
                   placeholder="Search items..."
                   value={searchQuery}
                   onChange={(e) => setSearchQuery(e.target.value)}
                   className="pl-10"
                 />
               </div>
               <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as ItemStatus | 'all')}>
                 <SelectTrigger className="w-full sm:w-40">
                   <SelectValue placeholder="All Status" />
                 </SelectTrigger>
                 <SelectContent>
                   <SelectItem value="all">All Status</SelectItem>
                   <SelectItem value="draft">Draft</SelectItem>
                   <SelectItem value="listed">Listed</SelectItem>
                   <SelectItem value="sold">Sold</SelectItem>
                   <SelectItem value="archived">Archived</SelectItem>
                 </SelectContent>
               </Select>
               <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                 <SelectTrigger className="w-full sm:w-48">
                   <SelectValue placeholder="All Categories" />
                 </SelectTrigger>
                 <SelectContent>
                   <SelectItem value="all">All Categories</SelectItem>
                   {CATEGORIES.map(cat => (
                     <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                   ))}
                 </SelectContent>
               </Select>
               <div className="flex items-center gap-2">
                 <Select value={sortBy} onValueChange={(v) => setSortBy(v as 'date' | 'price' | 'name')}>
                   <SelectTrigger className="w-32">
                     <SelectValue />
                   </SelectTrigger>
                   <SelectContent>
                     <SelectItem value="date">Date</SelectItem>
                     <SelectItem value="price">Price</SelectItem>
                     <SelectItem value="name">Name</SelectItem>
                   </SelectContent>
                 </Select>
                 <Button
                   variant="outline"
                   size="icon"
                   onClick={() => setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc')}
                 >
                   {sortOrder === 'asc' ? <SortAsc className="w-4 h-4" /> : <SortDesc className="w-4 h-4" />}
                 </Button>
                 <div className="hidden sm:flex items-center border border-gray-200 dark:border-gray-700 rounded-lg">
                   <Button
                     variant={viewMode === 'list' ? 'default' : 'ghost'}
                     size="icon"
                     onClick={() => setViewMode('list')}
                     className="rounded-r-none"
                   >
                     <List className="w-4 h-4" />
                   </Button>
                   <Button
                     variant={viewMode === 'grid' ? 'default' : 'ghost'}
                     size="icon"
                     onClick={() => setViewMode('grid')}
                     className="rounded-l-none"
                   >
                     <Grid className="w-4 h-4" />
                   </Button>
                 </div>
               </div>
             </div>
           </CardContent>
         </Card>

         {filteredItems.length === 0 ? (
           <div className="text-center py-16">
             <Package className="w-16 h-16 mx-auto text-gray-300 dark:text-gray-600 mb-4" />
             <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No items found</h3>
             <p className="text-gray-500 dark:text-gray-400 mb-6">Try adjusting your filters or add a new item</p>
             <Button asChild className="bg-gradient-to-r from-blue-600 to-orange-500">
               <Link to="/add">
                 <Plus className="w-4 h-4 mr-2" />
                 Add Your First Item
               </Link>
             </Button>
           </div>
         ) : viewMode === 'grid' ? (
           <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
             {filteredItems.map(item => (
               <Link key={item.id} to={`/item/${item.id}`} className="group">
                 <div className="border border-gray-200 dark:border-gray-700 rounded-xl p-3 hover:shadow-lg transition-all">
                   {item.photos[0] ? (
                     <img src={item.photos[0]} alt={item.name} className="w-full aspect-square rounded-lg object-cover mb-3" />
                   ) : (
                     <div className="w-full aspect-square rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center mb-3">
                       <Package className="w-8 h-8 text-gray-400" />
                     </div>
                   )}
                   <h3 className="font-medium text-sm truncate group-hover:text-blue-600 transition-colors">{item.name}</h3>
                   <p className="text-xs text-gray-500 dark:text-gray-400 capitalize">{CATEGORIES.find(c => c.id === item.category)?.name || item.category}</p>
                   <p className="text-sm font-bold text-gray-900 dark:text-white mt-1">${item.suggestedPrice?.toLocaleString() || 0}</p>
                 </div>
               </Link>
             ))}
           </div>
         ) : (
           <Card className="border-gray-200 dark:border-gray-700 overflow-hidden">
             <CardHeader className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
               <CardTitle className="text-lg flex items-center justify-between">
                 Inventory ({filteredItems.length} items)
               </CardTitle>
             </CardHeader>
             <CardContent className="p-0">
               <ScrollArea className="h-[60vh]">
                 <table className="w-full">
                   <thead>
                     <tr className="border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
                       <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Item</th>
                       <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500000 dark:text-gray-400 uppercase tracking-wider hidden md:table-cell">Category</th>
                       <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider hidden lg:table-cell">Condition</th>
                       <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
                       <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider text-right">Est. Value</th>
                       <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider text-right">Actions</th>
                     </tr>
                   </thead>
                   <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                     {filteredItems.map((item) => (
                       <tr key={item.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                         <td className="px-6 py-4">
                           <Link to={`/item/${item.id}`} className="flex items-center gap-3 group">
                             {item.photos[0] ? (
                               <img src={item.photos[0]} alt={item.name} className="w-12 h-12 rounded-lg object-cover" />
                             ) : (
                               <div className="w-12 h-12 rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                                 <Package className="w-5 h-5 text-gray-400" />
                               </div>
                             )}
                             <div className="min-w-0">
                               <p className="font-medium text-gray-900 dark:text-white truncate group-hover:text-blue-600 transition-colors">{item.name}</p>
                               <p className="text-sm text-gray-500 dark:text-gray-400 truncate">{item.description || 'No description'}</p>
                               <p className="text-xs text-gray-400 dark:text-gray-500">{format(new Date(item.createdAt), 'MMM d, yyyy')}</p>
                             </div>
                           </Link>
                         </td>
                         <td className="px-6 py-4 hidden md:table-cell">
                           <span className="text-sm text-gray-600 dark:text-gray-300 capitalize">{CATEGORIES.find(c => c.id === item.category)?.name || item.category}</span>
                           {item.subcategory && <span className="text-xs text-gray-400 ml-1">/ {item.subcategory}</span>}
                         </td>
                         <td className="px-6 py-4 hidden lg:table-cell">
                           <Badge variant="outline" className={conditionColors[item.condition]}>{CONDITION_LABELS[item.condition]}</Badge>
                         </td>
                         <td className="px-6 py-4">
                           <Badge variant="outline" className={statusColors[item.status]}>{STATUS_LABELS[item.status]}</Badge>
                         </td>
                         <td className="px-6 py-4 text-right font-medium text-gray-900 dark:text-white">${item.suggestedPrice.toLocaleString() || 0}</td>
                         <td className="px-6 py-4 text-right">
                           <div className="flex items-center justify-end gap-2">
                             <Button variant="ghost" size="icon" asChild>
                               <Link to={`/item/${item.id}`}><Eye className="w-4 h-4" /></Link>
                             </Button>
                             <Button variant="ghost" size="icon" onClick={() => { /* edit */ }}>
                               <MoreVertical className="w-4 h-4" />
                             </Button>
                           </div>
                         </td>
                       </tr>
                     ))}
                   </tbody>
                 </table>
               </ScrollArea>
             </CardContent>
           </Card>
         )}
       </div>
     );
   }