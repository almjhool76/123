import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../contexts/AppContext';
import Card from '../../components/UI/Card';
import Button from '../../components/UI/Button';
import { Landmark, Plus, FileText, ArrowRightLeft } from 'lucide-react';
import { format } from 'date-fns';

const BankAccounts = () => {
    const { state } = useApp();
    const navigate = useNavigate();

    const bankAccounts = useMemo(() => {
        return state.accounts?.filter(acc => acc.subType === 'bank') || [];
    }, [state.accounts]);

    const totalBankBalance = useMemo(() => {
        return bankAccounts.reduce((sum, acc) => sum + (acc.balance || 0), 0);
    }, [bankAccounts]);

    const getLastTransaction = (accountId) => {
        const transactions = state.transactions
            ?.filter(t => t.accountId === accountId)
            .sort((a, b) => new Date(b.date) - new Date(a.date));
        return transactions?.[0];
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">حسابات البنوك</h1>
                    <p className="text-gray-600 dark:text-gray-400 mt-2">إدارة جميع الحسابات البنكية للمؤسسة</p>
                </div>
                <Button className="gap-2">
                    <Plus size={20} />
                    إضافة حساب بنكي
                </Button>
            </div>

            <Card className="p-6 bg-success-50 dark:bg-success-900/20">
                <div className="flex items-center gap-4">
                    <div className="p-3 rounded-full bg-success-500">
                        <Landmark className="w-8 h-8 text-white" />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-gray-600 dark:text-gray-400">إجمالي الأرصدة البنكية</p>
                        <p className="text-3xl font-bold text-gray-900 dark:text-white">{totalBankBalance.toLocaleString('ar-LY', { style: 'currency', currency: 'LYD' })}</p>
                    </div>
                </div>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {bankAccounts.map(account => {
                    const lastTx = getLastTransaction(account.id);
                    return (
                        <Card key={account.id} className="p-6 flex flex-col justify-between">
                            <div>
                                <div className="flex items-center gap-3 mb-4">
                                    <div className="p-2 bg-gray-100 dark:bg-gray-700 rounded-lg">
                                        <Landmark className="w-6 h-6 text-success-600 dark:text-success-400" />
                                    </div>
                                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{account.name}</h3>
                                </div>
                                <p className="text-3xl font-bold text-center my-4 text-gray-800 dark:text-white">
                                    {account.balance.toLocaleString('ar-LY', { style: 'currency', currency: 'LYD' })}
                                </p>
                                {lastTx && (
                                    <div className="text-sm text-gray-500 dark:text-gray-400 border-t border-gray-200 dark:border-gray-700 pt-3">
                                        <p>آخر حركة: {format(new Date(lastTx.date), 'yyyy/MM/dd')}</p>
                                        <p className="truncate">{lastTx.description}</p>
                                    </div>
                                )}
                            </div>
                            <div className="mt-6 flex gap-2">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="w-full gap-2"
                                    onClick={() => navigate(`/accounting/ledger?accountId=${account.id}`)}
                                >
                                    <FileText size={16} />
                                    كشف حساب
                                </Button>
                                <Button variant="ghost" size="sm" className="w-full gap-2">
                                    <ArrowRightLeft size={16} />
                                    تحويل
                                </Button>
                            </div>
                        </Card>
                    );
                })}
            </div>
        </div>
    );
};

export default BankAccounts;
