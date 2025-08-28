import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, Filter, Eye, Edit, Trash2, Phone, Mail, MapPin } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import Card from '../../components/UI/Card';
import Button from '../../components/UI/Button';
import Input from '../../components/UI/Input';

const CustomersList = () => {
  const { state } = useApp();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  const filteredCustomers = state.customers?.filter(customer => {
    const matchesSearch = customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.phone?.includes(searchTerm);
    
    const matchesStatus = filterStatus === 'all' || customer.status === filterStatus;
    
    return matchesSearch && matchesStatus;
  }) || [];

  const getStatusColor = (status) => {
    switch (status) {
      case 'نشط': return 'bg-success-100 text-success-800 dark:bg-success-900/20 dark:text-success-400';
      case 'متوقف': return 'bg-warning-100 text-warning-800 dark:bg-warning-900/20 dark:text-warning-400';
      case 'محظور': return 'bg-danger-100 text-danger-800 dark:bg-danger-900/20 dark:text-danger-400';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeColor = (type) => {
    switch (type) {
      case 'عميل vip': return 'bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-400';
      case 'عميل بالجملة': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">إدارة العملاء</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">قائمة جميع العملاء وبياناتهم</p>
        </div>
        <Button className="gap-2" onClick={() => navigate('/customers/new')}>
          <Plus size={20} />
          عميل جديد
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">إجمالي العملاء</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{state.customers?.length || 0}</p>
            </div>
            <div className="p-3 rounded-full bg-primary-500">
              <Phone className="w-6 h-6 text-white" />
            </div>
          </div>
        </Card>
        
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">عملاء نشطين</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {state.customers?.filter(c => c.status === 'نشط').length || 0}
              </p>
            </div>
            <div className="p-3 rounded-full bg-success-500">
              <Phone className="w-6 h-6 text-white" />
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">عملاء VIP</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {state.customers?.filter(c => c.type === 'عميل vip').length || 0}
              </p>
            </div>
            <div className="p-3 rounded-full bg-purple-500">
              <Phone className="w-6 h-6 text-white" />
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">إجمالي الأرصدة</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {(state.customers?.reduce((sum, c) => sum + c.balance, 0) || 0).toLocaleString()} د.ل
              </p>
            </div>
            <div className="p-3 rounded-full bg-warning-500">
              <Phone className="w-6 h-6 text-white" />
            </div>
          </div>
        </Card>
      </div>

      {/* Filters */}
      <Card className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Input
            placeholder="البحث بالاسم، البريد الإلكتروني أو الهاتف..."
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
            <option value="محظور">محظور</option>
          </select>

          <Button variant="outline" className="gap-2">
            <Filter size={20} />
            تصفية متقدمة
          </Button>
        </div>
      </Card>

      {/* Customers Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCustomers.map((customer) => (
          <Card key={customer.id} className="p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
                  {customer.name}
                </h3>
                <div className="flex gap-2 mb-2">
                  <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(customer.status)}`}>
                    {customer.status}
                  </span>
                  <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getTypeColor(customer.type)}`}>
                    {customer.type}
                  </span>
                </div>
              </div>
              <div className="flex gap-2">
                <button className="p-1 text-blue-600 hover:text-blue-800 dark:text-blue-400">
                  <Eye size={16} />
                </button>
                <button className="p-1 text-green-600 hover:text-green-800 dark:text-green-400">
                  <Edit size={16} />
                </button>
                <button className="p-1 text-red-600 hover:text-red-800 dark:text-red-400">
                  <Trash2 size={16} />
                </button>
              </div>
            </div>

            <div className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
              {customer.email && (
                <div className="flex items-center gap-2">
                  <Mail size={14} />
                  <span>{customer.email}</span>
                </div>
              )}
              {customer.phone && (
                <div className="flex items-center gap-2">
                  <Phone size={14} />
                  <span>{customer.phone}</span>
                </div>
              )}
              {customer.address && (
                <div className="flex items-center gap-2">
                  <MapPin size={14} />
                  <span className="truncate">{customer.address}</span>
                </div>
              )}
            </div>

            <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-900 dark:text-white">الرصيد:</span>
                <span className={`text-sm font-bold ${
                  customer.balance >= 0 
                    ? 'text-success-600 dark:text-success-400' 
                    : 'text-danger-600 dark:text-danger-400'
                }`}>
                  {customer.balance >= 0 ? '+' : ''}{customer.balance.toFixed(2)} د.ل
                </span>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {filteredCustomers.length === 0 && (
        <Card className="p-12 text-center">
          <p className="text-gray-500 dark:text-gray-400">لا توجد عملاء متاحين</p>
        </Card>
      )}
    </div>
  );
};

export default CustomersList;
