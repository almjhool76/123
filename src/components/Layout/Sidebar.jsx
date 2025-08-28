import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Home, ShoppingCart, Package, Users, Building2, Calculator,
  Wallet, TrendingUp, FileText, Settings, ChevronDown, ChevronLeft,
  DollarSign, CreditCard, BarChart3, PieChart, FileBarChart
} from 'lucide-react';
import { useApp } from '../../contexts/AppContext';

const menuItems = [
  {
    title: 'الرئيسية',
    icon: Home,
    path: '/',
    children: []
  },
  {
    title: 'المبيعات',
    icon: ShoppingCart,
    path: '/sales',
    children: [
      { title: 'فواتير المبيعات', path: '/sales/invoices' },
      { title: 'فاتورة جديدة', path: '/sales/new' },
      { title: 'المرتجعات', path: '/sales/returns' },
      { title: 'عروض الأسعار', path: '/sales/quotes' }
    ]
  },
  {
    title: 'المشتريات',
    icon: Package,
    path: '/purchases',
    children: [
      { title: 'فواتير المشتريات', path: '/purchases/invoices' },
      { title: 'فاتورة جديدة', path: '/purchases/new' },
      { title: 'المرتجعات', path: '/purchases/returns' },
      { title: 'طلبات الشراء', path: '/purchases/orders' }
    ]
  },
  {
    title: 'العملاء',
    icon: Users,
    path: '/customers',
    children: [
      { title: 'قائمة العملاء', path: '/customers/list' },
      { title: 'عميل جديد', path: '/customers/new' },
      { title: 'كشوفات الحساب', path: '/customers/statements' }
    ]
  },
  {
    title: 'الموردين',
    icon: Building2,
    path: '/suppliers',
    children: [
      { title: 'قائمة الموردين', path: '/suppliers/list' },
      { title: 'مورد جديد', path: '/suppliers/new' },
      { title: 'كشوفات الحساب', path: '/suppliers/statements' }
    ]
  },
  {
    title: 'المخازن',
    icon: Package,
    path: '/inventory',
    children: [
      { title: 'الأصناف', path: '/inventory/products' },
      { title: 'صنف جديد', path: '/inventory/products/new' },
      { title: 'حركات المخزون', path: '/inventory/movements' },
      { title: 'الجرد', path: '/inventory/count' }
    ]
  },
  {
    title: 'المحاسبة',
    icon: Calculator,
    path: '/accounting',
    children: [
      { title: 'شجرة الحسابات', path: '/accounting/chart' },
      { title: 'القيود اليومية', path: '/accounting/entries' },
      { title: 'دفتر الأستاذ', path: '/accounting/ledger' },
      { title: 'الميزانية العمومية', path: '/accounting/balance-sheet' }
    ]
  },
  {
    title: 'الخزينة',
    icon: Wallet,
    path: '/treasury',
    children: [
      { title: 'الصناديق', path: '/treasury/cash' },
      { title: 'البنوك', path: '/treasury/banks' },
      { title: 'إيصالات القبض', path: '/treasury/receipts' },
      { title: 'إيصالات الدفع', path: '/treasury/payments' }
    ]
  },
  {
    title: 'التقارير',
    icon: FileText,
    path: '/reports',
    children: [
      { title: 'تقارير المبيعات', path: '/reports/sales' },
      { title: 'تقارير المشتريات', path: '/reports/purchases' },
      { title: 'تقارير المخزون', path: '/reports/inventory' },
      { title: 'التقارير المالية', path: '/reports/financial' }
    ]
  }
];

const SidebarItem = ({ item, isCollapsed }) => {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const hasChildren = item.children && item.children.length > 0;
  const isActive = location.pathname.startsWith(item.path) && item.path !== '/';
  const isExactlyActive = location.pathname === item.path;

  const handleClick = () => {
    if (hasChildren) {
      setIsOpen(!isOpen);
    } else {
      navigate(item.path);
    }
  };

  const handleChildClick = (childPath) => {
    navigate(childPath);
  };
  
  React.useEffect(() => {
    if (isActive) {
      setIsOpen(true);
    }
  }, [location.pathname, isActive]);


  return (
    <div className="mb-1">
      <button
        onClick={handleClick}
        className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg transition-all duration-200 ${
          (isActive || isExactlyActive)
            ? 'bg-primary-600 text-white shadow-sm'
            : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
        } ${isCollapsed ? 'justify-center' : ''}`}
      >
        <div className="flex items-center gap-3">
          <item.icon size={20} className="flex-shrink-0" />
          {!isCollapsed && (
            <span className="font-medium">{item.title}</span>
          )}
        </div>
        {!isCollapsed && hasChildren && (
          <ChevronDown
            size={16}
            className={`transition-transform duration-200 ${
              isOpen ? 'transform rotate-180' : ''
            }`}
          />
        )}
      </button>

      {/* Children */}
      {!isCollapsed && hasChildren && isOpen && (
        <div className="mt-1 mr-6 space-y-1">
          {item.children.map((child, index) => (
            <button
              key={index}
              onClick={() => handleChildClick(child.path)}
              className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${
                location.pathname === child.path
                  ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700/50'
              }`}
            >
              <ChevronLeft size={14} />
              <span>{child.title}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

const Sidebar = () => {
  const { state } = useApp();
  const isCollapsed = !state.sidebarOpen;

  return (
    <aside className={`bg-white dark:bg-gray-800 border-l border-gray-200 dark:border-gray-700 transition-all duration-300 ${
      isCollapsed ? 'w-16' : 'w-64'
    } flex-shrink-0`}>
      <div className="h-full overflow-y-auto">
        <nav className="p-4 space-y-2">
          {menuItems.map((item, index) => (
            <SidebarItem
              key={index}
              item={item}
              isCollapsed={isCollapsed}
            />
          ))}
        </nav>
      </div>
    </aside>
  );
};

export default Sidebar;
