"use client";

   import { useState, useEffect } from 'react';
   import { useInventory } from '@/hooks/useInventory';
   import { cn } from '@/lib/utils';
   import { Sparkles } from 'lucide-react';

   export function AIAssistant() {
     const { items, settings } = useInventory();
     const [showAI, setShowAI] = useState(false);
     const [aiSuggestions, setAiSuggestions] = useState<Record<string, string>>({});

     useEffect(() => {
       if (settings?.openRouterApiKey) {
         setShowAI(true);
       }
     }, [settings]);

     if (!showAI) {
       return (
         <div className="text-center py-16">
           <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">AI Assistant</h2>
           <p className="text-gray-600 dark:text-gray-400 mb-6">Connect to OpenRouter to enable AI features</p>
           <a 
             href="/settings" 
             className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-orange-500 text-white px-6 py-3 rounded-xl font-medium hover:from-blue-700 hover:to-orange-600 transition-all"
           >
             <Sparkles className="w-5 h-5" />
             Go to Settings
           </a>
         </div>
       );
     }

     return (
       <div className="max-w-4xl mx-auto space-y-6">
         <div>
           <h1 className="text-2xl font-bold text-gray-900 dark:text-white">AI Assistant</h1>
           <p className="text-gray-500 dark:text-gray-400">Smart suggestions for your inventory items</p>
         </div>

         <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
           {items.filter(item => item.status !== 'archived').map((item) => (
             <div 
               key={item.id} 
               className="border border-gray-200 dark:border-gray-700 rounded-xl p-4 hover:shadow-lg transition-all"
             >
               <h2 className="text-xl font-medium text-gray-900 dark:text-white">{item.name}</h2>
               <p className="text-gray-600 dark:text-gray-400 text-sm line-clamp-2">{item.description || 'No description'}</p>
               
               <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
                 <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">AI Suggestions:</p>
                 <p className="text-sm text-gray-700 dark:text-gray-300 line-clamp-3">
                   {aiSuggestions[item.id] || 'Generating...'}
                 </p>
               </div>
             </div>
           ))}
         </div>
       </div>
     );
   }