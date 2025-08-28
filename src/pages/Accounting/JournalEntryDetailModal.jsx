import React from 'react';
import { useApp } from '../../contexts/AppContext';
import Modal from '../../components/UI/Modal';
import { format } from 'date-fns';

const JournalEntryDetailModal = ({ isOpen, onClose, entry }) => {
  const { state } = useApp();

  if (!entry) return null;

  const getAccountName = (accountId) => {
    const account = state.accounts.find(acc => acc.id === accountId);
    return account ? `${account.code} - ${account.name}` : 'حساب غير معروف';
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`تفاصيل القيد: ${entry.entryNumber}`} size="2xl">
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400">تاريخ القيد</p>
            <p className="font-medium text-gray-900 dark:text-white">{format(new Date(entry.date), 'yyyy/MM/dd')}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400">الحالة</p>
            <span className="inline-flex px-2 py-1 text-xs font-medium rounded-full bg-success-100 text-success-800 dark:bg-success-900/20 dark:text-success-400">
              مرحل
            </span>
          </div>
          <div className="col-span-2">
            <p className="text-sm text-gray-500 dark:text-gray-400">الوصف</p>
            <p className="font-medium text-gray-900 dark:text-white">{entry.description}</p>
          </div>
        </div>

        <div className="overflow-x-auto border border-gray-200 dark:border-gray-700 rounded-lg">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="text-right py-2 px-4 font-medium text-gray-900 dark:text-white">الحساب</th>
                <th className="text-right py-2 px-4 font-medium text-gray-900 dark:text-white">مدين</th>
                <th className="text-right py-2 px-4 font-medium text-gray-900 dark:text-white">دائن</th>
                <th className="text-right py-2 px-4 font-medium text-gray-900 dark:text-white">الوصف</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {entry.details.map((line, index) => (
                <tr key={index}>
                  <td className="py-3 px-4">{getAccountName(line.accountId)}</td>
                  <td className="py-3 px-4 text-success-600">{line.debit > 0 ? line.debit.toLocaleString() : '-'}</td>
                  <td className="py-3 px-4 text-danger-600">{line.credit > 0 ? line.credit.toLocaleString() : '-'}</td>
                  <td className="py-3 px-4 text-sm text-gray-500">{line.description}</td>
                </tr>
              ))}
            </tbody>
            <tfoot className="bg-gray-50 dark:bg-gray-700">
                <tr>
                    <th className="text-right py-3 px-4 font-bold text-gray-900 dark:text-white">الإجمالي</th>
                    <th className="text-right py-3 px-4 font-bold text-success-600">{entry.totalDebit.toLocaleString()} د.ل</th>
                    <th className="text-right py-3 px-4 font-bold text-danger-600">{entry.totalCredit.toLocaleString()} د.ل</th>
                    <th></th>
                </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </Modal>
  );
};

export default JournalEntryDetailModal;
