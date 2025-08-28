import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, Filter, Download, Eye, Edit, Trash2, FileText, DollarSign } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import Card from '../../components/UI/Card';
import Button from '../../components/UI/Button';
import Input from '../../components/UI/Input';
import ConfirmationModal from '../../components/UI/ConfirmationModal';
import JournalEntryDetailModal from './JournalEntryDetailModal';
import { format } from 'date-fns';

const JournalEntries = () => {
  const { state, actions } = useApp();
  const navigate = useNavigate();
  
  const [filters, setFilters] = useState({
    searchTerm: '',
    dateFrom: '',
    dateTo: '',
  });

  const [entryToView, setEntryToView] = useState(null);
  const [entryToDelete, setEntryToDelete] = useState(null);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const filteredEntries = useMemo(() => {
    return state.journalEntries?.filter(entry => {
      const matchesSearch = filters.searchTerm === '' ||
        entry.entryNumber.toLowerCase().includes(filters.searchTerm.toLowerCase()) ||
        entry.description.toLowerCase().includes(filters.searchTerm.toLowerCase());
      
      const entryDate = new Date(entry.date);
      const matchesDateFrom = filters.dateFrom === '' || entryDate >= new Date(filters.dateFrom);
      const matchesDateTo = filters.dateTo === '' || entryDate <= new Date(filters.dateTo);

      return matchesSearch && matchesDateFrom && matchesDateTo;
    }) || [];
  }, [state.journalEntries, filters]);

  const totalDebits = useMemo(() => {
    return filteredEntries.reduce((sum, entry) => sum + entry.totalDebit, 0);
  }, [filteredEntries]);

  const confirmDelete = () => {
    if (entryToDelete) {
      actions.deleteJournalEntry(entryToDelete.id);
      setEntryToDelete(null);
    }
  };

  return (
    <>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">القيود اليومية</h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">إدارة القيود المحاسبية اليدوية</p>
          </div>
          <Button className="gap-2" onClick={() => navigate('/accounting/entries/new')}>
            <Plus size={20} />
            قيد جديد
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="p-6">
            <FileText className="w-8 h-8 text-primary-500 mb-2" />
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">إجمالي القيود</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{filteredEntries.length}</p>
          </Card>
          <Card className="p-6">
            <DollarSign className="w-8 h-8 text-success-500 mb-2" />
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">إجمالي الحركات (مدين/دائن)</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{totalDebits.toLocaleString()} د.ل</p>
          </Card>
        </div>

        {/* Filters */}
        <Card className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input
              name="searchTerm"
              placeholder="البحث بالرقم أو الوصف..."
              value={filters.searchTerm}
              onChange={handleFilterChange}
            />
            <Input name="dateFrom" type="date" value={filters.dateFrom} onChange={handleFilterChange} label="من تاريخ" />
            <Input name="dateTo" type="date" value={filters.dateTo} onChange={handleFilterChange} label="إلى تاريخ" />
          </div>
        </Card>

        {/* Entries Table */}
        <Card>
          <div className="p-6 border-b border-gray-200 dark:border-gray-700">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              قائمة القيود ({filteredEntries.length})
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-700">
                <tr>
                  <th className="text-right py-3 px-6 font-medium text-gray-900 dark:text-white">رقم القيد</th>
                  <th className="text-right py-3 px-6 font-medium text-gray-900 dark:text-white">التاريخ</th>
                  <th className="text-right py-3 px-6 font-medium text-gray-900 dark:text-white">الوصف</th>
                  <th className="text-right py-3 px-6 font-medium text-gray-900 dark:text-white">إجمالي المدين</th>
                  <th className="text-right py-3 px-6 font-medium text-gray-900 dark:text-white">إجمالي الدائن</th>
                  <th className="text-right py-3 px-6 font-medium text-gray-900 dark:text-white">الحالة</th>
                  <th className="text-right py-3 px-6 font-medium text-gray-900 dark:text-white">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {filteredEntries.map((entry) => (
                  <tr key={entry.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                    <td className="py-4 px-6 font-medium text-primary-600 dark:text-primary-400">{entry.entryNumber}</td>
                    <td className="py-4 px-6">{format(new Date(entry.date), 'yyyy/MM/dd')}</td>
                    <td className="py-4 px-6 max-w-sm truncate">{entry.description}</td>
                    <td className="py-4 px-6 text-success-600">{entry.totalDebit.toLocaleString()} د.ل</td>
                    <td className="py-4 px-6 text-danger-600">{entry.totalCredit.toLocaleString()} د.ل</td>
                    <td className="py-4 px-6">
                      <span className="inline-flex px-2 py-1 text-xs font-medium rounded-full bg-success-100 text-success-800 dark:bg-success-900/20 dark:text-success-400">
                        مرحل
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-2">
                        <button onClick={() => setEntryToView(entry)} className="p-1 text-blue-600 hover:text-blue-800 dark:text-blue-400"><Eye size={16} /></button>
                        <button onClick={() => navigate(`/accounting/entries/edit/${entry.id}`)} className="p-1 text-green-600 hover:text-green-800 dark:text-green-400"><Edit size={16} /></button>
                        <button onClick={() => setEntryToDelete(entry)} className="p-1 text-red-600 hover:text-red-800 dark:text-red-400"><Trash2 size={16} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredEntries.length === 0 && (
              <div className="text-center py-12">
                <p className="text-gray-500 dark:text-gray-400">لا توجد قيود مطابقة للبحث.</p>
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* Modals */}
      <JournalEntryDetailModal
        isOpen={!!entryToView}
        onClose={() => setEntryToView(null)}
        entry={entryToView}
      />

      <ConfirmationModal
        isOpen={!!entryToDelete}
        onClose={() => setEntryToDelete(null)}
        onConfirm={confirmDelete}
        title="تأكيد الحذف"
        message={`هل أنت متأكد من رغبتك في حذف القيد رقم ${entryToDelete?.entryNumber}؟ لا يمكن التراجع عن هذا الإجراء.`}
      />
    </>
  );
};

export default JournalEntries;
