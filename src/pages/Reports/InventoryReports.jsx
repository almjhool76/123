import React, { useState, useMemo } from 'react';
import { useApp } from '../../contexts/AppContext';
import Card from '../../components/UI/Card';
import Input from '../../components/UI/Input';
import { Package, AlertTriangle, XCircle, DollarSign, CheckCircle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const InventoryReports = () => {
    const { state } = useApp();
    const [searchTerm, setSearchTerm] = useState('');

    const inventoryData = useMemo(() => {
        if (!state.products || state.products.length === 0) {
            return {
                totalValue: 0,
                totalSKUs: 0,
                lowStockItems: 0,
                outOfStockItems: 0,
                valueByCategory: [],
                stockStatusData: [],
                allProducts: []
            };
        }

        const totalValue = state.products.reduce((sum, p) => sum + (p.stock * p.costPrice), 0);
        const totalSKUs = state.products.length;
        const lowStockItems = state.products.filter(p => p.stock > 0 && p.stock <= p.minStock).length;
        const outOfStockItems = state.products.filter(p => p.stock === 0).length;

        const valueByCategory = state.products.reduce((acc, p) => {
            const value = p.stock * p.costPrice;
            if (!acc[p.category]) {
                acc[p.category] = 0;
            }
            acc[p.category] += value;
            return acc;
        }, {});

        const valueByCategoryChartData = Object.keys(valueByCategory).map(category => ({
            name: category,
            value: valueByCategory[category]
        })).sort((a, b) => b.value - a.value);

        const stockStatusData = [
            { name: 'متوفر', value: totalSKUs - lowStockItems - outOfStockItems, color: '#22c55e' },
            { name: 'مخزون منخفض', value: lowStockItems, color: '#f59e0b' },
            { name: 'نفد المخزون', value: outOfStockItems, color: '#ef4444' },
        ];

        return {
            totalValue,
            totalSKUs,
            lowStockItems,
            outOfStockItems,
            valueByCategory: valueByCategoryChartData,
            stockStatusData,
            allProducts: state.products
        };
    }, [state.products]);

    const filteredProducts = useMemo(() => {
        if (!searchTerm) return inventoryData.allProducts;
        return inventoryData.allProducts.filter(p =>
            p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            p.code.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [searchTerm, inventoryData.allProducts]);

    const getStockStatus = (product) => {
        if (product.stock <= 0) return { text: 'نفد المخزون', color: 'text-danger-600' };
        if (product.stock <= product.minStock) return { text: 'مخزون منخفض', color: 'text-warning-600' };
        return { text: 'متوفر', color: 'text-success-600' };
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">تقارير المخزون</h1>
                <p className="text-gray-600 dark:text-gray-400 mt-2">نظرة تحليلية على حالة وقيمة المخزون</p>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card className="p-6">
                    <DollarSign className="w-8 h-8 text-primary-500 mb-2" />
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">قيمة المخزون (بالتكلفة)</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">{inventoryData.totalValue.toLocaleString('ar-LY', { style: 'currency', currency: 'LYD' })}</p>
                </Card>
                <Card className="p-6">
                    <Package className="w-8 h-8 text-success-500 mb-2" />
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">إجمالي الأصناف (SKUs)</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">{inventoryData.totalSKUs}</p>
                </Card>
                <Card className="p-6">
                    <AlertTriangle className="w-8 h-8 text-warning-500 mb-2" />
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">أصناف مخزونها منخفض</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">{inventoryData.lowStockItems}</p>
                </Card>
                <Card className="p-6">
                    <XCircle className="w-8 h-8 text-danger-500 mb-2" />
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">أصناف نافدة</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">{inventoryData.outOfStockItems}</p>
                </Card>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card className="p-6">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">قيمة المخزون حسب الفئة</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={inventoryData.valueByCategory} layout="vertical">
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis type="number" />
                            <YAxis type="category" dataKey="name" width={80} />
                            <Tooltip formatter={(value) => value.toLocaleString('ar-LY', { style: 'currency', currency: 'LYD' })} />
                            <Bar dataKey="value" fill="#3b82f6" name="القيمة" />
                        </BarChart>
                    </ResponsiveContainer>
                </Card>
                <Card className="p-6">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">توزيع حالة المخزون</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                            <Pie data={inventoryData.stockStatusData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>
                                {inventoryData.stockStatusData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                ))}
                            </Pie>
                            <Tooltip />
                        </PieChart>
                    </ResponsiveContainer>
                </Card>
            </div>

            {/* Detailed Stock Report */}
            <Card>
                <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">تقرير المخزون التفصيلي</h2>
                        <div className="w-full max-w-sm">
                            <Input placeholder="بحث بالاسم أو الكود..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
                        </div>
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50 dark:bg-gray-700">
                            <tr>
                                <th className="text-right py-3 px-6 font-medium text-gray-900 dark:text-white">الصنف</th>
                                <th className="text-right py-3 px-6 font-medium text-gray-900 dark:text-white">الفئة</th>
                                <th className="text-right py-3 px-6 font-medium text-gray-900 dark:text-white">الكمية الحالية</th>
                                <th className="text-right py-3 px-6 font-medium text-gray-900 dark:text-white">قيمة المخزون (تكلفة)</th>
                                <th className="text-right py-3 px-6 font-medium text-gray-900 dark:text-white">قيمة المخزون (بيع)</th>
                                <th className="text-right py-3 px-6 font-medium text-gray-900 dark:text-white">حالة المخزون</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                            {filteredProducts.map(product => {
                                const stockStatus = getStockStatus(product);
                                return (
                                    <tr key={product.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                                        <td className="py-4 px-6">
                                            <div className="font-medium text-gray-900 dark:text-white">{product.name}</div>
                                            <div className="text-sm text-gray-500 dark:text-gray-400">{product.code}</div>
                                        </td>
                                        <td className="py-4 px-6">{product.category}</td>
                                        <td className="py-4 px-6">{product.stock} {product.unit}</td>
                                        <td className="py-4 px-6">{(product.stock * product.costPrice).toLocaleString('ar-LY', { style: 'currency', currency: 'LYD' })}</td>
                                        <td className="py-4 px-6">{(product.stock * product.salePrice).toLocaleString('ar-LY', { style: 'currency', currency: 'LYD' })}</td>
                                        <td className={`py-4 px-6 font-medium ${stockStatus.color}`}>{stockStatus.text}</td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                    {filteredProducts.length === 0 && (
                        <div className="text-center py-12">
                            <p className="text-gray-500 dark:text-gray-400">لا توجد منتجات مطابقة للبحث.</p>
                        </div>
                    )}
                </div>
            </Card>
        </div>
    );
};

export default InventoryReports;
