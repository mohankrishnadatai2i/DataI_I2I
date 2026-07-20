import React from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../../utils/axios';
import { useAuth } from '../../hooks/useAuth';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell,
  Legend
} from 'recharts';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Alert } from '../../components/ui/Alert';
import { TrendingUp, BarChart3, PieChart as PieIcon } from 'lucide-react';
import { formatCurrency, formatNumber } from '../../utils/format';

interface StoreReportItem {
  id: number;
  store_name: string;
  district_name: string;
  region_name: string;
  total_orders: number;
  total_revenue: number;
  avg_order_value: number;
}

interface CategoryReportItem {
  category: string;
  items_sold: number;
  total_revenue: number;
}

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

export const Analytics: React.FC = () => {
  const { currentUser } = useAuth();

  // 1. Fetch Sales-by-Store
  const { data: storeData, isLoading: storeLoading, isError: storeError } = useQuery<StoreReportItem[]>({
    queryKey: ['analyticsStores', currentUser?.id],
    queryFn: async () => {
      const res = await api.get('/api/reports/sales-by-store', {
        params: { userId: currentUser?.id }
      });
      return res.data;
    },
    enabled: !!currentUser
  });

  // 2. Fetch Sales-by-Category
  const { data: categoryData, isLoading: catLoading, isError: catError } = useQuery<CategoryReportItem[]>({
    queryKey: ['analyticsCategories', currentUser?.id],
    queryFn: async () => {
      const res = await api.get('/api/reports/sales-by-category', {
        params: { userId: currentUser?.id }
      });
      return res.data;
    },
    enabled: !!currentUser
  });

  if (storeLoading || catLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-24">
        <div className="w-10 h-10 border-3 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-4 text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Generating Analytics Charts...</p>
      </div>
    );
  }

  if (storeError || catError) {
    return (
      <Alert variant="error" title="Analytics Load Error">
        Unable to load consolidated reports. Verify backend database connectivity.
      </Alert>
    );
  }

  // Aggregate revenue by Region
  const regionAggregates: Record<string, number> = {};
  storeData?.forEach(item => {
    const region = item.region_name || 'System-Wide';
    regionAggregates[region] = (regionAggregates[region] || 0) + item.total_revenue;
  });

  const regionChartData = Object.entries(regionAggregates).map(([name, value]) => ({
    name,
    value
  }));

  // Aggregate revenue by District
  const districtAggregates: Record<string, number> = {};
  storeData?.forEach(item => {
    const district = item.district_name || 'System-Wide';
    districtAggregates[district] = (districtAggregates[district] || 0) + item.total_revenue;
  });

  const districtChartData = Object.entries(districtAggregates).map(([name, value]) => ({
    name,
    value
  })).sort((a, b) => b.value - a.value);

  return (
    <div className="space-y-6 pb-10">
      
      {/* Title Header */}
      <Card>
        <CardHeader className="border-b-0 pb-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 dark:bg-blue-500/20 text-blue-500 flex items-center justify-center flex-shrink-0">
              <BarChart3 size={20} />
            </div>
            <div>
              <CardTitle>Comparative Operations Analytics</CardTitle>
              <p className="text-[10px] text-slate-450 dark:text-slate-500 font-bold uppercase tracking-wider mt-0.5">
                Consolidated operations comparative charts
              </p>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Row 1: Region & District Performance Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* District Performance Bar Chart */}
        <Card>
          <CardHeader className="pt-0">
            <CardTitle className="text-xs uppercase tracking-widest flex items-center gap-2">
              <TrendingUp size={14} className="text-blue-500" /> Revenue by District
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 w-full mt-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={districtChartData} margin={{ top: 10, right: 10, left: -10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.2} vertical={false} />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={9} fontWeight={600} tickLine={false} axisLine={false} />
                  <YAxis 
                    stroke="#94a3b8" 
                    fontSize={9} 
                    fontWeight={600} 
                    tickLine={false} 
                    axisLine={false}
                    tickFormatter={(val) => `₹${(val / 1000).toFixed(0)}k`}
                  />
                  <Tooltip formatter={(value) => formatCurrency(value as number)} />
                  <Bar dataKey="value" fill="#3b82f6" radius={[6, 6, 0, 0]} name="Revenue" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Region Performance Pie Chart */}
        <Card>
          <CardHeader className="pt-0">
            <CardTitle className="text-xs uppercase tracking-widest flex items-center gap-2">
              <PieIcon size={14} className="text-emerald-500" /> Revenue Share by Region
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 w-full mt-2 flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={regionChartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                    nameKey="name"
                  >
                    {regionChartData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => formatCurrency(value as number)} />
                  <Legend verticalAlign="bottom" height={36} formatter={(value) => <span className="text-xs font-bold text-slate-600 dark:text-slate-400">{value}</span>} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

      </div>

      {/* Row 2: Category Breakdown and Data Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Category Share chart */}
        <Card className="lg:col-span-1">
          <CardHeader className="pt-0">
            <CardTitle className="text-xs uppercase tracking-widest flex items-center gap-2">
              <PieIcon size={14} className="text-amber-500" /> Category Breakdown
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-60 w-full flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={70}
                    paddingAngle={3}
                    dataKey="total_revenue"
                    nameKey="category"
                  >
                    {categoryData?.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => formatCurrency(value as number)} />
                  <Legend verticalAlign="bottom" formatter={(value) => <span className="text-[10px] font-bold text-slate-500">{value}</span>} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Category Data Grid */}
        <Card className="lg:col-span-2">
          <CardHeader className="pt-0">
            <CardTitle className="text-xs uppercase tracking-widest">Category Sales Summary</CardTitle>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 pb-2">
                  <th className="pb-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Category</th>
                  <th className="pb-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-center">Items Sold</th>
                  <th className="pb-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-slate-800/40 text-xs">
                {categoryData?.map((cat, idx) => (
                  <tr key={cat.category} className="hover:bg-slate-50/20">
                    <td className="py-3 font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }} />
                      {cat.category}
                    </td>
                    <td className="py-3 text-center font-semibold text-slate-600 dark:text-slate-450">{formatNumber(cat.items_sold)}</td>
                    <td className="py-3 text-right font-bold text-emerald-600 dark:text-emerald-400">{formatCurrency(cat.total_revenue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>

      </div>

    </div>
  );
};
export default Analytics;
