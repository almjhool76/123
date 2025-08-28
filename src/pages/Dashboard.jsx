import React from 'react';
import { TrendingUp, TrendingDown, Users, Package, DollarSign, ShoppingCart } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import { useApp } from '../contexts/AppContext';
import Card from '../components/UI/Card';

const StatCard = ({ title, value, icon: Icon, trend, trendValue, color = 'primary' }) => {
  const colorClasses = {
    primary: 'bg-primary-500',
    success: 'bg-success-500',
    warning: 'bg-warning-500',
    danger: 'bg-danger-500'
  };

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600 dark:text-gray-400">{title}</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">{value}</p>
          {trend && (
            <div className={`flex items-center gap-1 mt-1 ${
              trend === 'up' ? 'text-success-600' : 'text-danger-600'
            }`}>
              {trend === 'up' ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
              <span className="text-sm font-medium">{trendValue}</span>
            </div>
          )}
        </div>
        <div className={`p-3 rounded-full ${colorClasses[color]}`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
    </Card>
  );
};

const Dashboard = () => {
  const { state } = useApp();

  // Sample data for charts
  const salesData = [
    { month: 'يناير', sales: 45000, purchases: 32000 },
    { month: 'فبراير', sales: 52000, purchases: 38000 },
    { month: 'مارس', sales: 48000, purchases: 35000 },
    { month: 'أبريل', sales: 61000, purchases: 42000 },
    { month: 'مايو', sales: 55000, purchases: 39000 },
    { month: 'يونيو', sales: 67000, purchases: 48000 }
  ];

  const topProductsData = [
    { name: 'منتج أ', value: 35, color: '#3b82f6' },
    { name: 'منتج ب', value: 25, color: '#10b981' },
    { name: 'منتج ج', value: 20, color: '#f59e0b' },
    { name: 'منتج د', value: 15, color: '#ef4444' },
    { name: 'أخرى', value: 5, color: '#6b7280' }
  ];

  const recentTransactions = [
    { id: 1, type: 'بيع', customer: 'أحمد محمد', amount: 1250, date: '2025-01-15' },
    { id: 2, type: 'شراء', supplier: 'شركة التوريد', amount: -850, date: '2025-01-15' },
    { id: 3, type: 'بيع', customer: 'فاطمة علي', amount: 750, date: '2025-01-14' },
    { id: 4, type: 'بيع', customer: 'محمد سالم', amount: 2100, date: '2025-01-14' },
    { id: 5, type: 'شراء', supplier: 'مؤسسة الجودة', amount: -1200, date: '2025-01-13' }
  ];

  // Calculate stats from data
  const totalSales = state.sales?.reduce((sum, sale) => sum + sale.total, 0) || 287450;
  const totalPurchases = state.purchases?.reduce((sum, purchase) => sum + purchase.total, 0) || 198250;
  const totalCustomers = state.customers?.length || 156;
  const totalProducts = state.products?.length || 89;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">لوحة التحكم</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">نظرة عامة على أداء المؤسسة</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="إجمالي المبيعات"
          value={`${totalSales.toLocaleString()} د.ل`}
          icon={DollarSign}
          trend="up"
          trendValue="+12.5%"
          color="success"
        />
        <StatCard
          title="إجمالي المشتريات"
          value={`${totalPurchases.toLocaleString()} د.ل`}
          icon={ShoppingCart}
          trend="up"
          trendValue="+8.2%"
          color="warning"
        />
        <StatCard
          title="العملاء"
          value={totalCustomers}
          icon={Users}
          trend="up"
          trendValue="+15"
          color="primary"
        />
        <StatCard
          title="الأصناف"
          value={totalProducts}
          icon={Package}
          trend="up"
          trendValue="+7"
          color="danger"
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sales vs Purchases Chart */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            المبيعات والمشتريات (آخر 6 أشهر)
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={salesData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="sales" fill="#3b82f6" name="المبيعات" />
              <Bar dataKey="purchases" fill="#f59e0b" name="المشتريات" />
            </BarChart>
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
                data={topProductsData}
                cx="50%"
                cy="50%"
                outerRadius={100}
                dataKey="value"
                label={({ name, value }) => `${name}: ${value}%`}
              >
                {topProductsData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Recent Transactions */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          آخر المعاملات
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="text-right py-3 px-4 font-medium text-gray-900 dark:text-white">النوع</th>
                <th className="text-right py-3 px-4 font-medium text-gray-900 dark:text-white">العميل/المورد</th>
                <th className="text-right py-3 px-4 font-medium text-gray-900 dark:text-white">المبلغ</th>
                <th className="text-right py-3 px-4 font-medium text-gray-900 dark:text-white">التاريخ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {recentTransactions.map((transaction) => (
                <tr key={transaction.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                  <td className="py-3 px-4">
                    <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                      transaction.type === 'بيع'
                        ? 'bg-success-100 text-success-800 dark:bg-success-900/20 dark:text-success-400'
                        : 'bg-warning-100 text-warning-800 dark:bg-warning-900/20 dark:text-warning-400'
                    }`}>
                      {transaction.type}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-gray-900 dark:text-white">
                    {transaction.customer || transaction.supplier}
                  </td>
                  <td className={`py-3 px-4 font-medium ${
                    transaction.amount > 0
                      ? 'text-success-600 dark:text-success-400'
                      : 'text-danger-600 dark:text-danger-400'
                  }`}>
                    {transaction.amount > 0 ? '+' : ''}{transaction.amount.toLocaleString()} د.ل
                  </td>
                  <td className="py-3 px-4 text-gray-500 dark:text-gray-400">
                    {new Date(transaction.date).toLocaleDateString('ar-LY')}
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

export default Dashboard;
