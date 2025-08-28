import React, { useState, useMemo } from 'react';
import { useApp } from '../../contexts/AppContext';
import Card from '../../components/UI/Card';
import Button from '../../components/UI/Button';
import Select from '../../components/UI/Select';
import Input from '../../components/UI/Input';
import { BookUser, Download } from 'lucide-react';
import { format } from 'date-fns';

const GeneralLedger = () => {
  const { state } = useApp();
  const [selectedAccountId, setSelectedAccountId] = useState('');
  const [dateRange, setDateRange] = useState({
    from: format(new Date(new Date().setDate(1)), 'yyyy-MM-dd'),
    to: format(new Date(), 'yyyy-MM-dd'),
  });

  const accountOptions = useMemo(() => {
    return state.accounts?.map(acc => ({ value: acc.id, label: `${acc.code} - ${acc.name}` })) || [];
  }, [state.accounts]);

  const handleDateChange = (e) => {
    setDateRange(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const ledgerData = useMemo(() => {
    if (!selectedAccountId) return null;

    const accountId = parseInt(selectedAccountId);
    const account = state.accounts.find(a => a.id === accountId);
    if (!account) return null;

    const fromDate = new Date(dateRange.from);
    const toDate = new Date(dateRange.to);
    toDate.setHours(23, 59, 59, 999);

    const openingBalanceTransactions = state.transactions.filter(t => 
        t.accountId === accountId && new Date(t.date) < fromDate
    );
    const openingBalance = (account.balance || 0) + openingBalanceTransactions.reduce((sum, t) => sum + t.debit - t.credit, 0);

    const periodTransactions = state.transactions
        .filter(t => t.accountId === accountId && new Date(t.date) >= fromDate && new Date(t.date) <= toDate)
        .sort((a,b) => new Date(a.date) - new Date(b.date));

    let runningBalance = openingBalance;
    const transactionsWithBalance = periodTransactions.map(t => {
        runningBalance += t.debit - t.credit;
        return { ...t, balance: runningBalance };
    });

    const totalDebit = periodTransactions.reduce((sum, t) => sum + t.debit, 0);
    const totalCredit = periodTransactions.reduce((sum, t) => sum + t.credit, 0);
    const closingBalance = openingBalance + totalDebit - totalCredit;

    return {
        account,
        openingBalance,
        transactions: transactionsWithBalance,
        totalDebit,
        totalCredit,
        closingBalance,
    };
  }, [selectedAccountId, dateRange, state.accounts, state.transactions]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">دفتر الأستاذ العام</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">عرض تفصيلي لحركات الحسابات المالية</p>
        </div>
        <Button variant="outline" className="gap-2" disabled={!ledgerData}>
          <Download size={20} />
          تصدير
        </Button>
      </div>

      {/* Filters */}
      <Card className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Select
            label="اختر الحساب"
            options={[{ value: '', label: 'اختر حساب...' }, ...accountOptions]}
            value={selectedAccountId}
            onChange={e => setSelectedAccountId(e.target.value)}
          />
          <Input label="من تاريخ" type="date" name="from" value={dateRange.from} onChange={handleDateChange} />
          <Input label="إلى تاريخ" type="date" name="to" value={dateRange.to} onChange={handleDateChange} />
        </div>
      </Card>

      {ledgerData ? (
        <>
          {/* Summary */}
          <Card className="p-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
              كشف حساب: {ledgerData.account.name}
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">الرصيد الافتتاحي</p>
                <p className="text-lg font-bold text-gray-800 dark:text-white">{ledgerData.openingBalance.toLocaleString('ar-LY', {style:'currency', currency: 'LYD'})}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">إجمالي المدين</p>
                <p className="text-lg font-bold text-success-600">{ledgerData.totalDebit.toLocaleString('ar-LY', {style:'currency', currency: 'LYD'})}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">إجمالي الدائن</p>
                <p className="text-lg font-bold text-danger-600">{ledgerData.totalCredit.toLocaleString('ar-LY', {style:'currency', currency: 'LYD'})}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">الرصيد الختامي</p>
                <p className="text-lg font-bold text-gray-800 dark:text-white">{ledgerData.closingBalance.toLocaleString('ar-LY', {style:'currency', currency: 'LYD'})}</p>
              </div>
            </div>
          </Card>

          {/* Transactions Table */}
          <Card>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-700">
                  <tr>
                    <th className="text-right py-3 px-6 font-medium text-gray-900 dark:text-white">التاريخ</th>
                    <th className="text-right py-3 px-6 font-medium text-gray-900 dark:text-white">المرجع</th>
                    <th className="text-right py-3 px-6 font-medium text-gray-900 dark:text-white">الوصف</th>
                    <th className="text-right py-3 px-6 font-medium text-gray-900 dark:text-white">مدين</th>
                    <th className="text-right py-3 px-6 font-medium text-gray-900 dark:text-white">دائن</th>
                    <th className="text-right py-3 px-6 font-medium text-gray-900 dark:text-white">الرصيد</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  <tr className="bg-gray-50 dark:bg-gray-700/50">
                    <td colSpan="5" className="py-3 px-6 font-bold">الرصيد الافتتاحي للفترة</td>
                    <td className="py-3 px-6 font-bold">{ledgerData.openingBalance.toLocaleString('ar-LY', {style:'currency', currency: 'LYD'})}</td>
                  </tr>
                  {ledgerData.transactions.map((t) => (
                    <tr key={t.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                      <td className="py-4 px-6">{format(new Date(t.date), 'yyyy/MM/dd')}</td>
                      <td className="py-4 px-6 text-primary-600 dark:text-primary-400">{t.reference}</td>
                      <td className="py-4 px-6 max-w-sm truncate">{t.description}</td>
                      <td className="py-4 px-6 text-success-600">{t.debit > 0 ? t.debit.toLocaleString('ar-LY', {style:'currency', currency: 'LYD'}) : '-'}</td>
                      <td className="py-4 px-6 text-danger-600">{t.credit > 0 ? t.credit.toLocaleString('ar-LY', {style:'currency', currency: 'LYD'}) : '-'}</td>
                      <td className="py-4 px-6 font-medium">{t.balance.toLocaleString('ar-LY', {style:'currency', currency: 'LYD'})}</td>
                    </tr>
                  ))}
                  <tr className="bg-gray-50 dark:bg-gray-700/50">
                    <td colSpan="3" className="py-3 px-6 font-bold">الإجمالي</td>
                    <td className="py-3 px-6 font-bold text-success-600">{ledgerData.totalDebit.toLocaleString('ar-LY', {style:'currency', currency: 'LYD'})}</td>
                    <td className="py-3 px-6 font-bold text-danger-600">{ledgerData.totalCredit.toLocaleString('ar-LY', {style:'currency', currency: 'LYD'})}</td>
                    <td className="py-3 px-6 font-bold">{ledgerData.closingBalance.toLocaleString('ar-LY', {style:'currency', currency: 'LYD'})}</td>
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
            اختر حساباً لعرض كشف الحساب
          </h3>
          <p className="mt-2 text-base text-gray-600 dark:text-gray-400">
            يرجى تحديد حساب من القائمة أعلاه لعرض دفتر الأستاذ الخاص به.
          </p>
        </Card>
      )}
    </div>
  );
};

export default GeneralLedger;
