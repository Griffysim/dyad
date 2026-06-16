"use client";

import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './sidebar';
import { Header } from './header';
import { cn } from '@/lib/utils';

export function MainLayout() {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const toggleSidebar = () => setIsSidebarCollapsed(prev => !prev);
  const openMobileMenu = () => setIsMobileMenuOpen(true);
  const closeMobileMenu = () => setIsMobileMenuOpen(false);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      {/* Mobile Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 z-35 bg-black/50 lg:hidden" 
          onClick={closeMobileMenu}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <Sidebar 
        isCollapsed={isSidebarCollapsed} 
        onToggle={toggleSidebar} 
        className={cn('lg:translate-x-0', isMobileMenuOpen && 'translate-x-0')}
      />

      {/* Main Content */}
      <main className={cn(
        'transition-all duration-300 min-h-screen',
        isSidebarCollapsed ? 'lg:ml-16' : 'lg:ml-64'
      )}>
        <Header 
          isSidebarCollapsed={isSidebarCollapsed} 
          onMenuClick={openMobileMenu}
          onAddItem={() => window.location.href = '/add'}
        />
        
        <div className={cn(
          'pt-16 pb-8 px-4 sm:px-6 lg:px-8',
          isSidebarCollapsed ? 'lg:pl-16' : 'lg:pl-64'
        )}>
          <Outlet />
        </div>
      </main>
    </div>
  );
}