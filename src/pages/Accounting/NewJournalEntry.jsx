import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useApp } from '../../contexts/AppContext';
import { Plus, X, Save, Trash2, Edit } from 'lucide-react';
import Card from '../../components/UI/Card';
import Button from '../../components/UI/Button';
import Input from '../../components/UI/Input';
import Select from '../../components/UI/Select';
import { format } from 'date-fns';

const NewJournalEntry = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const { state, actions } = useApp();
    
    const isEditMode = !!id;

    const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
    const [description, setDescription] = useState('');
    const [lines, setLines] = useState([
        { accountId: '', debit: '', credit: '', description: '' },
        { accountId: '', debit: '', credit: '', description: '' },
    ]);
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (isEditMode) {
            const entryToEdit = state.journalEntries.find(entry => entry.id === parseInt(id));
            if (entryToEdit) {
                setDate(format(new Date(entryToEdit.date), 'yyyy-MM-dd'));
                setDescription(entryToEdit.description);
                setLines(entryToEdit.details.map(d => ({
                    accountId: d.accountId.toString(),
                    debit: d.debit > 0 ? d.debit.toString() : '',
                    credit: d.credit > 0 ? d.credit.toString() : '',
                    description: d.description
                })));
            }
        }
    }, [id, isEditMode, state.journalEntries]);

    const accountOptions = useMemo(() => {
        const parentAccountIds = new Set(state.accounts.map(acc => acc.parent).filter(p => p !== null));
        return state.accounts
            .filter(acc => !parentAccountIds.has(acc.id))
            .map(acc => ({ value: acc.id, label: `${acc.code} - ${acc.name}` }));
    }, [state.accounts]);

    const handleLineChange = (index, field, value) => {
        const newLines = [...lines];
        newLines[index][field] = value;

        if (field === 'debit' && value !== '') {
            newLines[index]['credit'] = '';
        } else if (field === 'credit' && value !== '') {
            newLines[index]['debit'] = '';
        }

        setLines(newLines);
    };

    const addLine = () => {
        setLines([...lines, { accountId: '', debit: '', credit: '', description: '' }]);
    };

    const removeLine = (index) => {
        const newLines = lines.filter((_, i) => i !== index);
        setLines(newLines);
    };

    const totals = useMemo(() => {
        const totalDebit = lines.reduce((sum, line) => sum + (parseFloat(line.debit) || 0), 0);
        const totalCredit = lines.reduce((sum, line) => sum + (parseFloat(line.credit) || 0), 0);
        return { totalDebit, totalCredit, difference: totalDebit - totalCredit };
    }, [lines]);

    const validate = () => {
        const newErrors = {};
        if (!description) newErrors.description = 'وصف القيد مطلوب';
        if (totals.totalDebit === 0 && totals.totalCredit === 0) newErrors.balance = 'القيد لا يمكن أن يكون صفرياً';
        if (totals.difference !== 0) newErrors.balance = 'القيد غير متوازن';
        
        lines.forEach((line, index) => {
            if (!line.accountId) {
                newErrors[`line_${index}_account`] = 'الحساب مطلوب';
            }
            if ((line.debit === '' || line.debit === '0') && (line.credit === '' || line.credit === '0')) {
                newErrors[`line_${index}_amount`] = 'يجب إدخال مبلغ مدين أو دائن';
            }
        });

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (validate()) {
            const entryData = {
                date: new Date(date),
                description,
                totalDebit: totals.totalDebit,
                totalCredit: totals.totalCredit,
                status: 'Posted',
                details: lines
                    .filter(line => line.accountId && (line.debit || line.credit))
                    .map(line => ({
                        accountId: parseInt(line.accountId),
                        debit: parseFloat(line.debit) || 0,
                        credit: parseFloat(line.credit) || 0,
                        description: line.description,
                    })),
            };

            if (isEditMode) {
                actions.updateJournalEntry({ ...entryData, id: parseInt(id) });
            } else {
                actions.addJournalEntry({
                    ...entryData,
                    id: Date.now(),
                    entryNumber: `JE-${String(state.journalEntries.length + 1).padStart(5, '0')}`,
                });
            }
            navigate('/accounting/entries');
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                        {isEditMode ? 'تعديل قيد يومية' : 'قيد يومية جديد'}
                    </h1>
                    <p className="text-gray-600 dark:text-gray-400 mt-2">
                        {isEditMode ? 'تعديل بيانات القيد المحاسبي' : 'إدخال قيد محاسبي يدوي'}
                    </p>
                </div>
            </div>

            <Card className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Input label="تاريخ القيد" type="date" value={date} onChange={e => setDate(e.target.value)} required />
                    <Input label="وصف القيد" name="description" value={description} onChange={e => setDescription(e.target.value)} error={errors.description} required />
                </div>
            </Card>

            <Card>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50 dark:bg-gray-700">
                            <tr>
                                <th className="text-right py-3 px-4 font-medium text-gray-900 dark:text-white w-2/5">الحساب</th>
                                <th className="text-right py-3 px-4 font-medium text-gray-900 dark:text-white">مدين</th>
                                <th className="text-right py-3 px-4 font-medium text-gray-900 dark:text-white">دائن</th>
                                <th className="text-right py-3 px-4 font-medium text-gray-900 dark:text-white">الوصف</th>
                                <th className="py-3 px-4"></th>
                            </tr>
                        </thead>
                        <tbody>
                            {lines.map((line, index) => (
                                <tr key={index} className="border-b border-gray-200 dark:border-gray-700">
                                    <td className="p-2">
                                        <Select
                                            options={[{ value: '', label: 'اختر حساب...' }, ...accountOptions]}
                                            value={line.accountId}
                                            onChange={e => handleLineChange(index, 'accountId', e.target.value)}
                                            error={errors[`line_${index}_account`]}
                                        />
                                    </td>
                                    <td className="p-2">
                                        <Input type="number" step="0.01" min="0" value={line.debit} onChange={e => handleLineChange(index, 'debit', e.target.value)} />
                                    </td>
                                    <td className="p-2">
                                        <Input type="number" step="0.01" min="0" value={line.credit} onChange={e => handleLineChange(index, 'credit', e.target.value)} />
                                    </td>
                                    <td className="p-2">
                                        <Input type="text" value={line.description} onChange={e => handleLineChange(index, 'description', e.target.value)} />
                                    </td>
                                    <td className="p-2 text-center">
                                        {lines.length > 1 && (
                                            <Button type="button" variant="ghost" size="sm" onClick={() => removeLine(index)}>
                                                <Trash2 size={16} className="text-danger-500" />
                                            </Button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <div className="p-4 flex justify-start">
                    <Button type="button" variant="outline" size="sm" onClick={addLine} className="gap-2">
                        <Plus size={16} /> إضافة سطر
                    </Button>
                </div>
                <div className="p-6 bg-gray-50 dark:bg-gray-800/50 border-t border-gray-200 dark:border-gray-700">
                    <div className="grid grid-cols-3 gap-4 text-center">
                        <div>
                            <p className="text-sm text-gray-500 dark:text-gray-400">إجمالي المدين</p>
                            <p className="text-xl font-bold text-success-600">{totals.totalDebit.toLocaleString()}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-500 dark:text-gray-400">إجمالي الدائن</p>
                            <p className="text-xl font-bold text-danger-600">{totals.totalCredit.toLocaleString()}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-500 dark:text-gray-400">الفرق</p>
                            <p className={`text-xl font-bold ${totals.difference === 0 ? 'text-gray-800 dark:text-white' : 'text-warning-600'}`}>
                                {totals.difference.toLocaleString()}
                            </p>
                        </div>
                    </div>
                    {errors.balance && <p className="text-center text-sm text-danger-500 mt-4">{errors.balance}</p>}
                </div>
            </Card>

            <div className="flex justify-end gap-3">
                <Button type="button" variant="ghost" onClick={() => navigate('/accounting/entries')} className="gap-2">
                    <X size={20} /> إلغاء
                </Button>
                <Button type="submit" className="gap-2" disabled={totals.difference !== 0 || (totals.totalDebit === 0 && totals.totalCredit === 0)}>
                    {isEditMode ? <Edit size={20} /> : <Save size={20} />}
                    {isEditMode ? 'حفظ التعديلات' : 'حفظ القيد'}
                </Button>
            </div>
        </form>
    );
};

export default NewJournalEntry;
