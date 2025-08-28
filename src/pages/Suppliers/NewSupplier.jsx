import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../contexts/AppContext';
import { Plus, X } from 'lucide-react';
import Card from '../../components/UI/Card';
import Button from '../../components/UI/Button';
import Input from '../../components/UI/Input';
import Select from '../../components/UI/Select';

const NewSupplier = () => {
  const navigate = useNavigate();
  const { actions } = useApp();
  
  const [supplier, setSupplier] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    status: 'نشط',
    category: 'مورد محلي',
  });

  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setSupplier(prev => ({ ...prev, [name]: value }));
  };

  const validate = () => {
    const newErrors = {};
    if (!supplier.name) newErrors.name = 'اسم المورد مطلوب';
    if (supplier.email && !/\S+@\S+\.\S+/.test(supplier.email)) {
        newErrors.email = 'البريد الإلكتروني غير صالح';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validate()) {
      actions.addSupplier({
        id: Date.now(), // In a real app, ID would come from the backend
        ...supplier,
        balance: 0,
        createdAt: new Date(),
      });
      navigate('/suppliers/list');
    }
  };

  const statusOptions = [
    { value: 'نشط', label: 'نشط' },
    { value: 'متوقف', label: 'متوقف' },
  ];

  const categoryOptions = [
    { value: 'مورد محلي', label: 'مورد محلي' },
    { value: 'مورد دولي', label: 'مورد دولي' },
    { value: 'وكيل', label: 'وكيل' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">إضافة مورد جديد</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">أدخل بيانات المورد الجديد</p>
        </div>
      </div>

      <Card>
        <form onSubmit={handleSubmit}>
          <div className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input label="اسم المورد" name="name" value={supplier.name} onChange={handleChange} error={errors.name} required />
              <Input label="الهاتف" name="phone" value={supplier.phone} onChange={handleChange} />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input label="البريد الإلكتروني" name="email" type="email" value={supplier.email} onChange={handleChange} error={errors.email} />
              <Input label="العنوان" name="address" value={supplier.address} onChange={handleChange} />
            </div>

            <hr className="border-gray-200 dark:border-gray-700" />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Select label="حالة المورد" name="status" value={supplier.status} onChange={handleChange} options={statusOptions} />
              <Select label="فئة المورد" name="category" value={supplier.category} onChange={handleChange} options={categoryOptions} />
            </div>
          </div>

          <div className="p-6 bg-gray-50 dark:bg-gray-800/50 border-t border-gray-200 dark:border-gray-700 flex justify-end gap-3">
            <Button type="button" variant="ghost" onClick={() => navigate('/suppliers/list')} className="gap-2">
              <X size={20} />
              إلغاء
            </Button>
            <Button type="submit" className="gap-2">
              <Plus size={20} />
              حفظ المورد
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default NewSupplier;
