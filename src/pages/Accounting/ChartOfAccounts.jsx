import React, { useState } from 'react';
import { Plus, ChevronDown, ChevronRight, Edit, Trash2, Calculator } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import Card from '../../components/UI/Card';
import Button from '../../components/UI/Button';

const ChartOfAccounts = () => {
  const { state } = useApp();
  const [expandedAccounts, setExpandedAccounts] = useState(new Set([1, 6, 10, 12, 15]));

  // Mock chart of accounts data - in real app this would come from backend
  const accountsData = [
    {
      id: 1, code: '1000', name: 'الأصول', type: 'assets', level: 1, parent: null,
      balance: 150000, children: [
        {
          id: 2, code: '1100', name: 'الأصول المتداولة', type: 'assets', level: 2, parent: 1,
          balance: 80000, children: [
            { id: 3, code: '1110', name: 'النقدية والبنوك', type: 'assets', level: 3, parent: 2, balance: 25000 },
            { id: 4, code: '1120', name: 'العملاء', type: 'assets', level: 3, parent: 2, balance: 35000 },
            { id: 5, code: '1130', name: 'المخزون', type: 'assets', level: 3, parent: 2, balance: 20000 }
          ]
        },
        {
          id: 6, code: '1200', name: 'الأصول الثابتة', type: 'assets', level: 2, parent: 1,
          balance: 70000, children: [
            { id: 7, code: '1210', name: 'الأراضي والمباني', type: 'assets', level: 3, parent: 6, balance: 50000 },
            { id: 8, code: '1220', name: 'الأثاث والمعدات', type: 'assets', level: 3, parent: 6, balance: 20000 }
          ]
        }
      ]
    },
    {
      id: 9, code: '2000', name: 'الخصوم', type: 'liabilities', level: 1, parent: null,
      balance: 75000, children: [
        {
          id: 10, code: '2100', name: 'الخصوم المتداولة', type: 'liabilities', level: 2, parent: 9,
          balance: 45000, children: [
            { id: 11, code: '2110', name: 'الموردون', type: 'liabilities', level: 3, parent: 10, balance: 30000 },
            { id: 12, code: '2120', name: 'الضرائب المستحقة', type: 'liabilities', level: 3, parent: 10, balance: 15000 }
          ]
        },
        {
          id: 13, code: '2200', name: 'الخصوم طويلة الأجل', type: 'liabilities', level: 2, parent: 9,
          balance: 30000, children: [
            { id: 14, code: '2210', name: 'القروض طويلة الأجل', type: 'liabilities', level: 3, parent: 13, balance: 30000 }
          ]
        }
      ]
    },
    {
      id: 15, code: '3000', name: 'حقوق الملكية', type: 'equity', level: 1, parent: null,
      balance: 75000, children: [
        { id: 16, code: '3100', name: 'رأس المال', type: 'equity', level: 2, parent: 15, balance: 50000 },
        { id: 17, code: '3200', name: 'الأرباح المحتجزة', type: 'equity', level: 2, parent: 15, balance: 25000 }
      ]
    },
    {
      id: 18, code: '4000', name: 'الإيرادات', type: 'revenue', level: 1, parent: null,
      balance: 45000, children: [
        { id: 19, code: '4100', name: 'إيرادات المبيعات', type: 'revenue', level: 2, parent: 18, balance: 40000 },
        { id: 20, code: '4200', name: 'إيرادات أخرى', type: 'revenue', level: 2, parent: 18, balance: 5000 }
      ]
    },
    {
      id: 21, code: '5000', name: 'المصروفات', type: 'expenses', level: 1, parent: null,
      balance: 15000, children: [
        { id: 22, code: '5100', name: 'تكلفة البضاعة المباعة', type: 'expenses', level: 2, parent: 21, balance: 8000 },
        {
          id: 23, code: '5200', name: 'مصروفات التشغيل', type: 'expenses', level: 2, parent: 21,
          balance: 7000, children: [
            { id: 24, code: '5210', name: 'مصروفات الرواتب', type: 'expenses', level: 3, parent: 23, balance: 3000 },
            { id: 25, code: '5220', name: 'مصروفات الإيجار', type: 'expenses', level: 3, parent: 23, balance: 2000 },
            { id: 26, code: '5230', name: 'مصروفات الكهرباء', type: 'expenses', level: 3, parent: 23, balance: 1000 },
            { id: 27, code: '5240', name: 'مصروفات التسويق', type: 'expenses', level: 3, parent: 23, balance: 1000 }
          ]
        }
      ]
    }
  ];

  const toggleExpanded = (accountId) => {
    const newExpanded = new Set(expandedAccounts);
    if (newExpanded.has(accountId)) {
      newExpanded.delete(accountId);
    } else {
      newExpanded.add(accountId);
    }
    setExpandedAccounts(newExpanded);
  };

  const getAccountTypeColor = (type) => {
    switch (type) {
      case 'assets': return 'text-blue-600 dark:text-blue-400';
      case 'liabilities': return 'text-red-600 dark:text-red-400';
      case 'equity': return 'text-green-600 dark:text-green-400';
      case 'revenue': return 'text-purple-600 dark:text-purple-400';
      case 'expenses': return 'text-orange-600 dark:text-orange-400';
      default: return 'text-gray-600 dark:text-gray-400';
    }
  };

  const getAccountTypeLabel = (type) => {
    switch (type) {
      case 'assets': return 'أصول';
      case 'liabilities': return 'خصوم';
      case 'equity': return 'حقوق ملكية';
      case 'revenue': return 'إيرادات';
      case 'expenses': return 'مصروفات';
      default: return type;
    }
  };

  const renderAccount = (account, level = 0) => {
    const hasChildren = account.children && account.children.length > 0;
    const isExpanded = expandedAccounts.has(account.id);
    const paddingRight = `${level * 1.5 + 1}rem`;

    return (
      <div key={account.id}>
        <div
          className={`flex items-center justify-between py-3 px-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 border-b border-gray-100 dark:border-gray-700 ${
            level === 0 ? 'bg-gray-50 dark:bg-gray-700/30 font-semibold' : ''
          }`}
          style={{ paddingRight }}
        >
          <div className="flex items-center gap-3 flex-1">
            {hasChildren ? (
              <button
                onClick={() => toggleExpanded(account.id)}
                className="p-1 rounded hover:bg-gray-200 dark:hover:bg-gray-600"
              >
                {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
              </button>
            ) : (
              <div className="w-6"></div>
            )}
            
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="font-mono text-sm text-gray-500 dark:text-gray-400">
                  {account.code}
                </span>
                <span className={`text-sm font-medium ${level === 0 ? 'text-gray-900 dark:text-white' : 'text-gray-700 dark:text-gray-300'}`}>
                  {account.name}
                </span>
                <span className={`text-xs px-2 py-1 rounded-full bg-gray-100 dark:bg-gray-600 ${getAccountTypeColor(account.type)}`}>
                  {getAccountTypeLabel(account.type)}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <span className={`font-medium ${
              account.type === 'assets' || account.type === 'expenses'
                ? 'text-gray-900 dark:text-white'
                : account.type === 'liabilities' || account.type === 'equity' || account.type === 'revenue'
                ? 'text-gray-900 dark:text-white'
                : 'text-gray-900 dark:text-white'
            }`}>
              {account.balance?.toLocaleString()} د.ل
            </span>
            
            {level > 0 && (
              <div className="flex gap-1">
                <button className="p-1 text-blue-600 hover:text-blue-800 dark:text-blue-400">
                  <Edit size={14} />
                </button>
                <button className="p-1 text-red-600 hover:text-red-800 dark:text-red-400">
                  <Trash2 size={14} />
                </button>
              </div>
            )}
          </div>
        </div>

        {hasChildren && isExpanded && (
          <div>
            {account.children.map(child => renderAccount(child, level + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">شجرة الحسابات</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">دليل الحسابات والأرصدة المالية</p>
        </div>
        <Button className="gap-2">
          <Plus size={20} />
          حساب جديد
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-blue-600 dark:text-blue-400">الأصول</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">150,000 د.ل</p>
            </div>
            <div className="p-3 rounded-full bg-blue-500">
              <Calculator className="w-6 h-6 text-white" />
            </div>
          </div>
        </Card>
        
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-red-600 dark:text-red-400">الخصوم</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">75,000 د.ل</p>
            </div>
            <div className="p-3 rounded-full bg-red-500">
              <Calculator className="w-6 h-6 text-white" />
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-green-600 dark:text-green-400">حقوق الملكية</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">75,000 د.ل</p>
            </div>
            <div className="p-3 rounded-full bg-green-500">
              <Calculator className="w-6 h-6 text-white" />
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-purple-600 dark:text-purple-400">الإيرادات</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">45,000 د.ل</p>
            </div>
            <div className="p-3 rounded-full bg-purple-500">
              <Calculator className="w-6 h-6 text-white" />
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-orange-600 dark:text-orange-400">المصروفات</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">15,000 د.ل</p>
            </div>
            <div className="p-3 rounded-full bg-orange-500">
              <Calculator className="w-6 h-6 text-white" />
            </div>
          </div>
        </Card>
      </div>

      {/* Chart of Accounts */}
      <Card>
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">دليل الحسابات</h2>
        </div>

        <div className="overflow-hidden">
          {accountsData.map(account => renderAccount(account))}
        </div>
      </Card>
    </div>
  );
};

export default ChartOfAccounts;
