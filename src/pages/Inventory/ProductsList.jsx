import React, { useState } from 'react';
import { Plus, Search, Filter, Package, AlertTriangle, CheckCircle } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import Card from '../../components/UI/Card';
import Button from '../../components/UI/Button';
import Input from '../../components/UI/Input';

const ProductsList = () => {
  const { state } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  const filteredProducts = state.products?.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.barcode?.includes(searchTerm);
    
    const matchesStatus = filterStatus === 'all' || product.status === filterStatus;
    
    return matchesSearch && matchesStatus;
  }) || [];

  const getStatusColor = (status) => {
    switch (status) {
      case 'نشط': return 'bg-success-100 text-success-800 dark:bg-success-900/20 dark:text-success-400';
      case 'متوقف': return 'bg-warning-100 text-warning-800 dark:bg-warning-900/20 dark:text-warning-400';
      case 'نفد المخزون': return 'bg-danger-100 text-danger-800 dark:bg-danger-900/20 dark:text-danger-400';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStockStatus = (product) => {
    if (product.stock <= 0) return { status: 'نفد', color: 'text-danger-600', icon: AlertTriangle };
    if (product.stock <= product.minStock) return { status: 'منخفض', color: 'text-warning-600', icon: AlertTriangle };
    return { status: 'متوفر', color: 'text-success-600', icon: CheckCircle };
  };

  const calculateProfit = (salePrice, costPrice) => {
    const profit = salePrice - costPrice;
    const margin = costPrice > 0 ? (profit / costPrice) * 100 : 0;
    return { profit, margin };
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">إدارة المنتجات</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">قائمة جميع المنتجات والأصناف</p>
        </div>
        <Button className="gap-2">
          <Plus size={20} />
          منتج جديد
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">إجمالي المنتجات</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{state.products?.length || 0}</p>
            </div>
            <div className="p-3 rounded-full bg-primary-500">
              <Package className="w-6 h-6 text-white" />
            </div>
          </div>
        </Card>
        
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">منتجات نشطة</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {state.products?.filter(p => p.status === 'نشط').length || 0}
              </p>
            </div>
            <div className="p-3 rounded-full bg-success-500">
              <CheckCircle className="w-6 h-6 text-white" />
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">مخزون منخفض</p>
              <p className="text-2xl font-bold text-warning-600">
                {state.products?.filter(p => p.stock <= p.minStock).length || 0}
              </p>
            </div>
            <div className="p-3 rounded-full bg-warning-500">
              <AlertTriangle className="w-6 h-6 text-white" />
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">قيمة المخزون</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {(state.products?.reduce((sum, p) => sum + (p.stock * p.costPrice), 0) || 0).toLocaleString()} د.ل
              </p>
            </div>
            <div className="p-3 rounded-full bg-purple-500">
              <Package className="w-6 h-6 text-white" />
            </div>
          </div>
        </Card>
      </div>

      {/* Filters */}
      <Card className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Input
            placeholder="البحث بالاسم، الكود أو الباركود..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
          >
            <option value="all">جميع الحالات</option>
            <option value="نشط">نشط</option>
            <option value="متوقف">متوقف</option>
            <option value="نفد المخزون">نفد المخزون</option>
          </select>

          <Button variant="outline" className="gap-2">
            <Filter size={20} />
            تصفية متقدمة
          </Button>
        </div>
      </Card>

      {/* Products Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredProducts.map((product) => {
          const stockStatus = getStockStatus(product);
          const { profit, margin } = calculateProfit(product.salePrice, product.costPrice);
          const StatusIcon = stockStatus.icon;

          return (
            <Card key={product.id} className="p-6 hover:shadow-lg transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
                    {product.name}
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">
                    كود: {product.code} | باركود: {product.barcode}
                  </p>
                  <div className="flex gap-2 mb-2">
                    <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(product.status)}`}>
                      {product.status}
                    </span>
                    <span className="inline-flex px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400">
                      {product.category}
                    </span>
                  </div>
                </div>
              </div>

              {/* Stock Status */}
              <div className="mb-4 p-3 rounded-lg bg-gray-50 dark:bg-gray-700">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">حالة المخزون:</span>
                  <div className={`flex items-center gap-1 ${stockStatus.color}`}>
                    <StatusIcon size={16} />
                    <span className="text-sm font-medium">{stockStatus.status}</span>
                  </div>
                </div>
                <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400">
                  <span>الكمية: {product.stock} {product.unit}</span>
                  <span>الحد الأدنى: {product.minStock}</span>
                </div>
              </div>

              {/* Pricing */}
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">سعر التكلفة:</span>
                  <span className="font-medium text-gray-900 dark:text-white">{product.costPrice.toFixed(2)} د.ل</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">سعر البيع:</span>
                  <span className="font-medium text-gray-900 dark:text-white">{product.salePrice.toFixed(2)} د.ل</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">هامش الربح:</span>
                  <span className={`font-medium ${margin >= 0 ? 'text-success-600' : 'text-danger-600'}`}>
                    {margin.toFixed(1)}% ({profit.toFixed(2)} د.ل)
                  </span>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600 dark:text-gray-400">قيمة المخزون:</span>
                  <span className="text-sm font-bold text-gray-900 dark:text-white">
                    {(product.stock * product.costPrice).toFixed(2)} د.ل
                  </span>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {filteredProducts.length === 0 && (
        <Card className="p-12 text-center">
          <p className="text-gray-500 dark:text-gray-400">لا توجد منتجات متاحة</p>
        </Card>
      )}
    </div>
  );
};

export default ProductsList;
