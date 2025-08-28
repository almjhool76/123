import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { faker } from '@faker-js/faker';

const AppContext = createContext();

// Initial State
const initialState = {
  user: {
    id: 1,
    name: 'أحمد محمد',
    email: 'admin@company.com',
    role: 'admin',
    permissions: ['all']
  },
  darkMode: false,
  sidebarOpen: true,
  // Business Data
  customers: [],
  suppliers: [],
  products: [],
  sales: [],
  purchases: [],
  inventoryMovements: [],
  inventoryCounts: [],
  accounts: [],
  journalEntries: [],
  transactions: [],
  receiptVouchers: [],
  cashflow: [],
  reports: {}
};

// Actions
const appReducer = (state, action) => {
  switch (action.type) {
    case 'TOGGLE_DARK_MODE':
      return { ...state, darkMode: !state.darkMode };
    case 'TOGGLE_SIDEBAR':
      return { ...state, sidebarOpen: !state.sidebarOpen };
    case 'LOAD_INITIAL_DATA':
      return { ...state, ...action.payload };
    case 'ADD_CUSTOMER':
      return { ...state, customers: [...state.customers, action.payload] };
    case 'ADD_SUPPLIER':
      return { ...state, suppliers: [...state.suppliers, action.payload] };
    case 'ADD_PRODUCT':
      return { ...state, products: [...state.products, action.payload] };
    case 'ADD_SALE':
      return { ...state, sales: [...state.sales, action.payload] };
    case 'ADD_PURCHASE':
      return { ...state, purchases: [...state.purchases, action.payload] };
    case 'ADD_JOURNAL_ENTRY':
      return { ...state, journalEntries: [action.payload, ...state.journalEntries] };
    case 'UPDATE_JOURNAL_ENTRY':
      const updatedEntries = state.journalEntries.map(entry =>
        entry.id === action.payload.id ? action.payload : entry
      );
      return { ...state, journalEntries: updatedEntries };
    case 'DELETE_JOURNAL_ENTRY':
      const filteredEntries = state.journalEntries.filter(entry => entry.id !== action.payload);
      return { ...state, journalEntries: filteredEntries };
    case 'ADD_RECEIPT_VOUCHER':
      return { ...state, receiptVouchers: [action.payload, ...state.receiptVouchers] };
    case 'ADD_TRANSACTIONS':
        return { ...state, transactions: [...state.transactions, ...action.payload] };
    default:
      return state;
  }
};

