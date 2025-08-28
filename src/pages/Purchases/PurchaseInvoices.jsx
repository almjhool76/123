import React, { useState } from 'react';
import { Plus, Search, Filter, Download, Eye, Edit, Trash2 } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import Card from '../../components/UI/Card';
import Button from '../../components/UI/Button';
import Input from '../../components/UI/Input';

const PurchaseInvoices = () => {
  const { state } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  const filteredInvoices = state.purchases?.filter(invoice => {
    const matchesSearch = invoice.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (state.suppliers?.find(s => s.id === invoice.supplierId)?.name || '').toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = filterStatus === 'all' || invoice.status === filterStatus;
    
    return matchesSearch && matchesStatus;
  }) || [];

  const getStatusColor = (status) => {
    switch (status) {
      case 'مدفوعة': return 'bg-success-100 text-success-800 dark:bg-success-900/20 dark:text-success-400';
      case 'معلقة': return 'bg-warning-100 text-warning-800 dark:bg-warning-900/20 dark:text-warning-400';
      case 'ملغاة': return 'bg-danger-100 text-danger-800 dark:bg-danger-900/20 dark:text-danger-400';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getSupplierName = (supplierId) => {
    const supplier = state.suppliers?.find(s => s.id === supplierId);
    return supplier?.name || 'غير محدد';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">فواتير المشتريات</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">إدارة جميع فواتير الشراء</p>
        </div>
        <Button className="gap-2">
          <Plus size={20} />
          فاتورة جديدة
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">إجمالي الفواتير</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{state.purchases?.length || 0}</p>
            </div>
          </div>
        </Card>
        
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">المبلغ الإجمالي</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {(state.purchases?.reduce((sum, p) => sum + p.total, 0) || 0).toLocaleString()} د.ل
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">فواتير مدفوعة</p>
              <p className="text-2xl font-bold text-success-600">
                {state.purchases?.filter(p => p.status === 'مدفوعة').length || 0}
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">فواتير معلقة</p>
              <p className="text-2xl font-bold text-warning-600">
                {state.purchases?.filter(p => p.status === 'معلقة').length || 0}
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Filters */}
      <Card className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Input
            placeholder="البحث بالرقم أو اسم المورد..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
          >
            <option value="all">جميع الحالات</option>
            <option value="مدفوعة">مدفوعة</option>
            <option value="معلقة">معلقة</option>
            <option value="ملغاة">ملغاة</option>
          </select>

          <Button variant="outline" className="gap-2">
            <Filter size={20} />
            تصفية متقدمة
          </Button>
        </div>
      </Card>

      {/* Invoices Table */}
      <Card>
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              قائمة الفواتير ({filteredInvoices.length})
            </h2>
            <Button variant="outline" size="sm" className="gap-2">
              <Download size={16} />
              تصدير
            </Button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="text-right py-3 px-6 font-medium text-gray-900 dark:text-white">رقم الفاتورة</th>
                <th className="text-right py-3 px-6 font-medium text-gray-900 dark:text-white">المورد</th>
                <th className="text-right py-3 px-6 font-medium text-gray-900 dark:text-white">التاريخ</th>
                <th className="text-right py-3 px-6 font-medium text-gray-900 dark:text-white">المبلغ الفرعي</th>
                <th className="text-right py-3 px-6 font-medium text-gray-900 dark:text-white">المصروفات</th>
                <th className="text-right py-3 px-6 font-medium text-gray-900 dark:text-white">الضريبة</th>
                <th className="text-right py-3 px-6 font-medium text-gray-900 dark:text-white">الإجمالي</th>
                <th className="text-right py-3 px-6 font-medium text-gray-900 dark:text-white">الحالة</th>
                <th className="text-right py-3 px-6 font-medium text-gray-900 dark:text-white">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {filteredInvoices.map((invoice) => (
                <tr key={invoice.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                  <td className="py-4 px-6">
                    <div className="font-medium text-gray-900 dark:text-white">
                      {invoice.invoiceNumber}
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <div className="text-gray-900 dark:text-white">
                      {getSupplierName(invoice.supplierId)}
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <div className="text-gray-500 dark:text-gray-400">
                      {new Date(invoice.date).toLocaleDateString('ar-LY')}
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <div className="text-gray-900 dark:text-white">
                      {invoice.subtotal.toFixed(2)} د.ل
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <div className="text-gray-900 dark:text-white">
                      {invoice.expenses.toFixed(2)} د.ل
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <div className="text-gray-900 dark:text-white">
                      {invoice.tax.toFixed(2)} د.ل
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <div className="font-semibold text-gray-900 dark:text-white">
                      {invoice.total.toFixed(2)} د.ل
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(invoice.status)}`}>
                      {invoice.status}
                    </span>
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-2">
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
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredInvoices.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-500 dark:text-gray-400">لا توجد فواتير متاحة</p>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
};

export default PurchaseInvoices;
