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
            </div>
            <div className="flex flex-wrap gap-4 mt-4 justify-center">
              {Object.entries(stats.byCondition).map(([cond, count]) => (
                <div key={cond} className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full" style={{ backgroundColor: getConditionColor(cond) }} />
                  <span className="text-sm capitalize">{cond.replace('-', ' ')}</span>
                  <span className="font-medium">{count}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><BarChart2 className="w-5 h-5" /> Items Added Over Time</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <MonthlyChart data={stats.monthlyData} />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Top Items */}
      <Card>
        <CardHeader>
          <CardTitle>Top Value Items</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {items
              .sort((a, b) => (b.suggestedPrice || 0) - (a.suggestedPrice || 0))
              .slice(0, 5)
              .map((item, index) => (
                <div key={item.id} className="flex items-center gap-4 p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
                  <span className="w-8 h-8 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-full flex items-center justify-center font-bold text-sm">
                    {index + 1}
                  </span>
                  {item.photos[0] ? (
                    <img src={item.photos[0]} alt={item.name} className="w-12 h-12 rounded-lg object-cover" />
                  ) : (
                    <div className="w-12 h-12 rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                      <Package className="w-5 h-5 text-gray-400" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{item.name}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400 capitalize">{item.category}</p>
                  </div>
                  <span className="font-bold text-lg text-gray-900 dark:text-white">${item.suggestedPrice.toLocaleString()}</span>
                </div>
              ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function MetricCard({ title, value, icon: Icon, color }: { title: string; value: string | number; icon: React.ComponentType<{ className?: string }>; color: string }) {
  const colors = {
    blue: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
    green: 'bg-green-500/10 text-green-600 dark:text-green-400',
    orange: 'bg-orange-500/10 text-orange-600 dark:text-orange-400',
    purple: 'bg-purple-500/10 text-purple-600 dark:text-purple-400',
  };
  
  return (
    <Card className="border-gray-200 dark:border-gray-700">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400">{title}</p>
            <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">{value}</p>
          </div>
          <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center', colors[color as keyof typeof colors] || colors.blue)}>
            <Icon className="w-6 h-6" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function getStatusColor(status: string) {
  const colors: Record<string, string> = {
    draft: '#9ca3af',
    listed: '#3b82f6',
    sold: '#22c55e',
    archived: '#6b7280',
  };
  return colors[status] || '#9ca3af';
}

function getCategoryColor(cat: string) {
  const idx = Object.keys(stats.byCategory).indexOf(cat);
  return CHART_COLORS[idx % CHART_COLORS.length];
}

function getConditionColor(cond: string) {
  const colors: Record<string, string> = {
    'new': '#22c55e',
    'like-new': '#3b82f6',
    'good': '#eab308',
    'fair': '#f97316',
    'poor': '#ef4444',
  };
  return colors[cond] || '#9ca3af';
}

// Simple SVG Charts
function StatusChart({ data }: { data: Record<string, number> }) {
  const total = Object.values(data).reduce((a, b) => a + b, 0);
  let currentAngle = -90;
  
  return (
    <svg width="200" height="200" viewBox="0 0 200 200">
      {Object.entries(data).map(([status, value], i) => {
        const angle = (value / total) * 360;
        const startAngle = currentAngle;
        const endAngle = currentAngle + angle;
        currentAngle = endAngle;
        
        const x1 = 100 + 80 * Math.cos(startAngle * Math.PI / 180);
        const y1 = 100 + 80 * Math.sin(startAngle * Math.PI / 180);
        const x2 = 100 + 80 * Math.cos(endAngle * Math.PI / 180);
        const y2 = 100 + 80 * Math.sin(endAngle * Math.PI / 180);
        const largeArc = angle > 180 ? 1 : 0;
        
        return (
          <path
            key={status}
            d={`M 100 100 L ${x1} ${y1} A 80 80 0 ${largeArc} 1 ${x2} ${y2} Z`}
            fill={getStatusColor(status)}
            stroke="white"
            strokeWidth="2"
          />
        );
      })}
      <circle cx="100" cy="100" r="50" fill="white" className="dark:fill-gray-900" />
      <text x="100" y="100" textAnchor="middle" dominantBaseline="middle" className="text-2xl font-bold text-gray-900 dark:text-white">
        {total}
      </text>
    </svg>
  );
}

function CategoryChart({ data }: { data: Record<string, number> }) {
  const max = Math.max(...Object.values(data));
  const entries = Object.entries(data).sort((a, b) => b[1] - a[1]);
  
  return (
    <svg width="100%" height="200" viewBox="0 0 400 200" className="w-full">
      {entries.map(([cat, value], i) => {
        const height = (value / max) * 140;
        const x = 40 + i * 45;
        const y = 180 - height;
        return (
          <g key={cat}>
            <rect 
              x={x} y={y} width={35} height={height} 
              fill={getCategoryColor(cat)} 
              rx="4"
              className="transition-all hover:opacity-80"
            />
            <text x={x + 17.5} y={195} textAnchor="middle" className="text-xs text-gray-500" transform={`rotate(-45 ${x + 17.5} 195)`}>
              {cat.charAt(0).toUpperCase() + cat.slice(1)}
            </text>
            <text x={x + 17.5} y={y - 5} textAnchor="middle" className="text-xs font-medium text-gray-900 dark:text-white">
              {value}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function ConditionChart({ data }: { data: Record<string, number> }) {
  const total = Object.values(data).reduce((a, b) => a + b, 0);
  let currentAngle = -90;
  
  return (
    <svg width="200" height="200" viewBox="0 0 200 200">
      {Object.entries(data).map(([cond, value], i) => {
        const angle = (value / total) * 360;
        const startAngle = currentAngle;
        const endAngle = currentAngle + angle;
        currentAngle = endAngle;
        
        const x1 = 100 + 80 * Math.cos(startAngle * Math.PI / 180);
        const y1
The user is asking me to continue where I left off. Let me complete the Analytics page and then create the remaining pages.
<dyad-write path="src/pages/Analytics.tsx" description="Completing analytics page with charts">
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
            </div>
            <div className="flex flex-wrap gap-4 mt-4 justify-center">
              {Object.entries(stats.byCondition).map(([cond, count]) => (
                <div key={cond} className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full" style={{ backgroundColor: getConditionColor(cond) }} />
                  <span className="text-sm capitalize">{cond.replace('-', ' ')}</span>
                  <span className="font-medium">{count}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><BarChart2 className="w-5 h-5" /> Items Added Over Time</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <MonthlyChart data={stats.monthlyData} />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Top Items */}
      <Card>
        <CardHeader>
          <CardTitle>Top Value Items</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {items
              .sort((a, b) => (b.suggestedPrice || 0) - (a.suggestedPrice || 0))
              .slice(0, 5)
              .map((item, index) => (
                <div key={item.id} className="flex items-center gap-4 p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
                  <span className="w-8 h-8 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-full flex items-center justify-center font-bold text-sm">
                    {index + 1}
                  </span>
                  {item.photos[0] ? (
                    <img src={item.photos[0]} alt={item.name} className="w-12 h-12 rounded-lg object-cover" />
                  ) : (
                    <div className="w-12 h-12 rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                      <Package className="w-5 h-5 text-gray-400" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{item.name}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400 capitalize">{item.category}</p>
                  </div>
                  <span className="font-bold text-lg text-gray-900 dark:text-white">${item.suggestedPrice?.toLocaleString() || 0}</span>
                </div>
              ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function MetricCard({ title, value, icon: Icon, color }: { title: string; value: string | number; icon: React.ComponentType<{ className?: string }>; color: string }) {
  const colors = {
    blue: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
    green: 'bg-green-500/10 text-green-600 dark:text-green-400',
    orange: 'bg-orange-500/10 text-orange-600 dark:text-orange-400',
    purple: 'bg-purple-500/10 text-purple-600 dark:text-purple-400',
  };
  
  return (
    <Card className="border-gray-200 dark:border-gray-700">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400">{title}</p>
            <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">{value}</p>
          </div>
          <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center', colors[color as keyof typeof colors] || colors.blue)}>
            <Icon className="w-6 h-6" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function getStatusColor(status: string) {
  const colors: Record<string, string> = {
    draft: '#9ca3af',
    listed: '#3b82f6',
    sold: '#22c55e',
    archived: '#6b7280',
  };
  return colors[status] || '#9ca3af';
}

function getCategoryColor(cat: string) {
  const idx = Object.keys(stats.byCategory).indexOf(cat);
  return CHART_COLORS[idx % CHART_COLORS.length];
}

function getConditionColor(cond: string) {
  const colors: Record<string, string> = {
    'new': '#22c55e',
    'like-new': '#3b82f6',
    'good': '#eab308',
    'fair': '#f97316',
    'poor': '#ef4444',
  };
  return colors[cond] || '#9ca3af';
}

// Simple SVG Charts
function StatusChart({ data }: { data: Record<string, number> }) {
  const total = Object.values(data).reduce((a, b) => a + b, 0);
  let currentAngle = -90;
  
  return (
    <svg width="200" height="200" viewBox="0 0 200 200">
      {Object.entries(data).map(([status, value], i) => {
        const angle = (value / total) * 360;
        const startAngle = currentAngle;
        const endAngle = currentAngle + angle;
        currentAngle = endAngle;
        
        const x1 = 100 + 80 * Math.cos(startAngle * Math.PI / 180);
        const y1 = 100 + 80 * Math.sin(startAngle * Math.PI / 180);
        const x2 = 100 + 80 * Math.cos(endAngle * Math.PI / 180);
        const y2 = 100 + 80 * Math.sin(endAngle * Math.PI / 180);
        const largeArc = angle > 180 ? 1 : 0;
        
        return (
          <path
            key={status}
            d={`M 100 100 L ${x1} ${y1} A 80 80 0 ${largeArc} 1 ${x2} ${y2} Z`}
            fill={getStatusColor(status)}
            stroke="white"
            strokeWidth="2"
          />
        );
      })}
      <circle cx="100" cy="100" r="50" fill="white" className="dark:fill-gray-900" />
      <text x="100" y="100" textAnchor="middle" dominantBaseline="middle" className="text-2xl font-bold text-gray-900 dark:text-white">
        {total}
      </text>
    </svg>
  );
}

function CategoryChart({ data }: { data: Record<string, number> }) {
  const max = Math.max(...Object.values(data));
  const entries = Object.entries(data).sort((a, b) => b[1] - a[1]);
  
  return (
    <svg width="100%" height="200" viewBox="0 0 400 200" className="w-full">
      {entries.map(([cat, value], i) => {
        const height = (value / max) * 140;
        const x = 40 + i * 45;
        const y = 180 - height;
        return (
          <g key={cat}>
            <rect 
              x={x} y={y} width={35} height={height} 
              fill={getCategoryColor(cat)} 
              rx="4"
              className="transition-all hover:opacity-80"
            />
            <text x={x + 17.5} y={195} textAnchor="middle" className="text-xs text-gray-500" transform={`rotate(-45 ${x + 17.5} 195)`}>
              {cat.charAt(0).toUpperCase() + cat.slice(1)}
            </text>
            <text x={x + 17.5} y={y - 5} textAnchor="middle" className="text-xs font-medium text-gray-900 dark:text-white">
              {value}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function ConditionChart({ data }: { data: Record<string, number> }) {
  const total = Object.values(data).reduce((a, b) => a + b, 0);
  let currentAngle = -90;
  
  return (
    <svg width="200" height="200" viewBox="0 0 200 200">
      {Object.entries(data).map(([cond, value], i) => {
        const angle = (value / total) * 360;
        const startAngle = currentAngle;
        const endAngle = currentAngle + angle;
        currentAngle = endAngle;
        
        const x1 = 100 + 80 * Math.cos(startAngle * Math.PI / 180);
        const y1 = 100 + 80 * Math.sin(startAngle * Math.PI / 180);
        const x2 = 100 + 80 * Math.cos(endAngle * Math.PI / 180);
        const y2 = 100 + 80 * Math.sin(endAngle * Math.PI / 180);
        const largeArc = angle > 180 ? 1 : 0;
        
        return (
          <path
            key={cond}
            d={`M 100 100 L ${x1} ${y1} A 80 80 0 ${largeArc} 1 ${x2} ${y2} Z`}
            fill={getConditionColor(cond)}
            stroke="white"
            strokeWidth="2"
          />
        );
      })}
      <circle cx="100" cy="100" r="50" fill="white" className="dark:fill-gray-900" />
      <text x="100" y="100" textAnchor="middle" dominantBaseline="middle" className="text-2xl font-bold text-gray-900 dark:text-white">
        {total}
      </text>
    </svg>
  );
}

function MonthlyChart({ data }: { data: Record<string, number> }) {
  const months = Object.keys(data).sort();
  const max = Math.max(...Object.values(data), 1);
  
  return (
    <svg width="100%" height="200" viewBox="0 0 400 200" className="w-full">
      {months.map((month, i) => {
        const value = data[month];
        const height = (value / max) * 140;
        const x = 40 + i * 45;
        const y = 180 - height;
        return (
          <g key={month}>
            <rect 
              x={x} y={y} width={35} height={height} 
              fill="#3b82f6" 
              rx="4"
              className="transition-all hover:fill-blue-400"
            />
            <text x={x + 17.5} y={195} textAnchor="middle" className="text-xs text-gray-500" transform={`rotate(-45 ${x + 17.5} 195)`}>
              {month}
            </text>
            <text x={x + 17.5} y={y - 5} textAnchor="middle" className="text-xs font-medium text-gray-900 dark:text-white">
              {value}
            </text>
          </g>
        );
      })}
    </svg>
  );
}