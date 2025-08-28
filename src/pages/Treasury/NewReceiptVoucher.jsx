import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../contexts/AppContext';
import { Plus, X, Save } from 'lucide-react';
import Card from '../../components/UI/Card';
import Button from '../../components/UI/Button';
import Input from '../../components/UI/Input';
import Select from '../../components/UI/Select';
import { format } from 'date-fns';

const NewReceiptVoucher = () => {
    const navigate = useNavigate();
    const { state, actions } = useApp();
    
    const [voucher, setVoucher] = useState({
        date: format(new Date(), 'yyyy-MM-dd'),
        payerType: 'customer',
        payerId: '',
        amount: '',
        paymentAccountId: '',
        description: '',
    });
    const [errors, setErrors] = useState({});

    const paymentMethodOptions = useMemo(() => {
        return state.accounts
            .filter(acc => acc.subType === 'cash' || acc.subType === 'bank')
            .map(acc => ({ value: acc.id, label: acc.name }));
    }, [state.accounts]);

    const payerOptions = useMemo(() => {
        if (voucher.payerType === 'customer') {
            return state.customers.map(c => ({ value: c.id, label: c.name }));
        }
        // For 'general_account', list all accounts except cash/bank
        const parentAccountIds = new Set(state.accounts.map(acc => acc.parent).filter(p => p !== null));
        return state.accounts
            .filter(acc => !parentAccountIds.has(acc.id) && acc.subType !== 'cash' && acc.subType !== 'bank')
            .map(acc => ({ value: acc.id, label: `${acc.code} - ${acc.name}` }));
    }, [voucher.payerType, state.customers, state.accounts]);
    
    const handleChange = (e) => {
        const { name, value } = e.target;
        setVoucher(prev => ({ ...prev, [name]: value }));
        if (name === 'payerType') {
            setVoucher(prev => ({ ...prev, payerId: '' }));
        }
    };

    const validate = () => {
        const newErrors = {};
        if (!voucher.payerId) newErrors.payerId = 'الدافع مطلوب';
        if (!voucher.amount || isNaN(voucher.amount) || voucher.amount <= 0) {
            newErrors.amount = 'المبلغ يجب أن يكون رقمًا موجبًا';
        }
        if (!voucher.paymentAccountId) newErrors.paymentAccountId = 'حساب القبض مطلوب';
        if (!voucher.description) newErrors.description = 'الوصف مطلوب';
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (validate()) {
            const voucherNumber = `RV-${String(state.receiptVouchers.length + 1).padStart(5, '0')}`;
            const newVoucher = {
                id: Date.now(),
                voucherNumber,
                ...voucher,
                amount: parseFloat(voucher.amount),
                payerId: parseInt(voucher.payerId),
                paymentAccountId: parseInt(voucher.paymentAccountId),
            };

            // Create corresponding journal entry and transactions
            const journalEntry = {
                id: Date.now() + 1,
                entryNumber: `JE-${String(state.journalEntries.length + 1).padStart(5, '0')}`,
                date: new Date(voucher.date),
                description: `إيصال قبض رقم ${voucherNumber} - ${voucher.description}`,
                totalDebit: newVoucher.amount,
                totalCredit: newVoucher.amount,
                status: 'Posted',
                details: [
                    { accountId: newVoucher.paymentAccountId, debit: newVoucher.amount, credit: 0, description: 'قبض مبلغ' },
                    { accountId: newVoucher.payerId, debit: 0, credit: newVoucher.amount, description: 'سداد دفعة' },
                ]
            };

            const transactions = [
                { id: Date.now() + 2, date: new Date(voucher.date), accountId: newVoucher.paymentAccountId, reference: voucherNumber, description: voucher.description, debit: newVoucher.amount, credit: 0 },
                { id: Date.now() + 3, date: new Date(voucher.date), accountId: newVoucher.payerId, reference: voucherNumber, description: voucher.description, debit: 0, credit: newVoucher.amount },
            ];

            actions.addReceiptVoucher(newVoucher);
            actions.addJournalEntry(journalEntry);
            actions.addTransactions(transactions);

            navigate('/treasury/receipts');
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">إيصال قبض جديد</h1>
                    <p className="text-gray-600 dark:text-gray-400 mt-2">تسجيل عملية قبض نقدية أو بنكية</p>
                </div>
            </div>

            <Card>
                <div className="p-6 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <Input label="تاريخ الإيصال" type="date" name="date" value={voucher.date} onChange={handleChange} required />
                        <Input label="المبلغ" name="amount" type="number" step="0.01" value={voucher.amount} onChange={handleChange} error={errors.amount} required />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <Select
                            label="نوع الدافع"
                            name="payerType"
                            value={voucher.payerType}
                            onChange={handleChange}
                            options={[
                                { value: 'customer', label: 'عميل' },
                                { value: 'general_account', label: 'حساب عام' },
                            ]}
                        />
                        <Select
                            label="الدافع"
                            name="payerId"
                            value={voucher.payerId}
                            onChange={handleChange}
                            options={[{ value: '', label: `اختر ${voucher.payerType === 'customer' ? 'عميل' : 'حساب'}...` }, ...payerOptions]}
                            error={errors.payerId}
                            required
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <Select
                            label="حساب القبض (الصندوق/البنك)"
                            name="paymentAccountId"
                            value={voucher.paymentAccountId}
                            onChange={handleChange}
                            options={[{ value: '', label: 'اختر حساب...' }, ...paymentMethodOptions]}
                            error={errors.paymentAccountId}
                            required
                        />
                    </div>
                    
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">الوصف / ملاحظات</label>
                        <textarea
                            name="description"
                            rows="3"
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                            value={voucher.description}
                            onChange={handleChange}
                        ></textarea>
                        {errors.description && <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.description}</p>}
                    </div>
                </div>

                <div className="p-6 bg-gray-50 dark:bg-gray-800/50 border-t border-gray-200 dark:border-gray-700 flex justify-end gap-3">
                    <Button type="button" variant="ghost" onClick={() => navigate('/treasury/receipts')} className="gap-2">
                        <X size={20} /> إلغاء
                    </Button>
                    <Button type="submit" className="gap-2">
                        <Save size={20} /> حفظ الإيصال
                    </Button>
                </div>
            </Card>
        </form>
    );
};

export default NewReceiptVoucher;