// Generate Mock Data
const generateMockData = () => {
  faker.locale = 'ar';
  
  const customers = Array.from({ length: 50 }, (_, i) => ({
    id: i + 1,
    name: faker.person.fullName(),
    email: faker.internet.email(),
    phone: faker.phone.number(),
    address: faker.location.streetAddress(),
    balance: faker.number.float({ min: -5000, max: 15000, fractionDigits: 2 }),
    status: faker.helpers.arrayElement(['نشط', 'متوقف', 'محظور']),
    type: faker.helpers.arrayElement(['عميل عادي', 'عميل vip', 'عميل بالجملة']),
    createdAt: faker.date.past()
  }));

  const suppliers = Array.from({ length: 30 }, (_, i) => ({
    id: i + 1,
    name: faker.company.name(),
    email: faker.internet.email(),
    phone: faker.phone.number(),
    address: faker.location.streetAddress(),
    balance: faker.number.float({ min: -8000, max: 20000, fractionDigits: 2 }),
    status: faker.helpers.arrayElement(['نشط', 'متوقف']),
    category: faker.helpers.arrayElement(['مورد محلي', 'مورد دولي', 'وكيل']),
    createdAt: faker.date.past()
  }));

  const products = Array.from({ length: 100 }, (_, i) => ({
    id: i + 1,
    code: `P${String(i + 1).padStart(4, '0')}`,
    barcode: faker.string.numeric(13),
    name: faker.commerce.productName(),
    category: faker.commerce.department(),
    unit: faker.helpers.arrayElement(['قطعة', 'كرتونة', 'صندوق', 'كيلو', 'متر']),
    costPrice: faker.number.float({ min: 10, max: 500, fractionDigits: 2 }),
    salePrice: faker.number.float({ min: 15, max: 750, fractionDigits: 2 }),
    stock: faker.number.int({ min: 0, max: 1000 }),
    minStock: faker.number.int({ min: 5, max: 50 }),
    maxStock: faker.number.int({ min: 100, max: 2000 }),
    status: faker.helpers.arrayElement(['نشط', 'متوقف', 'نفد المخزون']),
    createdAt: faker.date.past()
  }));

  const sales = Array.from({ length: 200 }, (_, i) => ({
    id: i + 1,
    invoiceNumber: `INV-${String(i + 1).padStart(6, '0')}`,
    customerId: faker.helpers.arrayElement(customers).id,
    date: faker.date.past(),
    subtotal: faker.number.float({ min: 100, max: 5000, fractionDigits: 2 }),
    discount: faker.number.float({ min: 0, max: 500, fractionDigits: 2 }),
    tax: faker.number.float({ min: 0, max: 200, fractionDigits: 2 }),
    total: 0, // Will be calculated
    status: faker.helpers.arrayElement(['مدفوعة', 'معلقة', 'ملغاة', 'مرتجعة']),
    paymentMethod: faker.helpers.arrayElement(['نقدي', 'شيك', 'تحويل بنكي', 'آجل']),
    items: []
  }));

  // Calculate totals for sales
  sales.forEach(sale => {
    sale.total = sale.subtotal - sale.discount + sale.tax;
  });

  const purchases = Array.from({ length: 150 }, (_, i) => ({
    id: i + 1,
    invoiceNumber: `PUR-${String(i + 1).padStart(6, '0')}`,
    supplierId: faker.helpers.arrayElement(suppliers).id,
    date: faker.date.past(),
    subtotal: faker.number.float({ min: 200, max: 8000, fractionDigits: 2 }),
    expenses: faker.number.float({ min: 0, max: 300, fractionDigits: 2 }),
    tax: faker.number.float({ min: 0, max: 400, fractionDigits: 2 }),
    total: 0, // Will be calculated
    status: faker.helpers.arrayElement(['مدفوعة', 'معلقة', 'ملغاة']),
    paymentMethod: faker.helpers.arrayElement(['نقدي', 'شيك', 'تحويل بنكي', 'آجل']),
    items: []
  }));

  // Calculate totals for purchases
  purchases.forEach(purchase => {
    purchase.total = purchase.subtotal + purchase.expenses + purchase.tax;
  });
  
  const inventoryMovements = Array.from({ length: 250 }, (_, i) => {
    const product = faker.helpers.arrayElement(products);
    const type = faker.helpers.arrayElement(['بيع', 'شراء', 'تعديل جرد', 'مرتجع بيع', 'مرتجع شراء']);
    let quantity;
    let reference;

    switch(type) {
        case 'بيع':
        case 'مرتجع شراء':
            quantity = -faker.number.int({ min: 1, max: 20 });
            reference = `INV-${faker.string.numeric(6)}`;
            break;
        case 'شراء':
        case 'مرتجع بيع':
            quantity = faker.number.int({ min: 10, max: 100 });
            reference = `PUR-${faker.string.numeric(6)}`;
            break;
        case 'تعديل جرد':
            quantity = faker.number.int({ min: -5, max: 5 });
            reference = `ADJ-${faker.string.numeric(4)}`;
            break;
    }

    const balanceBefore = faker.number.int({min: 50, max: 500});
    const balanceAfter = balanceBefore + quantity;

    return {
        id: i + 1,
        productId: product.id,
        date: faker.date.recent(90),
        type: type,
        quantity: quantity,
        balanceBefore: balanceBefore,
        balanceAfter: balanceAfter,
        reference: reference,
        notes: faker.lorem.sentence(5)
    }
  });

  inventoryMovements.sort((a, b) => new Date(b.date) - new Date(a.date));

  const inventoryCounts = Array.from({ length: 5 }, (_, i) => ({
    id: i + 1,
    reference: `IC-${String(new Date().getFullYear()).slice(-2)}-${String(i + 1).padStart(4, '0')}`,
    date: faker.date.past(1),
    countedBy: faker.person.fullName(),
    status: faker.helpers.arrayElement(['مكتمل', 'ملغي']),
    itemsCounted: faker.number.int({ min: 80, max: 100 }),
    varianceCount: faker.number.int({ min: 5, max: 15 }),
    notes: faker.lorem.sentence()
  }));

  const accounts = [
    // الأصول
    { id: 1, code: '1', name: 'الأصول', type: 'assets', parent: null },
    { id: 2, code: '11', name: 'الأصول المتداولة', type: 'assets', parent: 1 },
    { id: 3, code: '111', name: 'النقدية وما في حكمها', type: 'assets', parent: 2 },
    { id: 4, code: '1111', name: 'الصندوق الرئيسي', type: 'assets', parent: 3, subType: 'cash', balance: 15000 },
    { id: 5, code: '1112', name: 'صندوق فرع مصراتة', type: 'assets', parent: 3, subType: 'cash', balance: 8500 },
    { id: 6, code: '1115', name: 'حساب بنك الجمهورية', type: 'assets', parent: 3, subType: 'bank', balance: 75000 },
    { id: 7, code: '1116', name: 'حساب بنك الأمان', type: 'assets', parent: 3, subType: 'bank', balance: 42000 },
    { id: 8, code: '112', name: 'العملاء', type: 'assets', parent: 2, balance: 25000 },
    { id: 9, code: '113', name: 'المخزون', type: 'assets', parent: 2, balance: 40000 },
    { id: 10, code: '12', name: 'الأصول الثابتة', type: 'assets', parent: 1 },
    { id: 11, code: '121', name: 'الأراضي والمباني', type: 'assets', parent: 10, balance: 100000 },
    
    // الخصوم
    { id: 12, code: '2', name: 'الخصوم', type: 'liabilities', parent: null },
    { id: 13, code: '21', name: 'الخصوم المتداولة', type: 'liabilities', parent: 12 },
    { id: 14, code: '211', name: 'الموردون', type: 'liabilities', parent: 13, balance: 18000 },
    { id: 15, code: '212', name: 'ضرائب مستحقة', type: 'liabilities', parent: 13, balance: 5000 },

    // حقوق الملكية
    { id: 16, code: '3', name: 'حقوق الملكية', type: 'equity', parent: null },
    { id: 17, code: '31', name: 'رأس المال', type: 'equity', parent: 16, balance: 150000 },
    { id: 18, code: '32', name: 'الأرباح المحتجزة', type: 'equity', parent: 16, balance: 32500 },

    // الإيرادات
    { id: 19, code: '4', name: 'الإيرادات', type: 'revenue', parent: null },
    { id: 20, code: '41', name: 'إيرادات المبيعات', type: 'revenue', parent: 19, balance: 120000 },
    { id: 21, code: '42', name: 'إيرادات أخرى', type: 'revenue', parent: 19, balance: 5000 },

    // المصروفات
    { id: 22, code: '5', name: 'المصروفات', type: 'expenses', parent: null },
    { id: 23, code: '51', name: 'تكلفة البضاعة المباعة', type: 'expenses', parent: 22, balance: 75000 },
    { id: 24, code: '52', name: 'مصروفات الرواتب', type: 'expenses', parent: 22, balance: 25000 },
    { id: 25, code: '53', name: 'مصروفات إدارية', type: 'expenses', parent: 22, balance: 10000 },
  ];

  const journalEntries = Array.from({ length: 20 }, (_, i) => {
    const total = faker.number.float({ min: 100, max: 5000, fractionDigits: 2 });
    return {
      id: i + 1,
      entryNumber: `JE-${String(i + 1).padStart(5, '0')}`,
      date: faker.date.recent(60),
      description: faker.lorem.sentence(),
      totalDebit: total,
      totalCredit: total,
      status: 'Posted',
      details: [
        {
          accountId: faker.helpers.arrayElement([4, 5, 8, 9, 14, 22, 23]).id,
          debit: total,
          credit: 0,
          description: 'تسجيل مدين'
        },
        {
          accountId: faker.helpers.arrayElement([4, 5, 6, 7, 14, 17, 20]).id,
          debit: 0,
          credit: total,
          description: 'تسجيل دائن'
        }
      ]
    };
  });

  const transactions = Array.from({ length: 300 }, (_, i) => {
      const parentAccountIds = new Set(accounts.map(acc => acc.parent).filter(p => p !== null));
      const leafAccounts = accounts.filter(acc => !parentAccountIds.has(acc.id));

      const account = faker.helpers.arrayElement(leafAccounts);
      const isDebit = faker.datatype.boolean();
      const amount = faker.number.float({ min: 50, max: 2000, fractionDigits: 2 });

      return {
          id: i + 1,
          date: faker.date.between({ from: '2024-10-01', to: new Date() }),
          accountId: account.id,
          reference: faker.helpers.arrayElement(['INV-', 'PUR-', 'JE-', 'PAY-']) + faker.string.numeric(5),
          description: faker.finance.transactionDescription(),
          debit: isDebit ? amount : 0,
          credit: !isDebit ? amount : 0,
      };
  });
  transactions.sort((a, b) => new Date(a.date) - new Date(b.date));

  const receiptVouchers = Array.from({ length: 30 }, (_, i) => ({
    id: i + 1,
    voucherNumber: `RV-${String(i + 1).padStart(5, '0')}`,
    date: faker.date.recent(30),
    payerType: 'customer',
    payerId: faker.helpers.arrayElement(customers).id,
    amount: faker.number.float({ min: 100, max: 2500, fractionDigits: 2 }),
    paymentAccountId: faker.helpers.arrayElement([4, 5, 6, 7]).id,
    description: `دفعة من فاتورة رقم INV-${faker.string.numeric(5)}`,
  }));

  return {
    customers,
    suppliers,
    products,
    sales,
    purchases,
    inventoryMovements,
    inventoryCounts,
    accounts,
    journalEntries,
    transactions,
    receiptVouchers,
  };
};

