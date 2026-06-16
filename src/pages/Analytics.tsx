"use client";

import { useMemo } from 'react';
import { 
  DollarSign, 
  TrendingUp, 
  Package, 
  Clock, 
  PieChart,
  BarChart2,
  Target
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useInventory } from '@/hooks/useInventory';
import { cn } from '@/lib/utils';
import { InventoryItem } from '@/types/inventory';

const CHART_COLORS = ['#3b82f6', '#f97316', '#22c55e', '#eab308', '#a855f7', '#ec4899', '#06b6d4', '#84cc16'];

function StatusChart({ data }: { data: Record<string, number> }) {
  const entries = Object.entries(data);
  const total = entries.reduce((sum, [, v]) => sum + v, 0);
  
  return (
    <div className="space-y-2">
      {entries.map(([status, count]) => (
        <div key={status} className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: getStatusColor(status) }} />
          <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
            <div 
              className="h-full rounded-full" 
              style={{ backgroundColor: getStatusColor(status), width: `${(count / total) * 100}%` }}
            />
          </div>
          <span className="text-sm font-medium w-8 text-right">{count}</span>
        </div>
      ))}
    </div>
  );
}

function CategoryChart({ data }: { data: Record<string, number> }) {
  const entries = Object.entries(data);
  const total = entries.reduce((sum, [, v]) => sum + v, 0);
  
  return (
    <div className="space-y-2">
      {entries.slice(0, 5).map(([cat, count]) => (
        <div key={cat} className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: getCategoryColor(cat) }} />
          <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
            <div 
              className="h-full rounded-full" 
              style={{ backgroundColor: getCategoryColor(cat), width: `${(count / total) * 100}%` }}
            />
          </div>
          <span className="text-sm font-medium w-8 text-right">{count}</span>
        </div>
      ))}
    </div>
  );
}

function ConditionChart({ data }: { data: Record<string, number> }) {
  return (
    <div className="grid grid-cols-5 gap-2 h-full">
      {Object.entries(data).map(([condition, count]) => (
        <div key={condition} className="flex flex-col items-center justify-end h-full">
          <div 
            className="w-full rounded-t-lg transition-all hover:opacity-80" 
            style={{ backgroundColor: getConditionColor(condition), height: `${(count / 20) * 100}%` }}
          />
          <span className="text-xs mt-2 capitalize text-gray-600 dark:text-gray-400">
            {condition === 'like-new' ? 'LN' : condition.charAt(0).toUpperCase()}
          </span>
        </div>
      ))}
    </div>
  );
}

function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    draft: '#6b7280',
    listed: '#3b82f6',
    sold: '#22c55e',
    archived: '#9ca3af',
  };
  return colors[status] || '#6b7280';
}

function getCategoryColor(cat: string): string {
  const idx = Object.keys(CHART_COLORS).findIndex(c => c === cat);
  return CHART_COLORS[idx % CHART_COLORS.length];
}

function getConditionColor(condition: string): string {
  const colors: Record<string, string> = {
    'new': '#22c55e',
    'like-new': '#3b82f6',
    'good': '#eab308',
    'fair': '#f97316',
    'poor': '#ef4444',
  };
  return colors[condition] || '#6b7280';
}

function MetricCard({ title, value, icon: Icon, color }: { title: string; value: string | number; icon: React.ComponentType<{ className?: string }>; color: string }) {
  const colors = {
    blue: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
    green: 'bg-green-500/10 text-green-600 dark:text-green-400',
    orange: 'bg-orange-500/10 text-orange-600 dark:text-orange-400',
    purple: 'bg-purple-500/10 text-purple-600 dark:text-purple-400',
    gray: 'bg-gray-500/10 text-gray-600 dark:text-gray-400',
  };
  
  return (
    <Card className="border-gray-200 dark:border-gray-700">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400">{title}</p>
            <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">{value}</p>
          </div>
          <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center', colors[color as keyof typeof colors] || colors.gray)}>
            <Icon className="w-6 h-6" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function Analytics() {
  const { items } = useInventory();

  const stats = useMemo(() => {
    const total = items.length;
    const byStatus = items.reduce((acc, item) => {
      acc[item.status] = (acc[item.status] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    const byCategory = items.reduce((acc, item) => {
      acc[item.category] = (acc[item.category] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    const totalValue = items.reduce((sum, item) => sum + (item.suggestedPrice || 0), 0);
    const soldValue = items.filter(i => i.status === 'sold').reduce((sum, item) => sum + (item.soldPrice || 0), 0);
    const avgPrice = items.length > 0 ? totalValue / items.length : 0;
    
    const byCondition = items.reduce((acc, item) => {
      acc[item.condition] = (acc[item.condition] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return { total, byStatus, byCategory, totalValue, soldValue, avgPrice, byCondition };
  }, [items]);

  if (items.length === 0) {
    return (
      <div className="text-center py-16">
        <Package className="w-16 h-16 mx-auto text-gray-300 dark:text-gray-600 mb-4" />
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">No Data Yet</h2>
        <p className="text-gray-500 dark:text-gray-400 mb-6">Add items to your inventory to see analytics</p>
        <a href="/add" className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-orange-500 text-white px-6 py-3 rounded-xl font-medium hover:from-blue-700 hover:to-orange-600 transition-all">
          <Package className="w-5 h-5" />
          Add Your First Item
        </a>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Analytics</h1>
        <p className="text-gray-500 dark:text-gray-400">Insights into your reselling business</p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard title="Total Items" value={stats.total} icon={Package} color="blue" />
        <MetricCard title="Total Est. Value" value={`$${stats.totalValue.toLocaleString()}`} icon={DollarSign} color="orange" />
        <MetricCard title="Revenue" value={`$${stats.soldValue.toLocaleString()}`} icon={TrendingUp} color="green" />
        <MetricCard title="Avg Item Value" value={`$${Math.round(stats.avgPrice).toLocaleString()}`} icon={Target} color="purple" />
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><PieChart className="w-5 h-5" /> Items by Status</CardTitle>
          </CardHeader>
          <CardContent>
            <StatusChart data={stats.byStatus} />
            <div className="flex flex-wrap gap-4 mt-4 justify-center">
              {Object.entries(stats.byStatus).map(([status, count]) => (
                <div key={status} className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full" style={{ backgroundColor: getStatusColor(status) }} />
                  <span className="text-sm capitalize">{status}</span>
                  <span className="font-medium">{count}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><BarChart2 className="w-5 h-5" /> Items by Category</CardTitle>
          </CardHeader>
          <CardContent>
            <CategoryChart data={stats.byCategory} />
            <div className="flex flex-wrap gap-4 mt-4 justify-center">
              {Object.entries(stats.byCategory).map(([cat, count]) => (
                <div key={cat} className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full" style={{ backgroundColor: getCategoryColor(cat) }} />
                  <span className="text-sm capitalize">{cat}</span>
                  <span className="font-medium">{count}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Clock className="w-5 h-5" /> Items by Condition</CardTitle>
          </CardHeader>
          <CardContent>
            <ConditionChart data={stats.byCondition} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Target className="w-5 h-5" /> Quick Stats</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <p className="text-xs text-gray-500 dark:text-gray-400">Total Value</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">${stats.totalValue.toLocaleString()}</p>
              </div>
              <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <p className="text-xs text-gray-500 dark:text-gray-400">Avg Price</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">${Math.round(stats.avgPrice).toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}