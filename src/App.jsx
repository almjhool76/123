import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AppProvider } from './contexts/AppContext';

// Layout & Placeholders
import Layout from './components/Layout/Layout';
import Placeholder from './components/UI/Placeholder';

// Pages
import Dashboard from './pages/Dashboard';
// Sales
import SalesInvoices from './pages/Sales/SalesInvoices';
// Purchases
import PurchaseInvoices from './pages/Purchases/PurchaseInvoices';
// Customers
import CustomersList from './pages/Customers/CustomersList';
import NewCustomer from './pages/Customers/NewCustomer';
import CustomerStatements from './pages/Customers/CustomerStatements';
// Suppliers
import SuppliersList from './pages/Suppliers/SuppliersList';
import NewSupplier from './pages/Suppliers/NewSupplier';
import SupplierStatements from './pages/Suppliers/SupplierStatements';
// Inventory
import ProductsList from './pages/Inventory/ProductsList';
import NewProduct from './pages/Inventory/NewProduct';
import InventoryMovements from './pages/Inventory/InventoryMovements';
import InventoryCount from './pages/Inventory/InventoryCount';
// Accounting
import ChartOfAccounts from './pages/Accounting/ChartOfAccounts';
import JournalEntries from './pages/Accounting/JournalEntries';
import NewJournalEntry from './pages/Accounting/NewJournalEntry';
import GeneralLedger from './pages/Accounting/GeneralLedger';
import BalanceSheet from './pages/Accounting/BalanceSheet';
// Treasury
import CashAccounts from './pages/Treasury/CashAccounts';
import BankAccounts from './pages/Treasury/BankAccounts';
import ReceiptVouchers from './pages/Treasury/ReceiptVouchers';
import NewReceiptVoucher from './pages/Treasury/NewReceiptVoucher';
// Reports
import SalesReports from './pages/Reports/SalesReports';
import PurchaseReports from './pages/Reports/PurchaseReports';
import InventoryReports from './pages/Reports/InventoryReports';
import FinancialReports from './pages/Reports/FinancialReports';


function App() {
  return (
    <AppProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Dashboard />} />
            
            {/* Sales */}
            <Route path="sales/invoices" element={<SalesInvoices />} />
            <Route path="sales/new" element={<Placeholder title="فاتورة مبيعات جديدة" />} />
            <Route path="sales/returns" element={<Placeholder title="مرتجعات المبيعات" />} />
            <Route path="sales/quotes" element={<Placeholder title="عروض الأسعار" />} />

            {/* Purchases */}
            <Route path="purchases/invoices" element={<PurchaseInvoices />} />
            <Route path="purchases/new" element={<Placeholder title="فاتورة مشتريات جديدة" />} />
            <Route path="purchases/returns" element={<Placeholder title="مرتجعات المشتريات" />} />
            <Route path="purchases/orders" element={<Placeholder title="طلبات الشراء" />} />

            {/* Customers */}
            <Route path="customers/list" element={<CustomersList />} />
            <Route path="customers/new" element={<NewCustomer />} />
            <Route path="customers/statements" element={<CustomerStatements />} />

            {/* Suppliers */}
            <Route path="suppliers/list" element={<SuppliersList />} />
            <Route path="suppliers/new" element={<NewSupplier />} />
            <Route path="suppliers/statements" element={<SupplierStatements />} />

            {/* Inventory */}
            <Route path="inventory/products" element={<ProductsList />} />
            <Route path="inventory/products/new" element={<NewProduct />} />
            <Route path="inventory/movements" element={<InventoryMovements />} />
            <Route path="inventory/count" element={<InventoryCount />} />

            {/* Accounting */}
            <Route path="accounting/chart" element={<ChartOfAccounts />} />
            <Route path="accounting/entries" element={<JournalEntries />} />
            <Route path="accounting/entries/new" element={<NewJournalEntry />} />
            <Route path="accounting/entries/edit/:id" element={<NewJournalEntry />} />
            <Route path="accounting/ledger" element={<GeneralLedger />} />
            <Route path="accounting/balance-sheet" element={<BalanceSheet />} />

            {/* Treasury */}
            <Route path="treasury/cash" element={<CashAccounts />} />
            <Route path="treasury/banks" element={<BankAccounts />} />
            <Route path="treasury/receipts" element={<ReceiptVouchers />} />
            <Route path="treasury/receipts/new" element={<NewReceiptVoucher />} />
            <Route path="treasury/payments" element={<Placeholder title="إيصالات الدفع" />} />

            {/* Reports */}
            <Route path="reports/sales" element={<SalesReports />} />
            <Route path="reports/purchases" element={<PurchaseReports />} />
            <Route path="reports/inventory" element={<InventoryReports />} />
            <Route path="reports/financial" element={<FinancialReports />} />
            
          </Route>
        </Routes>
      </Router>
    </AppProvider>
  );
}

export default App;
