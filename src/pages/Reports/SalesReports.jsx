import React, { useState } from 'react';
import { Calendar, Download, Filter, TrendingUp, DollarSign, Users, Package } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import { useApp } from '../../contexts/AppContext';
import Card from '../../components/UI/Card';
import Button from '../../components/UI/Button';
import Input from '../../components/UI/Input';

const SalesReports = () => {
  const { state } = useApp();
  const [dateFrom, setDateFrom] = useState('2025-01-01');
  const [dateTo, setDateTo] = useState('2025-01-31');
  const [selectedCustomer, setSelectedCustomer] = useState('all');

  // Sample data for charts
  const dailySalesData = [
    { date: '2025-01-01', sales: 2500, profit: 450 },
    { date: '2025-01-02', sales: 3200, profit: 580 },
    { date: '2025-01-03', sales: 2800, profit: 510 },
    { date: '2025-01-04', sales: 4100, profit: 740 },
    { date: '2025-01-05', sales: 3600, profit: 650 },
    { date: '2025-01-06', sales: 2900, profit: 520 },
    { date: '2025-01-07', sales: 3800, profit: 690 }
  ];

  const customerSalesData = [
    { name: 'أحمد محمد', sales: 12500, percentage: 25 },
    { name: 'فاطمة علي', sales: 9800, percentage: 20 },
    { name: 'محمد سالم', sales: 8400, percentage: 17 },
    { name: 'خديجة أحمد', sales: 7200, percentage: 14 },
    { name: 'عبدالله محمد', sales: 6100, percentage: 12 },
    { name: 'أخرى', sales: 6000, percentage: 12 }
  ];

  const productSalesData = [
    { name: 'لابتوب ديل', value: 35, color: '#3b82f6' },
    { name: 'هاتف سامسونج', value: 25, color: '#10b981' },
    { name: 'طابعة كانون', value: 15, color: '#f59e0b' },
    { name: 'كاميرا نيكون', value: 12, color: '#ef4444' },
    { name: 'أخرى', value: 13, color: '#6b7280' }
  ];

  const monthlySalesData = [
    { month: 'يناير', target: 50000, actual: 52000, profit: 9500 },
    { month: 'فبراير', target: 55000, actual: 48000, profit: 8800 },
    { month: 'مارس', target: 60000, actual: 67000, profit: 12200 },
    { month: 'أبريل', target: 58000, actual: 61000, profit: 11100 },
    { month: 'مايو', target: 62000, actual: 59000, profit: 10800 },
    { month: 'يونيو', target: 65000, actual: 72000, profit: 13100 }
  ];

  const topSalesmanData = [
    { name: 'أحمد محمد', sales: 25000, commission: 1250 },
    { name: 'محمد علي', sales: 18500, commission: 925 },
    { name: 'فاطمة سالم', sales: 16200, commission: 810 },
    { name: 'عبدالله أحمد', sales: 14800, commission: 740 },
    { name: 'خديجة محمد', sales: 12300, commission: 615 }
  ];

  // Calculate totals
  const totalSales = state.sales?.reduce((sum, sale) => sum + sale.total, 0) || 287450;
  const totalProfit = totalSales * 0.18; // Assume 18% profit margin
  const avgOrderValue = state.sales?.length ? totalSales / state.sales.length : 0;
  const totalOrders = state.sales?.length || 156;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">تقارير المبيعات</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">تحليل شامل لأداء المبيعات والأرباح</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="gap-2">
            <Download size={20} />
            تصدير PDF
          </Button>
          <Button variant="outline" className="gap-2">
            <Download size={20} />
            تصدير Excel
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">من تاريخ</label>
            <Input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">إلى تاريخ</label>
            <Input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">العميل</label>
            <select
              value={selectedCustomer}
              onChange={(e) => setSelectedCustomer(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            >
              <option value="all">جميع العملاء</option>
              {state.customers?.map(customer => (
                <option key={customer.id} value={customer.id}>{customer.name}</option>
              ))}
            </select>
          </div>

          <div className="flex items-end">
            <Button className="w-full gap-2">
              <Filter size={20} />
              تطبيق التصفية
            </Button>
          </div>
        </div>
      </Card>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">إجمالي المبيعات</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{totalSales.toLocaleString()} د.ل</p>
              <div className="flex items-center gap-1 mt-1 text-success-600">
                <TrendingUp size={16} />
                <span className="text-sm font-medium">+12.5%</span>
              </div>
            </div>
            <div className="p-3 rounded-full bg-success-500">
              <DollarSign className="w-6 h-6 text-white" />
            </div>
          </div>
        </Card>
        
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">إجمالي الأرباح</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{totalProfit.toLocaleString()} د.ل</p>
              <div className="flex items-center gap-1 mt-1 text-success-600">
                <TrendingUp size={16} />
                <span className="text-sm font-medium">+8.3%</span>
              </div>
            </div>
            <div className="p-3 rounded-full bg-primary-500">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">عدد الطلبات</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{totalOrders}</p>
              <div className="flex items-center gap-1 mt-1 text-success-600">
                <TrendingUp size={16} />
                <span className="text-sm font-medium">+15</span>
              </div>
            </div>
            <div className="p-3 rounded-full bg-warning-500">
              <Package className="w-6 h-6 text-white" />
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">متوسط قيمة الطلب</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{avgOrderValue.toFixed(0)} د.ل</p>
              <div className="flex items-center gap-1 mt-1 text-danger-600">
                <TrendingUp size={16} />
                <span className="text-sm font-medium">-2.1%</span>
              </div>
            </div>
            <div className="p-3 rounded-full bg-purple-500">
              <Users className="w-6 h-6 text-white" />
            </div>
          </div>
        </Card>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Daily Sales Chart */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            المبيعات اليومية (آخر 7 أيام)
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={dailySalesData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="sales" stroke="#3b82f6" name="المبيعات" strokeWidth={2} />
              <Line type="monotone" dataKey="profit" stroke="#10b981" name="الأرباح" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        {/* Top Products Chart */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            أفضل المنتجات مبيعاً
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={productSalesData}
                cx="50%"
                cy="50%"
                outerRadius={100}
                dataKey="value"
                label={({ name, value }) => `${name}: ${value}%`}
              >
                {productSalesData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </Card>

        {/* Monthly Performance */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            الأداء الشهري (المستهدف مقابل الفعلي)
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={monthlySalesData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="target" fill="#e5e7eb" name="المستهدف" />
              <Bar dataKey="actual" fill="#3b82f6" name="الفعلي" />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* Customer Sales */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            أفضل العملاء
          </h3>
          <div className="space-y-4">
            {customerSalesData.map((customer, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm font-medium text-gray-900 dark:text-white">{customer.name}</span>
                    <span className="text-sm text-gray-500 dark:text-gray-400">{customer.sales.toLocaleString()} د.ل</span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div
                      className="bg-primary-600 h-2 rounded-full"
                      style={{ width: `${customer.percentage}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Top Salesmen Table */}
      <Card>
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            أفضل موظفي المبيعات
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="text-right py-3 px-6 font-medium text-gray-900 dark:text-white">الترتيب</th>
                <th className="text-right py-3 px-6 font-medium text-gray-900 dark:text-white">اسم الموظف</th>
                <th className="text-right py-3 px-6 font-medium text-gray-900 dark:text-white">إجمالي المبيعات</th>
                <th className="text-right py-3 px-6 font-medium text-gray-900 dark:text-white">العمولة</th>
                <th className="text-right py-3 px-6 font-medium text-gray-900 dark:text-white">الأداء</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {topSalesmanData.map((salesman, index) => (
                <tr key={index} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                  <td className="py-4 px-6">
                    <span className={`inline-flex items-center justify-center w-8 h-8 rounded-full text-sm font-bold ${
                      index === 0 ? 'bg-yellow-100 text-yellow-800' :
                      index === 1 ? 'bg-gray-100 text-gray-800' :
                      index === 2 ? 'bg-orange-100 text-orange-800' :
                      'bg-blue-100 text-blue-800'
                    }`}>
                      {index + 1}
                    </span>
                  </td>
                  <td className="py-4 px-6">
                    <div className="font-medium text-gray-900 dark:text-white">
                      {salesman.name}
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <div className="text-gray-900 dark:text-white">
                      {salesman.sales.toLocaleString()} د.ل
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <div className="text-success-600 dark:text-success-400 font-medium">
                      {salesman.commission.toLocaleString()} د.ل
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-2">
                      <div className="w-20 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                        <div
                          className="bg-primary-600 h-2 rounded-full"
                          style={{ width: `${Math.min((salesman.sales / 30000) * 100, 100)}%` }}
                        ></div>
                      </div>
                      <span className="text-sm text-gray-500 dark:text-gray-400">
                        {Math.min(((salesman.sales / 30000) * 100), 100).toFixed(0)}%
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

export default SalesReports;
