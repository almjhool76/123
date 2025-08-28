import React, { useMemo } from 'react';
import { useApp } from '../../contexts/AppContext';
import Card from '../../components/UI/Card';
import { ShoppingCart, FileText, DollarSign, Building2 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { format, subMonths } from 'date-fns';

const PurchaseReports = () => {
    const { state } = useApp();

    const purchaseData = useMemo(() => {
        if (!state.purchases || state.purchases.length === 0) {
            return {
                totalValue: 0,
                totalInvoices: 0,
                avgValue: 0,
                totalSuppliers: 0,
                monthlyPurchases: [],
                purchasesBySupplier: [],
                supplierDetails: []
            };
        }

        const totalValue = state.purchases.reduce((sum, p) => sum + p.total, 0);
        const totalInvoices = state.purchases.length;
        const avgValue = totalValue / totalInvoices;
        const totalSuppliers = state.suppliers.length;

        const monthlyPurchases = Array.from({ length: 6 }).map((_, i) => {
            const date = subMonths(new Date(), 5 - i);
            const monthKey = format(date, 'yyyy-MM');
            const monthName = format(date, 'MMMM');
            return {
                name: monthName,
                value: state.purchases
                    .filter(p => format(new Date(p.date), 'yyyy-MM') === monthKey)
                    .reduce((sum, p) => sum + p.total, 0)
            };
        });

        const purchasesBySupplier = state.purchases.reduce((acc, p) => {
            const supplierName = state.suppliers.find(s => s.id === p.supplierId)?.name || 'غير معروف';
            if (!acc[supplierName]) {
                acc[supplierName] = { value: 0, count: 0 };
            }
            acc[supplierName].value += p.total;
            acc[supplierName].count += 1;
            return acc;
        }, {});

        const purchasesBySupplierChartData = Object.keys(purchasesBySupplier).map(name => ({
            name,
            value: purchasesBySupplier[name].value
        })).sort((a, b) => b.value - a.value).slice(0, 5); // Top 5

        const supplierDetails = Object.keys(purchasesBySupplier).map(name => ({
            name,
            totalValue: purchasesBySupplier[name].value,
            invoiceCount: purchasesBySupplier[name].count,
        })).sort((a, b) => b.totalValue - a.totalValue);

        return {
            totalValue,
            totalInvoices,
            avgValue,
            totalSuppliers,
            monthlyPurchases,
            purchasesBySupplier: purchasesBySupplierChartData,
            supplierDetails
        };
    }, [state.purchases, state.suppliers]);

    const PIE_COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">تقارير المشتريات</h1>
                <p className="text-gray-600 dark:text-gray-400 mt-2">تحليل شامل لعمليات الشراء والموردين</p>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card className="p-6">
                    <DollarSign className="w-8 h-8 text-primary-500 mb-2" />
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">إجمالي قيمة المشتريات</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">{purchaseData.totalValue.toLocaleString('ar-LY', { style: 'currency', currency: 'LYD' })}</p>
                </Card>
                <Card className="p-6">
                    <FileText className="w-8 h-8 text-success-500 mb-2" />
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">عدد فواتير الشراء</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">{purchaseData.totalInvoices}</p>
                </Card>
                <Card className="p-6">
                    <ShoppingCart className="w-8 h-8 text-warning-500 mb-2" />
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">متوسط قيمة الفاتورة</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">{purchaseData.avgValue.toLocaleString('ar-LY', { style: 'currency', currency: 'LYD' })}</p>
                </Card>
                <Card className="p-6">
                    <Building2 className="w-8 h-8 text-danger-500 mb-2" />
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">عدد الموردين</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">{purchaseData.totalSuppliers}</p>
                </Card>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card className="p-6">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">المشتريات الشهرية (آخر 6 أشهر)</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={purchaseData.monthlyPurchases}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="name" />
                            <YAxis />
                            <Tooltip formatter={(value) => value.toLocaleString('ar-LY', { style: 'currency', currency: 'LYD' })} />
                            <Bar dataKey="value" fill="#3b82f6" name="قيمة المشتريات" />
                        </BarChart>
                    </ResponsiveContainer>
                </Card>
                <Card className="p-6">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">أفضل الموردين حسب قيمة الشراء</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                            <Pie data={purchaseData.purchasesBySupplier} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>
                                {purchaseData.purchasesBySupplier.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip formatter={(value) => value.toLocaleString('ar-LY', { style: 'currency', currency: 'LYD' })} />
                        </PieChart>
                    </ResponsiveContainer>
                </Card>
            </div>

            {/* Detailed Purchases by Supplier Report */}
            <Card>
                <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white">تقرير المشتريات حسب المورد</h2>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50 dark:bg-gray-700">
                            <tr>
                                <th className="text-right py-3 px-6 font-medium text-gray-900 dark:text-white">المورد</th>
                                <th className="text-right py-3 px-6 font-medium text-gray-900 dark:text-white">عدد الفواتير</th>
                                <th className="text-right py-3 px-6 font-medium text-gray-900 dark:text-white">إجمالي قيمة المشتريات</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                            {purchaseData.supplierDetails.map(supplier => (
                                <tr key={supplier.name} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                                    <td className="py-4 px-6 font-medium text-gray-900 dark:text-white">{supplier.name}</td>
                                    <td className="py-4 px-6">{supplier.invoiceCount}</td>
                                    <td className="py-4 px-6 font-semibold">{supplier.totalValue.toLocaleString('ar-LY', { style: 'currency', currency: 'LYD' })}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {purchaseData.supplierDetails.length === 0 && (
                        <div className="text-center py-12">
                            <p className="text-gray-500 dark:text-gray-400">لا توجد بيانات مشتريات لعرضها.</p>
                        </div>
                    )}
                </div>
            </Card>
        </div>
    );
};

export default PurchaseReports;
