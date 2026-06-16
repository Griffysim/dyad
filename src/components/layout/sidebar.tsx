"use client";

   import { useState } from 'react';
   import { Link, useLocation } from 'react-router-dom';
   import { 
     LayoutDashboard, 
     Plus, 
     Settings, 
     Sparkles, 
     Package, 
     DollarSign, 
     TrendingUp,
     ChevronLeft,
     ChevronRight,
     Home,
     Box,
     Bot,
     BarChart2
   } from 'lucide-react';
   import { cn } from '@/lib/utils';
   import { Button } from '@/components/ui/button';
   import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

   interface SidebarProps {
     isCollapsed: boolean;
     onToggle: () => void;
   }

   const NAV_ITEMS = [
     { path: '/', label: 'Dashboard', icon: LayoutDashboard, badge: null },
     { path: '/inventory', label: 'Inventory', icon: Package, badge: 'items' },
     { path: '/add', label: 'Add Item', icon: Plus, badge: null },
     { path: '/ai-assistant', label: 'AI Assistant', icon: Bot, badge: null },
     { path: '/analytics', label: 'Analytics', icon: BarChart2, badge: null },
     { path: '/settings', label: 'Settings', icon: Settings, badge: null },
   ];

   export function Sidebar({ isCollapsed, onToggle }: SidebarProps) {
     const location = useLocation();
     const [tooltipsOpen, setTooltipsOpen] = useState<Record<string, boolean>>({});

     return (
       <TooltipProvider>
         <aside className={cn(
           'fixed left-0 top-0 z-40 h-screen bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700 transition-all duration-300 ease-in-out flex flex-col',
           isCollapsed ? 'w-16' : 'w-64'
         )}>
           <div className="flex items-center justify-between h-16 px-4 border-b border-gray-200 dark:border-gray-700">
             <Link to="/" className="flex items-center gap-3" aria-label="Go to dashboard">
               <div className="w-9 h-9 bg-gradient-to-br from-blue-600 to-orange-500 rounded-xl flex items-center justify-center">
                 <Package className="w-5 h-5 text-white" />
               </div>
               {!isCollapsed && (
                 <span className="font-bold text-lg text-gray-900 dark:text-white">ResellPro</span>
               )}
             </Link>
             <Button
               variant="ghost"
               size="icon"
               onClick={onToggle}
               className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
               aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
             >
               {isCollapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
             </Button>
           </div>

           <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Main navigation">
             {NAV_ITEMS.map((item) => {
               const isActive = location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path));
               const badgeCount = item.badge === 'items' ? 0 : null;
               
               return (
                 <Tooltip key={item.path} open={isCollapsed && tooltipsOpen[item.path]} onOpenChange={(open) => setTooltipsOpen(prev => ({ ...prev, [item.path]: open }))}>
                   <TooltipTrigger asChild>
                     <Link
                       to={item.path}
                       className={cn(
                         'flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200',
                         'group relative overflow-hidden',
                         isActive 
                           ? 'bg-gradient-to-r from-blue-500/10 to-orange-500/10 text-blue-600 dark:text-blue-400' 
                           : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800',
                         isCollapsed && 'justify-center'
                       )}
                       onMouseEnter={() => setTooltipsOpen(prev => ({ ...prev, [item.path]: true }))}
                       onMouseLeave={() => setTooltipsOpen(prev => ({ ...prev, [item.path]: false }))}
                       aria-current={isActive ? 'page' : undefined}
                     >
                       <item.icon className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
                       {!isCollapsed && (
                         <>
                           <span className="font-medium">{item.label}</span>
                           {badgeCount !== null && badgeCount > 0 && (
                             <span className="ml-auto px-2 py-0.5 text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-full">
                               {badgeCount}
                             </span>
                           )}
                         </>
                       )}
                     </Link>
                   </TooltipTrigger>
                   <TooltipContent side="right" align="center" className="bg-gray-900 text-white text-sm px-3 py-1.5 rounded-lg shadow-lg">
                     {item.label}
                   </TooltipContent>
                 </Tooltip>
               );
             })}
           </nav>

           <div className="p-3 border-t border-gray-200 dark:border-gray-700">
             {!isCollapsed && (
               <div className="rounded-xl bg-gradient-to-r from-blue-500/10 to-orange-500/10 p-4">
                 <p className="text-xs text-gray-600 dark:text-gray-400 text-center">
                   <span className="font-medium text-blue-600 dark:text-blue-400">Pro Tip:</span>{' '}
                   Use the AI Assistant to research items before listing!
                 </p>
               </div>
             )}
           </div>
         </aside>
       </TooltipProvider>
     );
   }