export const AppProvider = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);

  useEffect(() => {
    // Load initial mock data
    const mockData = generateMockData();
    dispatch({ type: 'LOAD_INITIAL_DATA', payload: mockData });
  }, []);

  useEffect(() => {
    // Apply dark mode class to document
    if (state.darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [state.darkMode]);

  const contextValue = {
    state,
    dispatch,
    actions: {
      toggleDarkMode: () => dispatch({ type: 'TOGGLE_DARK_MODE' }),
      toggleSidebar: () => dispatch({ type: 'TOGGLE_SIDEBAR' }),
      addCustomer: (customer) => dispatch({ type: 'ADD_CUSTOMER', payload: customer }),
      addSupplier: (supplier) => dispatch({ type: 'ADD_SUPPLIER', payload: supplier }),
      addProduct: (product) => dispatch({ type: 'ADD_PRODUCT', payload: product }),
      addSale: (sale) => dispatch({ type: 'ADD_SALE', payload: sale }),
      addPurchase: (purchase) => dispatch({ type: 'ADD_PURCHASE', payload: purchase }),
      addJournalEntry: (entry) => dispatch({ type: 'ADD_JOURNAL_ENTRY', payload: entry }),
      updateJournalEntry: (entry) => dispatch({ type: 'UPDATE_JOURNAL_ENTRY', payload: entry }),
      deleteJournalEntry: (id) => dispatch({ type: 'DELETE_JOURNAL_ENTRY', payload: id }),
      addReceiptVoucher: (voucher) => dispatch({ type: 'ADD_RECEIPT_VOUCHER', payload: voucher }),
      addTransactions: (transactions) => dispatch({ type: 'ADD_TRANSACTIONS', payload: transactions }),
    }
  };

  return (
    <AppContext.Provider value={contextValue}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
};
