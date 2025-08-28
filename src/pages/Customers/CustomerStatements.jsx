import React, { useState, useMemo } from 'react';
import { useApp } from '../../contexts/AppContext';
import Card from '../../components/UI/Card';
import Button from '../../components/UI/Button';
import Select from '../../components/UI/Select';
import Input from '../../components/UI/Input';
import { BookUser, Download } from 'lucide-react';
import { format } from 'date-fns';

const CustomerStatements = () => {
  const { state } = useApp();
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [dateRange, setDateRange] = useState({
    from: format(new Date(new Date().setFullYear(new Date().getFullYear() - 1)), 'yyyy-MM-dd'),
    to: format(new Date(), 'yyyy-MM-dd'),
  });

  const customerOptions = useMemo(() => {
    return state.customers?.map(c => ({ value: c.id, label: c.name })) || [];
  }, [state.customers]);

  const handleDateChange = (e) => {
    setDateRange(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const statementData = useMemo(() => {
    if (!selectedCustomerId) return null;

    const customerId = parseInt(selectedCustomerId);
    const customer = state.customers.find(c => c.id === customerId);
    if (!customer) return null;

    const fromDate = new Date(dateRange.from);
    const toDate = new Date(dateRange.to);
    toDate.setHours(23, 59, 59, 999);

    const salesTransactions = state.sales
      .filter(s => s.customerId === customerId)
      .map(s => ({ ...s, type: 'فاتورة مبيعات', debit: s.total, credit: 0, reference: s.invoiceNumber }));

    const receiptTransactions = state.receiptVouchers
      .filter(r => r.payerType === 'customer' && r.payerId === customerId)
      .map(r => ({ ...r, type: 'إيصال قبض', debit: 0, credit: r.amount, reference: r.voucherNumber }));

    const allTransactions = [...salesTransactions, ...receiptTransactions]
      .sort((a, b) => new Date(a.date) - new Date(b.date));

    const openingBalanceTransactions = allTransactions.filter(t => new Date(t.date) < fromDate);
    const openingBalance = openingBalanceTransactions.reduce((sum, t) => sum + t.debit - t.credit, 0);

    const periodTransactions = allTransactions.filter(t => new Date(t.date) >= fromDate && new Date(t.date) <= toDate);

    let runningBalance = openingBalance;
    const transactionsWithBalance = periodTransactions.map(t => {
      runningBalance += t.debit - t.credit;
      return { ...t, balance: runningBalance };
    });

    const totalDebit = periodTransactions.reduce((sum, t) => sum + t.debit, 0);
    const totalCredit = periodTransactions.reduce((sum, t) => sum + t.credit, 0);
    const closingBalance = openingBalance + totalDebit - totalCredit;

    return {
      customer,
      openingBalance,
      transactions: transactionsWithBalance,
      totalDebit,
      totalCredit,
      closingBalance,
    };
  }, [selectedCustomerId, dateRange, state.customers, state.sales, state.receiptVouchers]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">كشوفات حساب العملاء</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">عرض تفصيلي لحركات العملاء المالية</p>
        </div>
        <Button variant="outline" className="gap-2" disabled={!statementData}>
          <Download size={20} />
          تصدير
        </Button>
      </div>

      <Card className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Select
            label="اختر العميل"
            options={[{ value: '', label: 'اختر عميل...' }, ...customerOptions]}
            value={selectedCustomerId}
            onChange={e => setSelectedCustomerId(e.target.value)}
          />
          <Input label="من تاريخ" type="date" name="from" value={dateRange.from} onChange={handleDateChange} />
          <Input label="إلى تاريخ" type="date" name="to" value={dateRange.to} onChange={handleDateChange} />
        </div>
      </Card>

      {statementData ? (
        <>
          <Card className="p-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
              كشف حساب: {statementData.customer.name}
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">الرصيد الافتتاحي</p>
                <p className="text-lg font-bold text-gray-800 dark:text-white">{statementData.openingBalance.toLocaleString('ar-LY', {style:'currency', currency: 'LYD'})}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">إجمالي المدين</p>
                <p className="text-lg font-bold text-danger-600">{statementData.totalDebit.toLocaleString('ar-LY', {style:'currency', currency: 'LYD'})}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">إجمالي الدائن</p>
                <p className="text-lg font-bold text-success-600">{statementData.totalCredit.toLocaleString('ar-LY', {style:'currency', currency: 'LYD'})}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">الرصيد الختامي</p>
                <p className="text-lg font-bold text-gray-800 dark:text-white">{statementData.closingBalance.toLocaleString('ar-LY', {style:'currency', currency: 'LYD'})}</p>
              </div>
            </div>
          </Card>

          <Card>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-700">
                  <tr>
                    <th className="text-right py-3 px-6 font-medium text-gray-900 dark:text-white">التاريخ</th>
                    <th className="text-right py-3 px-6 font-medium text-gray-900 dark:text-white">المرجع</th>
                    <th className="text-right py-3 px-6 font-medium text-gray-900 dark:text-white">البيان</th>
                    <th className="text-right py-3 px-6 font-medium text-gray-900 dark:text-white">مدين</th>
                    <th className="text-right py-3 px-6 font-medium text-gray-900 dark:text-white">دائن</th>
                    <th className="text-right py-3 px-6 font-medium text-gray-900 dark:text-white">الرصيد</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  <tr className="bg-gray-50 dark:bg-gray-700/50">
                    <td colSpan="5" className="py-3 px-6 font-bold">الرصيد الافتتاحي للفترة</td>
                    <td className="py-3 px-6 font-bold">{statementData.openingBalance.toLocaleString('ar-LY', {style:'currency', currency: 'LYD'})}</td>
                  </tr>
                  {statementData.transactions.map((t, index) => (
                    <tr key={index} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                      <td className="py-4 px-6">{format(new Date(t.date), 'yyyy/MM/dd')}</td>
                      <td className="py-4 px-6 text-primary-600 dark:text-primary-400">{t.reference}</td>
                      <td className="py-4 px-6 max-w-sm truncate">{t.type}</td>
                      <td className="py-4 px-6 text-danger-600">{t.debit > 0 ? t.debit.toLocaleString('ar-LY', {style:'currency', currency: 'LYD'}) : '-'}</td>
                      <td className="py-4 px-6 text-success-600">{t.credit > 0 ? t.credit.toLocaleString('ar-LY', {style:'currency', currency: 'LYD'}) : '-'}</td>
                      <td className="py-4 px-6 font-medium">{t.balance.toLocaleString('ar-LY', {style:'currency', currency: 'LYD'})}</td>
                    </tr>
                  ))}
                  <tr className="bg-gray-50 dark:bg-gray-700/50">
                    <td colSpan="3" className="py-3 px-6 font-bold">الإجمالي</td>
                    <td className="py-3 px-6 font-bold text-danger-600">{statementData.totalDebit.toLocaleString('ar-LY', {style:'currency', currency: 'LYD'})}</td>
                    <td className="py-3 px-6 font-bold text-success-600">{statementData.totalCredit.toLocaleString('ar-LY', {style:'currency', currency: 'LYD'})}</td>
                    <td className="py-3 px-6 font-bold">{statementData.closingBalance.toLocaleString('ar-LY', {style:'currency', currency: 'LYD'})}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </Card>
        </>
      ) : (
        <Card className="p-12 text-center">
          <BookUser className="mx-auto h-16 w-16 text-gray-400" />
          <h3 className="mt-4 text-xl font-semibold text-gray-900 dark:text-white">
            اختر عميلاً لعرض كشف الحساب
          </h3>
          <p className="mt-2 text-base text-gray-600 dark:text-gray-400">
            يرجى تحديد عميل من القائمة أعلاه لعرض كشف الحساب الخاص به.
          </p>
        </Card>
      )}
    </div>
  );
};

export default CustomerStatements;
