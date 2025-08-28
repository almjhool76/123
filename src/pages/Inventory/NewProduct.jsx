import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../contexts/AppContext';
import { Plus, X } from 'lucide-react';
import Card from '../../components/UI/Card';
import Button from '../../components/UI/Button';
import Input from '../../components/UI/Input';
import Select from '../../components/UI/Select';

const NewProduct = () => {
  const navigate = useNavigate();
  const { actions } = useApp();
  
  const [product, setProduct] = useState({
    name: '',
    code: '',
    barcode: '',
    category: 'عام',
    unit: 'قطعة',
    costPrice: '',
    salePrice: '',
    stock: '',
    minStock: '',
    maxStock: '',
    status: 'نشط'
  });

  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProduct(prev => ({ ...prev, [name]: value }));
  };

  const validate = () => {
    const newErrors = {};
    if (!product.name) newErrors.name = 'اسم المنتج مطلوب';
    if (!product.code) newErrors.code = 'كود المنتج مطلوب';
    if (!product.salePrice || isNaN(product.salePrice) || product.salePrice <= 0) {
        newErrors.salePrice = 'سعر البيع يجب أن يكون رقمًا موجبًا';
    }
    if (!product.costPrice || isNaN(product.costPrice) || product.costPrice <= 0) {
        newErrors.costPrice = 'سعر التكلفة يجب أن يكون رقمًا موجبًا';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validate()) {
      actions.addProduct({
        id: Date.now(), // In a real app, ID would come from the backend
        ...product,
        costPrice: parseFloat(product.costPrice),
        salePrice: parseFloat(product.salePrice),
        stock: parseInt(product.stock) || 0,
        minStock: parseInt(product.minStock) || 0,
        maxStock: parseInt(product.maxStock) || 0,
        createdAt: new Date(),
      });
      navigate('/inventory/products');
    }
  };

  const unitOptions = [
    { value: 'قطعة', label: 'قطعة' },
    { value: 'كرتونة', label: 'كرتونة' },
    { value: 'صندوق', label: 'صندوق' },
    { value: 'كيلو', label: 'كيلو' },
    { value: 'جرام', label: 'جرام' },
    { value: 'متر', label: 'متر' },
    { value: 'لتر', label: 'لتر' },
  ];

  const categoryOptions = [
    { value: 'إلكترونيات', label: 'إلكترونيات' },
    { value: 'ملابس', label: 'ملابس' },
    { value: 'أغذية', label: 'أغذية' },
    { value: 'أدوات منزلية', label: 'أدوات منزلية' },
    { value: 'عام', label: 'عام' },
  ];

  const statusOptions = [
    { value: 'نشط', label: 'نشط' },
    { value: 'متوقف', label: 'متوقف' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">إضافة منتج جديد</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">أدخل بيانات المنتج الجديد في المخزون</p>
        </div>
      </div>

      <Card>
        <form onSubmit={handleSubmit}>
          <div className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input label="اسم المنتج" name="name" value={product.name} onChange={handleChange} error={errors.name} required />
              <Input label="كود المنتج" name="code" value={product.code} onChange={handleChange} error={errors.code} required />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input label="باركود" name="barcode" value={product.barcode} onChange={handleChange} />
              <Select label="الفئة" name="category" value={product.category} onChange={handleChange} options={categoryOptions} />
            </div>

            <hr className="border-gray-200 dark:border-gray-700" />

            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">التسعير</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input label="سعر التكلفة" name="costPrice" type="number" step="0.01" value={product.costPrice} onChange={handleChange} error={errors.costPrice} required />
              <Input label="سعر البيع" name="salePrice" type="number" step="0.01" value={product.salePrice} onChange={handleChange} error={errors.salePrice} required />
            </div>

            <hr className="border-gray-200 dark:border-gray-700" />

            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">المخزون</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Select label="الوحدة" name="unit" value={product.unit} onChange={handleChange} options={unitOptions} />
              <Input label="الرصيد الافتتاحي" name="stock" type="number" value={product.stock} onChange={handleChange} />
              <Input label="حد إعادة الطلب" name="minStock" type="number" value={product.minStock} onChange={handleChange} />
              <Input label="الحد الأقصى للمخزون" name="maxStock" type="number" value={product.maxStock} onChange={handleChange} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2">
                <Select label="حالة المنتج" name="status" value={product.status} onChange={handleChange} options={statusOptions} />
            </div>
          </div>

          <div className="p-6 bg-gray-50 dark:bg-gray-800/50 border-t border-gray-200 dark:border-gray-700 flex justify-end gap-3">
            <Button type="button" variant="ghost" onClick={() => navigate('/inventory/products')} className="gap-2">
              <X size={20} />
              إلغاء
            </Button>
            <Button type="submit" className="gap-2">
              <Plus size={20} />
              حفظ المنتج
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default NewProduct;
