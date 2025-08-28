import React, { useState, useMemo } from 'react';
import { Plus, X, Save, FileText, CheckCircle, AlertTriangle } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import Card from '../../components/UI/Card';
import Button from '../../components/UI/Button';
import Input from '../../components/UI/Input';
import { format } from 'date-fns';

const InventoryCount = () => {
  const { state } = useApp();
  const [isCounting, setIsCounting] = useState(false);
  const [countedItems, setCountedItems] = useState({});

  const handleCountChange = (productId, value) => {
    setCountedItems(prev => ({
      ...prev,
      [productId]: value,
    }));
  };

  const startNewCount = () => {
    setCountedItems({});
    setIsCounting(true);
  };

  const cancelCount = () => {
    setIsCounting(false);
  };

  const saveCount = () => {
    // In a real app, this would dispatch an action to save the count
    // and generate inventory adjustment movements.
    alert('تم حفظ الجرد بنجاح! (محاكاة)');
    setIsCounting(false);
  };

  const countStats = useMemo(() => {
    const totalItems = state.products.length;
    const itemsCounted = Object.keys(countedItems).filter(key => countedItems[key] !== '' && countedItems[key] !== null).length;
    const discrepancies = Object.keys(countedItems).reduce((acc, productId) => {
      const product = state.products.find(p => p.id === parseInt(productId));
      const physicalCount = parseInt(countedItems[productId], 10);
      if (product && !isNaN(physicalCount) && product.stock !== physicalCount) {
        return acc + 1;
      }
      return acc;
    }, 0);

    return { totalItems, itemsCounted, discrepancies };
  }, [countedItems, state.products]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'مكتمل': return 'bg-success-100 text-success-800 dark:bg-success-900/20 dark:text-success-400';
      case 'ملغي': return 'bg-danger-100 text-danger-800 dark:bg-danger-900/20 dark:text-danger-400';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (isCounting) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">جرد مخزون جديد</h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">أدخل الكميات الفعلية للأصناف في المخزون</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="p-4">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">إجمالي الأصناف</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{countStats.totalItems}</p>
            </Card>
            <Card className="p-4">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">أصناف تم جردها</p>
                <p className="text-2xl font-bold text-primary-600">{countStats.itemsCounted}</p>
            </Card>
            <Card className="p-4">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">الفروقات</p>
                <p className="text-2xl font-bold text-danger-600">{countStats.discrepancies}</p>
            </Card>
        </div>

        <Card>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-700">
                <tr>
                  <th className="text-right py-3 px-6 font-medium text-gray-900 dark:text-white">الصنف</th>
                  <th className="text-right py-3 px-6 font-medium text-gray-900 dark:text-white">الوحدة</th>
                  <th className="text-right py-3 px-6 font-medium text-gray-900 dark:text-white">الرصيد الدفتري</th>
                  <th className="text-center py-3 px-6 font-medium text-gray-900 dark:text-white">الرصيد الفعلي</th>
                  <th className="text-right py-3 px-6 font-medium text-gray-900 dark:text-white">الفرق</th>
                  <th className="text-right py-3 px-6 font-medium text-gray-900 dark:text-white">ملاحظات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {state.products.map(product => {
                  const physicalCount = countedItems[product.id];
                  const variance = physicalCount !== '' && physicalCount !== undefined ? parseInt(physicalCount, 10) - product.stock : null;
                  return (
                    <tr key={product.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                      <td className="py-4 px-6">
                        <div className="font-medium text-gray-900 dark:text-white">{product.name}</div>
                        <div className="text-sm text-gray-500 dark:text-gray-400">{product.code}</div>
                      </td>
                      <td className="py-4 px-6">{product.unit}</td>
                      <td className="py-4 px-6">{product.stock}</td>
                      <td className="py-4 px-6 w-40">
                        <Input
                          type="number"
                          className="text-center"
                          value={physicalCount || ''}
                          onChange={(e) => handleCountChange(product.id, e.target.value)}
                        />
                      </td>
                      <td className={`py-4 px-6 font-bold ${
                        variance === null ? '' : variance > 0 ? 'text-success-600' : variance < 0 ? 'text-danger-600' : 'text-gray-500'
                      }`}>
                        {variance !== null ? (variance > 0 ? `+${variance}` : variance) : '-'}
                      </td>
                      <td className="py-4 px-6 w-64">
                        <Input type="text" placeholder="إضافة ملاحظة..." />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>

        <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={cancelCount} className="gap-2">
                <X size={20} />
                إلغاء
            </Button>
            <Button onClick={saveCount} className="gap-2">
                <Save size={20} />
                حفظ الجرد
            </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">جرد المخزون</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">مراجعة سجلات الجرد وبدء عملية جرد جديدة</p>
        </div>
        <Button onClick={startNewCount} className="gap-2">
          <Plus size={20} />
          بدء جرد جديد
        </Button>
      </div>

      <Card>
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">سجل الجرد</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="text-right py-3 px-6 font-medium text-gray-900 dark:text-white">رقم المرجع</th>
                <th className="text-right py-3 px-6 font-medium text-gray-900 dark:text-white">التاريخ</th>
                <th className="text-right py-3 px-6 font-medium text-gray-900 dark:text-white">تم بواسطة</th>
                <th className="text-right py-3 px-6 font-medium text-gray-900 dark:text-white">الحالة</th>
                <th className="text-right py-3 px-6 font-medium text-gray-900 dark:text-white">الأصناف</th>
                <th className="text-right py-3 px-6 font-medium text-gray-900 dark:text-white">الفروقات</th>
                <th className="text-right py-3 px-6 font-medium text-gray-900 dark:text-white">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {state.inventoryCounts.map(count => (
                <tr key={count.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                  <td className="py-4 px-6 font-medium text-primary-600 dark:text-primary-400">{count.reference}</td>
                  <td className="py-4 px-6">{format(new Date(count.date), 'yyyy/MM/dd')}</td>
                  <td className="py-4 px-6">{count.countedBy}</td>
                  <td className="py-4 px-6">
                    <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(count.status)}`}>
                        {count.status}
                    </span>
                  </td>
                  <td className="py-4 px-6">{count.itemsCounted}</td>
                  <td className={`py-4 px-6 font-bold ${count.varianceCount > 0 ? 'text-danger-600' : 'text-gray-500'}`}>
                    {count.varianceCount}
                  </td>
                  <td className="py-4 px-6">
                    <Button variant="ghost" size="sm" className="gap-1">
                      <FileText size={16} />
                      عرض التفاصيل
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

export default InventoryCount;
