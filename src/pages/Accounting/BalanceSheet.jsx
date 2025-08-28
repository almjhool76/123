import React, { useMemo } from 'react';
import { useApp } from '../../contexts/AppContext';
import Card from '../../components/UI/Card';
import { Scale } from 'lucide-react';

const BalanceSheet = () => {
    const { state } = useApp();

    const { assets, liabilities, equity, totals } = useMemo(() => {
        if (!state.accounts || state.accounts.length === 0) {
            return { assets: [], liabilities: [], equity: [], totals: { assets: 0, liabilities: 0, equity: 0 } };
        }

        // Create a mutable map of accounts with children arrays
        const accountsById = new Map(state.accounts.map(acc => [acc.id, { ...acc, children: [], totalBalance: 0 }]));

        const buildTree = () => {
            const tree = [];
            accountsById.forEach(node => {
                if (node.parent && accountsById.has(node.parent)) {
                    accountsById.get(node.parent).children.push(node);
                } else {
                    tree.push(node);
                }
            });
            return tree;
        };

        const calculateTotalsRecursively = (accountNode) => {
            if (!accountNode.children || accountNode.children.length === 0) {
                // Leaf node
                accountNode.totalBalance = accountNode.balance || 0;
            } else {
                // Parent node: sum of children's totals
                accountNode.totalBalance = accountNode.children.reduce((sum, child) => sum + calculateTotalsRecursively(child), 0);
            }
            return accountNode.totalBalance;
        };

        const tree = buildTree();
        
        // Run the recursive calculation for each root of the tree
        tree.forEach(rootAcc => {
            calculateTotalsRecursively(rootAcc);
        });

        const assetsTree = tree.filter(acc => acc.type === 'assets');
        const liabilitiesTree = tree.filter(acc => acc.type === 'liabilities');
        const equityTree = tree.filter(acc => acc.type === 'equity');

        const totalAssets = assetsTree.reduce((sum, acc) => sum + acc.totalBalance, 0);
        const totalLiabilities = liabilitiesTree.reduce((sum, acc) => sum + acc.totalBalance, 0);
        const totalEquity = equityTree.reduce((sum, acc) => sum + acc.totalBalance, 0);

        return {
            assets: assetsTree,
            liabilities: liabilitiesTree,
            equity: equityTree,
            totals: {
                assets: totalAssets,
                liabilities: totalLiabilities,
                equity: totalEquity,
            }
        };
    }, [state.accounts]);

    const renderAccountRow = (account, level = 0) => (
        <React.Fragment key={account.id}>
            <div className={`flex justify-between py-2 px-4 ${level === 0 ? 'font-bold bg-gray-100 dark:bg-gray-700' : ''}`}>
                <span style={{ paddingRight: `${level * 20}px` }}>{account.name}</span>
                {/* Now account.totalBalance is always a number */}
                <span>{(account.totalBalance).toLocaleString('ar-LY', { style: 'currency', currency: 'LYD' })}</span>
            </div>
            {account.children.map(child => renderAccountRow(child, level + 1))}
        </React.Fragment>
    );

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">الميزانية العمومية</h1>
                    <p className="text-gray-600 dark:text-gray-400 mt-2">المركز المالي للمؤسسة كما في {new Date().toLocaleDateString('ar-LY')}</p>
                </div>
            </div>

            <Card className="p-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Assets */}
                    <div className="space-y-4">
                        <h2 className="text-xl font-bold text-center border-b-2 pb-2 border-primary-500">الأصول</h2>
                        {assets.map(acc => renderAccountRow(acc))}
                        <div className="flex justify-between py-2 px-4 font-bold text-lg bg-gray-200 dark:bg-gray-600 rounded-b-lg">
                            <span>إجمالي الأصول</span>
                            <span>{totals.assets.toLocaleString('ar-LY', { style: 'currency', currency: 'LYD' })}</span>
                        </div>
                    </div>

                    {/* Liabilities & Equity */}
                    <div className="space-y-4">
                        <h2 className="text-xl font-bold text-center border-b-2 pb-2 border-danger-500">الخصوم وحقوق الملكية</h2>
                        {liabilities.map(acc => renderAccountRow(acc))}
                        <div className="flex justify-between py-2 px-4 font-bold bg-gray-100 dark:bg-gray-700">
                            <span>إجمالي الخصوم</span>
                            <span>{totals.liabilities.toLocaleString('ar-LY', { style: 'currency', currency: 'LYD' })}</span>
                        </div>
                        
                        <div className="pt-4">
                            {equity.map(acc => renderAccountRow(acc))}
                            <div className="flex justify-between py-2 px-4 font-bold bg-gray-100 dark:bg-gray-700">
                                <span>إجمالي حقوق الملكية</span>
                                <span>{totals.equity.toLocaleString('ar-LY', { style: 'currency', currency: 'LYD' })}</span>
                            </div>
                        </div>

                        <div className="flex justify-between py-2 px-4 font-bold text-lg bg-gray-200 dark:bg-gray-600 rounded-b-lg">
                            <span>إجمالي الخصوم وحقوق الملكية</span>
                            <span>{(totals.liabilities + totals.equity).toLocaleString('ar-LY', { style: 'currency', currency: 'LYD' })}</span>
                        </div>
                    </div>
                </div>
            </Card>

            <Card className={`p-6 flex items-center justify-center gap-4 text-xl font-bold ${totals.assets === (totals.liabilities + totals.equity) ? 'bg-success-100 dark:bg-success-900/20 text-success-700 dark:text-success-300' : 'bg-danger-100 dark:bg-danger-900/20 text-danger-700 dark:text-danger-300'}`}>
                <Scale size={32} />
                <span>
                    {totals.assets === (totals.liabilities + totals.equity)
                        ? 'الميزانية متوازنة'
                        : 'الميزانية غير متوازنة'}
                </span>
            </Card>
        </div>
    );
};

export default BalanceSheet;
