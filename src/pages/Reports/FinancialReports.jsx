import React, { useMemo } from 'react';
import { useApp } from '../../contexts/AppContext';
import Card from '../../components/UI/Card';
import { TrendingUp, TrendingDown } from 'lucide-react';

const FinancialReports = () => {
    const { state } = useApp();

    const { 
        revenue, 
        cogs, 
        grossProfit, 
        expenses, 
        netProfit,
        revenueAccounts,
        cogsAccounts,
        expenseAccounts
    } = useMemo(() => {
        if (!state.accounts || state.accounts.length === 0) {
            return { 
                revenue: 0, 
                cogs: 0, 
                grossProfit: 0, 
                expenses: 0, 
                netProfit: 0,
                revenueAccounts: [],
                cogsAccounts: [],
                expenseAccounts: []
            };
        }

        const calculateTotalForType = (type) => {
            return state.accounts
                .filter(acc => acc.type === type)
                .reduce((sum, acc) => sum + (acc.balance || 0), 0);
        };
        
        const calculateTotalForCode = (codePrefix) => {
            return state.accounts
                .filter(acc => acc.code.startsWith(codePrefix))
                .reduce((sum, acc) => sum + (acc.balance || 0), 0);
        }

        const revenueTotal = calculateTotalForType('revenue');
        const cogsTotal = calculateTotalForCode('51'); // Cost of Goods Sold
        const grossProfit = revenueTotal - cogsTotal;
        const operatingExpensesTotal = calculateTotalForCode('52') + calculateTotalForCode('53'); // Operating Expenses
        const netProfit = grossProfit - operatingExpensesTotal;

        return {
            revenue: revenueTotal,
            cogs: cogsTotal,
            grossProfit,
            expenses: operatingExpensesTotal,
            netProfit,
            revenueAccounts: state.accounts.filter(acc => acc.type === 'revenue'),
            cogsAccounts: state.accounts.filter(acc => acc.code.startsWith('51')),
            expenseAccounts: state.accounts.filter(acc => acc.code.startsWith('52') || acc.code.startsWith('53')),
        };
    }, [state.accounts]);

    const renderAccountRow = (account, level = 0, isSub = false) => (
        <div key={account.id} className={`flex justify-between py-2 px-4 ${isSub ? 'text-sm' : ''}`}>
            <span style={{ paddingRight: `${level * 20}px` }}>{account.name}</span>
            <span>{(account.balance || 0).toLocaleString('ar-LY', { style: 'currency', currency: 'LYD' })}</span>
        </div>
    );

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">التقارير المالية</h1>
                    <p className="text-gray-600 dark:text-gray-400 mt-2">قائمة الدخل (الأرباح والخسائر)</p>
                </div>
            </div>

            <Card className="p-6">
                <h2 className="text-2xl font-bold text-center mb-2">قائمة الدخل</h2>
                <p className="text-center text-gray-500 dark:text-gray-400 mb-6">للفترة المنتهية في {new Date().toLocaleDateString('ar-LY')}</p>
                
                <div className="max-w-4xl mx-auto space-y-2">
                    {/* Revenues */}
                    <div className="font-bold text-lg py-2">الإيرادات</div>
                    {revenueAccounts.map(acc => renderAccountRow(acc, 1, true))}
                    <div className="flex justify-between py-2 px-4 font-semibold bg-gray-100 dark:bg-gray-700/50 rounded">
                        <span>إجمالي الإيرادات</span>
                        <span>{revenue.toLocaleString('ar-LY', { style: 'currency', currency: 'LYD' })}</span>
                    </div>

                    {/* COGS */}
                    <div className="font-bold text-lg py-2 mt-4">تكلفة البضاعة المباعة</div>
                    {cogsAccounts.map(acc => renderAccountRow(acc, 1, true))}
                    <div className="flex justify-between py-2 px-4 font-semibold bg-gray-100 dark:bg-gray-700/50 rounded">
                        <span>إجمالي تكلفة البضاعة المباعة</span>
                        <span>({cogs.toLocaleString('ar-LY', { style: 'currency', currency: 'LYD' })})</span>
                    </div>

                    {/* Gross Profit */}
                    <div className="flex justify-between py-3 px-4 font-bold text-xl bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 rounded my-4">
                        <span>مجمل الربح</span>
                        <span>{grossProfit.toLocaleString('ar-LY', { style: 'currency', currency: 'LYD' })}</span>
                    </div>

                    {/* Expenses */}
                    <div className="font-bold text-lg py-2 mt-4">المصروفات التشغيلية</div>
                    {expenseAccounts.map(acc => renderAccountRow(acc, 1, true))}
                    <div className="flex justify-between py-2 px-4 font-semibold bg-gray-100 dark:bg-gray-700/50 rounded">
                        <span>إجمالي المصروفات التشغيلية</span>
                        <span>({expenses.toLocaleString('ar-LY', { style: 'currency', currency: 'LYD' })})</span>
                    </div>

                    {/* Net Profit */}
                    <div className={`flex justify-between py-4 px-4 font-bold text-2xl rounded mt-6 ${
                        netProfit >= 0 
                        ? 'bg-success-100 dark:bg-success-900/30 text-success-800 dark:text-success-300' 
                        : 'bg-danger-100 dark:bg-danger-900/30 text-danger-800 dark:text-danger-300'
                    }`}>
                        <div className="flex items-center gap-2">
                            {netProfit >= 0 ? <TrendingUp /> : <TrendingDown />}
                            <span>صافي {netProfit >= 0 ? 'الربح' : 'الخسارة'}</span>
                        </div>
                        <span>{Math.abs(netProfit).toLocaleString('ar-LY', { style: 'currency', currency: 'LYD' })}</span>
                    </div>
                </div>
            </Card>
        </div>
    );
};

export default FinancialReports;
