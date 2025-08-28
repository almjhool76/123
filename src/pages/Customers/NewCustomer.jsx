import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../contexts/AppContext';
import { Plus, X } from 'lucide-react';
import Card from '../../components/UI/Card';
import Button from '../../components/UI/Button';
import Input from '../../components/UI/Input';
import Select from '../../components/UI/Select';

const NewCustomer = () => {
  const navigate = useNavigate();
  const { actions } = useApp();
  
  const [customer, setCustomer] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    status: 'نشط',
    type: 'عميل عادي',
  });

  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setCustomer(prev => ({ ...prev, [name]: value }));
  };

  const validate = () => {
    const newErrors = {};
    if (!customer.name) newErrors.name = 'اسم العميل مطلوب';
    if (customer.email && !/\S+@\S+\.\S+/.test(customer.email)) {
        newErrors.email = 'البريد الإلكتروني غير صالح';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validate()) {
      actions.addCustomer({
        id: Date.now(), // In a real app, ID would come from the backend
        ...customer,
        balance: 0,
        createdAt: new Date(),
      });
      navigate('/customers/list');
    }
  };

  const statusOptions = [
    { value: 'نشط', label: 'نشط' },
    { value: 'متوقف', label: 'متوقف' },
    { value: 'محظور', label: 'محظور' },
  ];

  const typeOptions = [
    { value: 'عميل عادي', label: 'عميل عادي' },
    { value: 'عميل vip', label: 'عميل VIP' },
    { value: 'عميل بالجملة', label: 'عميل بالجملة' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">إضافة عميل جديد</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">أدخل بيانات العميل الجديد</p>
        </div>
      </div>

      <Card>
        <form onSubmit={handleSubmit}>
          <div className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input label="اسم العميل" name="name" value={customer.name} onChange={handleChange} error={errors.name} required />
              <Input label="الهاتف" name="phone" value={customer.phone} onChange={handleChange} />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input label="البريد الإلكتروني" name="email" type="email" value={customer.email} onChange={handleChange} error={errors.email} />
              <Input label="العنوان" name="address" value={customer.address} onChange={handleChange} />
            </div>

            <hr className="border-gray-200 dark:border-gray-700" />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Select label="حالة العميل" name="status" value={customer.status} onChange={handleChange} options={statusOptions} />
              <Select label="نوع العميل" name="type" value={customer.type} onChange={handleChange} options={typeOptions} />
            </div>
          </div>

          <div className="p-6 bg-gray-50 dark:bg-gray-800/50 border-t border-gray-200 dark:border-gray-700 flex justify-end gap-3">
            <Button type="button" variant="ghost" onClick={() => navigate('/customers/list')} className="gap-2">
              <X size={20} />
              إلغاء
            </Button>
            <Button type="submit" className="gap-2">
              <Plus size={20} />
              حفظ العميل
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default NewCustomer;
