"use client";

import { Menu, Sun, Moon, Monitor, Bell, User, LogOut, ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { useTheme } from 'next-themes';

interface HeaderProps {
  isSidebarCollapsed: boolean;
  onMenuClick: () => void;
  onAddItem: () => void;
}

export function Header({ isSidebarCollapsed, onMenuClick, onAddItem }: HeaderProps) {
  const { theme, setTheme } = useTheme();
  const [notifications, setNotifications] = useState(3);

  return (
    <TooltipProvider>
      <header className={cn(
        'fixed top-0 right-0 z-30 h-16 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-700 flex items-center justify-between px-4 transition-all duration-300',
        isSidebarCollapsed ? 'left-16' : 'left-64'
      )}>
        <div className="flex items-center gap-4">
          <Tooltip open={false}>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" onClick={onMenuClick} className="lg:hidden text-gray-600 dark:text-gray-300" aria-label="Open menu">
                <Menu className="w-6 h-6" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom">Menu</TooltipContent>
          </Tooltip>

          <div className="hidden sm:block w-px h-6 bg-gray-200 dark:bg-gray-700" />
          
          <h1 className="text-lg font-semibold text-gray-900 dark:text-white hidden sm:block">
            ResellPro Inventory
          </h1>
        </div>

        <div className="flex items-center gap-2">
          {/* Theme Toggle */}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} className="text-gray-600 dark:text-gray-300" aria-label="Toggle theme">
                {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom">{theme === 'dark' ? 'Light mode' : 'Dark mode'}</TooltipContent>
          </Tooltip>

          {/* Notifications */}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" className="relative text-gray-600 dark:text-gray-300" aria-label="Notifications">
                <Bell className="w-5 h-5" />
                {notifications > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                    {notifications}
                  </span>
                )}
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom">Notifications</TooltipContent>
          </Tooltip>

          {/* User Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="relative h-10 w-10 rounded-full overflow-hidden" aria-label="User menu">
                <div className="w-full h-full bg-gradient-to-br from-blue-500 to-orange-500 flex items-center justify-center">
                  <User className="w-5 h-5 text-white" />
                </div>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <div className="px-2 py-1">
                <p className="text-sm font-medium">User</p>
                <p className="text-xs text-gray-500">reseller@example.com</p>
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => setTheme('light')}>
                <Sun className="w-4 h-4 mr-2" /> Light Mode
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setTheme('dark')}>
                <Moon className="w-4 h-4 mr-2" /> Dark Mode
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setTheme('system')}>
                <Monitor className="w-4 h-4 mr-2" /> System
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="text-red-600" onClick={() => { /* logout */ }}>
                <LogOut className="w-4 h-4 mr-2" /> Sign Out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Add Item Button - Mobile */}
          <Button onClick={onAddItem} className="hidden sm:flex items-center gap-2 bg-gradient-to-r from-blue-600 to-orange-500 hover:from-blue-700 hover:to-orange-600 text-white px-4 py-2" aria-label="Add new item">
            <span className="hidden sm:inline">Add Item</span>
            <span className="w-5 h-5 bg-white/20 rounded-full flex items-center justify-center">
              <span className="w-2 h-2 bg-white rounded-full" />
            </span>
          </Button>
        </div>
      </header>
    </TooltipProvider>
  );
}