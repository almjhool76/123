import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, Filter, Download, Eye, Edit, Trash2, FileText, DollarSign } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import Card from '../../components/UI/Card';
import Button from '../../components/UI/Button';
import Input from '../../components/UI/Input';
import { format } from 'date-fns';

const ReceiptVouchers = () => {
  const { state } = useApp();
  const navigate = useNavigate();
  
  const [filters, setFilters] = useState({
    searchTerm: '',
    dateFrom: '',
    dateTo: '',
  });

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const getPayerName = (voucher) => {
    if (voucher.payerType === 'customer') {
      const customer = state.customers.find(c => c.id === voucher.payerId);
      return customer ? customer.name : 'عميل غير معروف';
    }
    const account = state.accounts.find(a => a.id === voucher.payerId);
    return account ? account.name : 'حساب غير معروف';
  };

  const getPaymentAccountName = (accountId) => {
    const account = state.accounts.find(a => a.id === accountId);
    return account ? account.name : 'حساب غير معروف';
  };

  const filteredVouchers = useMemo(() => {
    return state.receiptVouchers?.filter(voucher => {
      const payerName = getPayerName(voucher);
      const matchesSearch = filters.searchTerm === '' ||
        voucher.voucherNumber.toLowerCase().includes(filters.searchTerm.toLowerCase()) ||
        payerName.toLowerCase().includes(filters.searchTerm.toLowerCase());
      
      const voucherDate = new Date(voucher.date);
      const matchesDateFrom = filters.dateFrom === '' || voucherDate >= new Date(filters.dateFrom);
      const matchesDateTo = filters.dateTo === '' || voucherDate <= new Date(filters.dateTo);

      return matchesSearch && matchesDateFrom && matchesDateTo;
    }) || [];
  }, [state.receiptVouchers, filters, state.customers, state.accounts]);

  const totalReceipts = useMemo(() => {
    return filteredVouchers.reduce((sum, v) => sum + v.amount, 0);
  }, [filteredVouchers]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">إيصالات القبض</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">إدارة جميع إيصالات القبض النقدية والبنكية</p>
        </div>
        <Button className="gap-2" onClick={() => navigate('/treasury/receipts/new')}>
          <Plus size={20} />
          إيصال جديد
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="p-6">
          <FileText className="w-8 h-8 text-primary-500 mb-2" />
          <p className="text-sm font-medium text-gray-600 dark:text-gray-400">إجمالي الإيصالات</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">{filteredVouchers.length}</p>
        </Card>
        <Card className="p-6">
          <DollarSign className="w-8 h-8 text-success-500 mb-2" />
          <p className="text-sm font-medium text-gray-600 dark:text-gray-400">إجمالي المبالغ المقبوضة</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">{totalReceipts.toLocaleString('ar-LY', { style: 'currency', currency: 'LYD' })}</p>
        </Card>
      </div>

      {/* Filters */}
      <Card className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Input
            name="searchTerm"
            placeholder="البحث بالرقم أو اسم الدافع..."
            value={filters.searchTerm}
            onChange={handleFilterChange}
          />
          <Input name="dateFrom" type="date" value={filters.dateFrom} onChange={handleFilterChange} label="من تاريخ" />
          <Input name="dateTo" type="date" value={filters.dateTo} onChange={handleFilterChange} label="إلى تاريخ" />
        </div>
      </Card>

      {/* Vouchers Table */}
      <Card>
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            قائمة الإيصالات ({filteredVouchers.length})
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="text-right py-3 px-6 font-medium text-gray-900 dark:text-white">رقم الإيصال</th>
                <th className="text-right py-3 px-6 font-medium text-gray-900 dark:text-white">التاريخ</th>
                <th className="text-right py-3 px-6 font-medium text-gray-900 dark:text-white">الدافع</th>
                <th className="text-right py-3 px-6 font-medium text-gray-900 dark:text-white">المبلغ</th>
                <th className="text-right py-3 px-6 font-medium text-gray-900 dark:text-white">حساب القبض</th>
                <th className="text-right py-3 px-6 font-medium text-gray-900 dark:text-white">الوصف</th>
                <th className="text-right py-3 px-6 font-medium text-gray-900 dark:text-white">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {filteredVouchers.map((voucher) => (
                <tr key={voucher.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                  <td className="py-4 px-6 font-medium text-primary-600 dark:text-primary-400">{voucher.voucherNumber}</td>
                  <td className="py-4 px-6">{format(new Date(voucher.date), 'yyyy/MM/dd')}</td>
                  <td className="py-4 px-6">{getPayerName(voucher)}</td>
                  <td className="py-4 px-6 font-bold text-success-600">{voucher.amount.toLocaleString('ar-LY', { style: 'currency', currency: 'LYD' })}</td>
                  <td className="py-4 px-6">{getPaymentAccountName(voucher.paymentAccountId)}</td>
                  <td className="py-4 px-6 max-w-sm truncate">{voucher.description}</td>
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-2">
                      <button className="p-1 text-blue-600 hover:text-blue-800 dark:text-blue-400"><Eye size={16} /></button>
                      <button className="p-1 text-green-600 hover:text-green-800 dark:text-green-400"><Edit size={16} /></button>
                      <button className="p-1 text-red-600 hover:text-red-800 dark:text-red-400"><Trash2 size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredVouchers.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-500 dark:text-gray-400">لا توجد إيصالات مطابقة للبحث.</p>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
};

export default ReceiptVouchers;
