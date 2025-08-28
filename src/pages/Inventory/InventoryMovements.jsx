import React, { useState, useMemo } from 'react';
import { Search, Filter, Download, Package } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import Card from '../../components/UI/Card';
import Button from '../../components/UI/Button';
import Input from '../../components/UI/Input';
import Select from '../../components/UI/Select';
import { format } from 'date-fns';

const InventoryMovements = () => {
  const { state } = useApp();
  const [filters, setFilters] = useState({
    searchTerm: '',
    productId: 'all',
    type: 'all',
    dateFrom: '',
    dateTo: '',
  });

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const filteredMovements = useMemo(() => {
    return state.inventoryMovements?.filter(movement => {
      const product = state.products.find(p => p.id === movement.productId);
      
      const matchesSearch = filters.searchTerm === '' ||
        product?.name.toLowerCase().includes(filters.searchTerm.toLowerCase()) ||
        product?.code.toLowerCase().includes(filters.searchTerm.toLowerCase()) ||
        movement.reference.toLowerCase().includes(filters.searchTerm.toLowerCase());

      const matchesProduct = filters.productId === 'all' || movement.productId === parseInt(filters.productId);
      const matchesType = filters.type === 'all' || movement.type === filters.type;
      
      const movementDate = new Date(movement.date);
      const matchesDateFrom = filters.dateFrom === '' || movementDate >= new Date(filters.dateFrom);
      const matchesDateTo = filters.dateTo === '' || movementDate <= new Date(filters.dateTo);

      return matchesSearch && matchesProduct && matchesType && matchesDateFrom && matchesDateTo;
    }) || [];
  }, [state.inventoryMovements, state.products, filters]);

  const getProductInfo = (productId) => {
    return state.products?.find(p => p.id === productId) || { name: 'غير معروف', code: 'N/A' };
  };

  const getTypeStyle = (type) => {
    switch (type) {
      case 'شراء':
      case 'مرتجع بيع':
        return 'bg-success-100 text-success-800 dark:bg-success-900/20 dark:text-success-400';
      case 'بيع':
      case 'مرتجع شراء':
        return 'bg-danger-100 text-danger-800 dark:bg-danger-900/20 dark:text-danger-400';
      case 'تعديل جرد':
        return 'bg-warning-100 text-warning-800 dark:bg-warning-900/20 dark:text-warning-400';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-700';
    }
  };

  const productOptions = [
    { value: 'all', label: 'جميع المنتجات' },
    ...(state.products?.map(p => ({ value: p.id, label: p.name })) || [])
  ];

  const typeOptions = [
    { value: 'all', label: 'جميع الحركات' },
    { value: 'بيع', label: 'بيع' },
    { value: 'شراء', label: 'شراء' },
    { value: 'مرتجع بيع', label: 'مرتجع بيع' },
    { value: 'مرتجع شراء', label: 'مرتجع شراء' },
    { value: 'تعديل جرد', label: 'تعديل جرد' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">حركات المخزون</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">سجل كامل لجميع حركات الأصناف</p>
        </div>
        <Button variant="outline" className="gap-2">
          <Download size={20} />
          تصدير
        </Button>
      </div>

      {/* Filters */}
      <Card className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <Input
            name="searchTerm"
            placeholder="البحث بالمنتج، الكود، أو المرجع..."
            value={filters.searchTerm}
            onChange={handleFilterChange}
          />
          <Select name="productId" value={filters.productId} onChange={handleFilterChange} options={productOptions} />
          <Select name="type" value={filters.type} onChange={handleFilterChange} options={typeOptions} />
          <Input name="dateFrom" type="date" value={filters.dateFrom} onChange={handleFilterChange} label="من تاريخ" />
          <Input name="dateTo" type="date" value={filters.dateTo} onChange={handleFilterChange} label="إلى تاريخ" />
        </div>
      </Card>

      {/* Movements Table */}
      <Card>
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            قائمة الحركات ({filteredMovements.length})
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="text-right py-3 px-6 font-medium text-gray-900 dark:text-white">التاريخ والوقت</th>
                <th className="text-right py-3 px-6 font-medium text-gray-900 dark:text-white">الصنف</th>
                <th className="text-right py-3 px-6 font-medium text-gray-900 dark:text-white">النوع</th>
                <th className="text-right py-3 px-6 font-medium text-gray-900 dark:text-white">الكمية</th>
                <th className="text-right py-3 px-6 font-medium text-gray-900 dark:text-white">الرصيد قبل</th>
                <th className="text-right py-3 px-6 font-medium text-gray-900 dark:text-white">الرصيد بعد</th>
                <th className="text-right py-3 px-6 font-medium text-gray-900 dark:text-white">المرجع</th>
                <th className="text-right py-3 px-6 font-medium text-gray-900 dark:text-white">ملاحظات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {filteredMovements.map((movement) => {
                const product = getProductInfo(movement.productId);
                return (
                  <tr key={movement.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                    <td className="py-4 px-6">
                      <div className="text-sm text-gray-900 dark:text-white">
                        {format(new Date(movement.date), 'yyyy/MM/dd')}
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        {format(new Date(movement.date), 'hh:mm a')}
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="font-medium text-gray-900 dark:text-white">{product.name}</div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">{product.code}</div>
                    </td>
                    <td className="py-4 px-6">
                      <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getTypeStyle(movement.type)}`}>
                        {movement.type}
                      </span>
                    </td>
                    <td className={`py-4 px-6 font-bold ${movement.quantity > 0 ? 'text-success-600' : 'text-danger-600'}`}>
                      {movement.quantity > 0 ? `+${movement.quantity}` : movement.quantity}
                    </td>
                    <td className="py-4 px-6 text-gray-700 dark:text-gray-300">{movement.balanceBefore}</td>
                    <td className="py-4 px-6 font-medium text-gray-900 dark:text-white">{movement.balanceAfter}</td>
                    <td className="py-4 px-6 text-blue-600 dark:text-blue-400 hover:underline cursor-pointer">
                      {movement.reference}
                    </td>
                    <td className="py-4 px-6 text-sm text-gray-500 dark:text-gray-400 max-w-xs truncate">{movement.notes}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {filteredMovements.length === 0 && (
            <div className="text-center py-12">
              <Package className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">لا توجد حركات</h3>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">لم يتم العثور على حركات مخزون تطابق معايير البحث.</p>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
};

export default InventoryMovements;
