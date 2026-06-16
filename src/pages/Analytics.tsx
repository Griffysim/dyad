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

    const monthlyData = items.reduce((acc, item) => {
      const month = item.createdAt.slice(0, 7); // YYYY-MM
      acc[month] = (acc[month] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return { total, byStatus, byCategory, totalValue, soldValue, avgPrice, byCondition, monthlyData };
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
            <div className="h-64 flex items-center justify-center">
              <StatusChart data={stats.byStatus} />
            </div>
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
            <div className="h-64 flex items-center justify-center">
              <CategoryChart data={stats.byCategory} />
            </div>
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
            <div className="h-64 flex items-center justify-center">
              <ConditionChart data={stats.byCondition} />
            </div