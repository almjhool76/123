-- نظام إدارة المبيعات والمحاسبة - سكريبت قاعدة البيانات MySQL
-- إنشاء قاعدة البيانات
CREATE DATABASE IF NOT EXISTS sales_management_system 
CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE sales_management_system;

-- جدول المستخدمين
CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    role ENUM('admin', 'manager', 'accountant', 'cashier', 'warehouse', 'sales') NOT NULL,
    permissions JSON,
    status ENUM('active', 'inactive', 'suspended') DEFAULT 'active',
    last_login TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- جدول العملاء
CREATE TABLE customers (
    id INT PRIMARY KEY AUTO_INCREMENT,
    code VARCHAR(20) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100),
    phone VARCHAR(20),
    mobile VARCHAR(20),
    address TEXT,
    city VARCHAR(50),
    country VARCHAR(50),
    tax_number VARCHAR(50),
    customer_type ENUM('individual', 'company') DEFAULT 'individual',
    category ENUM('regular', 'vip', 'wholesale') DEFAULT 'regular',
    credit_limit DECIMAL(15,2) DEFAULT 0.00,
    payment_terms INT DEFAULT 30, -- أيام الدفع
    discount_percentage DECIMAL(5,2) DEFAULT 0.00,
    status ENUM('active', 'inactive', 'blocked') DEFAULT 'active',
    notes TEXT,
    created_by INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by) REFERENCES users(id)
);

-- جدول الموردين
CREATE TABLE suppliers (
    id INT PRIMARY KEY AUTO_INCREMENT,
    code VARCHAR(20) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100),
    phone VARCHAR(20),
    mobile VARCHAR(20),
    address TEXT,
    city VARCHAR(50),
    country VARCHAR(50),
    tax_number VARCHAR(50),
    supplier_type ENUM('local', 'international', 'agent') DEFAULT 'local',
    payment_terms INT DEFAULT 30,
    status ENUM('active', 'inactive') DEFAULT 'active',
    notes TEXT,
    created_by INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by) REFERENCES users(id)
);

-- جدول فئات المنتجات
CREATE TABLE product_categories (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    parent_id INT NULL,
    status ENUM('active', 'inactive') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (parent_id) REFERENCES product_categories(id)
);

-- جدول وحدات القياس
CREATE TABLE units (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(50) NOT NULL,
    symbol VARCHAR(10) NOT NULL,
    type ENUM('basic', 'compound') DEFAULT 'basic',
    base_unit_id INT NULL,
    conversion_factor DECIMAL(10,4) DEFAULT 1.0000,
    FOREIGN KEY (base_unit_id) REFERENCES units(id)
);

-- جدول المنتجات
CREATE TABLE products (
    id INT PRIMARY KEY AUTO_INCREMENT,
    code VARCHAR(20) UNIQUE NOT NULL,
    barcode VARCHAR(50) UNIQUE,
    name VARCHAR(150) NOT NULL,
    description TEXT,
    category_id INT,
    unit_id INT,
    cost_price DECIMAL(15,4) DEFAULT 0.0000,
    sale_price DECIMAL(15,4) DEFAULT 0.0000,
    wholesale_price DECIMAL(15,4) DEFAULT 0.0000,
    min_sale_price DECIMAL(15,4) DEFAULT 0.0000,
    track_inventory BOOLEAN DEFAULT TRUE,
    min_stock DECIMAL(10,2) DEFAULT 0.00,
    max_stock DECIMAL(10,2) DEFAULT 0.00,
    reorder_point DECIMAL(10,2) DEFAULT 0.00,
    tax_rate DECIMAL(5,2) DEFAULT 0.00,
    status ENUM('active', 'inactive', 'discontinued') DEFAULT 'active',
    image_url VARCHAR(255),
    notes TEXT,
    created_by INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES product_categories(id),
    FOREIGN KEY (unit_id) REFERENCES units(id),
    FOREIGN KEY (created_by) REFERENCES users(id)
);

-- جدول المخازن
CREATE TABLE warehouses (
    id INT PRIMARY KEY AUTO_INCREMENT,
    code VARCHAR(20) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    address TEXT,
    manager_id INT,
    status ENUM('active', 'inactive') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (manager_id) REFERENCES users(id)
);

-- جدول مخزون المنتجات
CREATE TABLE product_stock (
    id INT PRIMARY KEY AUTO_INCREMENT,
    product_id INT NOT NULL,
    warehouse_id INT NOT NULL,
    quantity DECIMAL(10,2) DEFAULT 0.00,
    reserved_quantity DECIMAL(10,2) DEFAULT 0.00,
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id),
    FOREIGN KEY (warehouse_id) REFERENCES warehouses(id),
    UNIQUE KEY unique_product_warehouse (product_id, warehouse_id)
);

-- جدول شجرة الحسابات
CREATE TABLE chart_of_accounts (
    id INT PRIMARY KEY AUTO_INCREMENT,
    code VARCHAR(20) UNIQUE NOT NULL,
    name VARCHAR(150) NOT NULL,
    account_type ENUM('assets', 'liabilities', 'equity', 'revenue', 'expenses') NOT NULL,
    parent_id INT NULL,
    level INT DEFAULT 1,
    is_control BOOLEAN DEFAULT FALSE,
    currency VARCHAR(3) DEFAULT 'LYD',
    opening_balance DECIMAL(15,2) DEFAULT 0.00,
    current_balance DECIMAL(15,2) DEFAULT 0.00,
    status ENUM('active', 'inactive') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (parent_id) REFERENCES chart_of_accounts(id)
);

-- جدول القيود اليومية
CREATE TABLE journal_entries (
    id INT PRIMARY KEY AUTO_INCREMENT,
    entry_number VARCHAR(20) UNIQUE NOT NULL,
    entry_date DATE NOT NULL,
    reference VARCHAR(50),
    description TEXT NOT NULL,
    total_debit DECIMAL(15,2) NOT NULL,
    total_credit DECIMAL(15,2) NOT NULL,
    status ENUM('draft', 'posted', 'cancelled') DEFAULT 'draft',
    created_by INT,
    posted_by INT NULL,
    posted_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by) REFERENCES users(id),
    FOREIGN KEY (posted_by) REFERENCES users(id)
);

-- جدول تفاصيل القيود
CREATE TABLE journal_entry_details (
    id INT PRIMARY KEY AUTO_INCREMENT,
    journal_entry_id INT NOT NULL,
    account_id INT NOT NULL,
    debit_amount DECIMAL(15,2) DEFAULT 0.00,
    credit_amount DECIMAL(15,2) DEFAULT 0.00,
    description TEXT,
    FOREIGN KEY (journal_entry_id) REFERENCES journal_entries(id) ON DELETE CASCADE,
    FOREIGN KEY (account_id) REFERENCES chart_of_accounts(id)
);

-- جدول فواتير المبيعات
CREATE TABLE sales_invoices (
    id INT PRIMARY KEY AUTO_INCREMENT,
    invoice_number VARCHAR(20) UNIQUE NOT NULL,
    invoice_type ENUM('sales', 'proforma', 'return') DEFAULT 'sales',
    customer_id INT NOT NULL,
    warehouse_id INT NOT NULL,
    invoice_date DATE NOT NULL,
    due_date DATE,
    currency VARCHAR(3) DEFAULT 'LYD',
    exchange_rate DECIMAL(10,4) DEFAULT 1.0000,
    subtotal DECIMAL(15,2) NOT NULL,
    discount_percentage DECIMAL(5,2) DEFAULT 0.00,
    discount_amount DECIMAL(15,2) DEFAULT 0.00,
    tax_amount DECIMAL(15,2) DEFAULT 0.00,
    total_amount DECIMAL(15,2) NOT NULL,
    paid_amount DECIMAL(15,2) DEFAULT 0.00,
    payment_status ENUM('unpaid', 'partial', 'paid', 'overdue') DEFAULT 'unpaid',
    status ENUM('draft', 'confirmed', 'delivered', 'cancelled', 'returned') DEFAULT 'draft',
    payment_terms VARCHAR(100),
    notes TEXT,
    created_by INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES customers(id),
    FOREIGN KEY (warehouse_id) REFERENCES warehouses(id),
    FOREIGN KEY (created_by) REFERENCES users(id)
);

-- جدول تفاصيل فواتير المبيعات
CREATE TABLE sales_invoice_items (
    id INT PRIMARY KEY AUTO_INCREMENT,
    invoice_id INT NOT NULL,
    product_id INT NOT NULL,
    quantity DECIMAL(10,2) NOT NULL,
    unit_price DECIMAL(15,4) NOT NULL,
    discount_percentage DECIMAL(5,2) DEFAULT 0.00,
    discount_amount DECIMAL(15,2) DEFAULT 0.00,
    tax_rate DECIMAL(5,2) DEFAULT 0.00,
    tax_amount DECIMAL(15,2) DEFAULT 0.00,
    total_amount DECIMAL(15,2) NOT NULL,
    cost_price DECIMAL(15,4) DEFAULT 0.0000,
    FOREIGN KEY (invoice_id) REFERENCES sales_invoices(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id)
);

-- جدول فواتير المشتريات
CREATE TABLE purchase_invoices (
    id INT PRIMARY KEY AUTO_INCREMENT,
    invoice_number VARCHAR(20) UNIQUE NOT NULL,
    supplier_invoice_number VARCHAR(50),
    invoice_type ENUM('purchase', 'return') DEFAULT 'purchase',
    supplier_id INT NOT NULL,
    warehouse_id INT NOT NULL,
    invoice_date DATE NOT NULL,
    due_date DATE,
    currency VARCHAR(3) DEFAULT 'LYD',
    exchange_rate DECIMAL(10,4) DEFAULT 1.0000,
    subtotal DECIMAL(15,2) NOT NULL,
    additional_costs DECIMAL(15,2) DEFAULT 0.00,
    tax_amount DECIMAL(15,2) DEFAULT 0.00,
    total_amount DECIMAL(15,2) NOT NULL,
    paid_amount DECIMAL(15,2) DEFAULT 0.00,
    payment_status ENUM('unpaid', 'partial', 'paid', 'overdue') DEFAULT 'unpaid',
    status ENUM('draft', 'confirmed', 'received', 'cancelled', 'returned') DEFAULT 'draft',
    notes TEXT,
    created_by INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (supplier_id) REFERENCES suppliers(id),
    FOREIGN KEY (warehouse_id) REFERENCES warehouses(id),
    FOREIGN KEY (created_by) REFERENCES users(id)
);

-- جدول تفاصيل فواتير المشتريات
CREATE TABLE purchase_invoice_items (
    id INT PRIMARY KEY AUTO_INCREMENT,
    invoice_id INT NOT NULL,
    product_id INT NOT NULL,
    quantity DECIMAL(10,2) NOT NULL,
    unit_cost DECIMAL(15,4) NOT NULL,
    additional_costs DECIMAL(15,2) DEFAULT 0.00,
    tax_rate DECIMAL(5,2) DEFAULT 0.00,
    tax_amount DECIMAL(15,2) DEFAULT 0.00,
    total_amount DECIMAL(15,2) NOT NULL,
    FOREIGN KEY (invoice_id) REFERENCES purchase_invoices(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id)
);

-- جدول حركات المخزون
CREATE TABLE inventory_movements (
    id INT PRIMARY KEY AUTO_INCREMENT,
    movement_type ENUM('in', 'out', 'transfer', 'adjustment') NOT NULL,
    reference_type ENUM('sales', 'purchase', 'transfer', 'adjustment', 'return') NOT NULL,
    reference_id INT,
    product_id INT NOT NULL,
    warehouse_id INT NOT NULL,
    quantity DECIMAL(10,2) NOT NULL,
    unit_cost DECIMAL(15,4) DEFAULT 0.0000,
    movement_date DATETIME NOT NULL,
    notes TEXT,
    created_by INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id),
    FOREIGN KEY (warehouse_id) REFERENCES warehouses(id),
    FOREIGN KEY (created_by) REFERENCES users(id)
);

-- جدول الصناديق والبنوك
CREATE TABLE cash_accounts (
    id INT PRIMARY KEY AUTO_INCREMENT,
    account_id INT NOT NULL,
    name VARCHAR(100) NOT NULL,
    type ENUM('cash', 'bank') NOT NULL,
    currency VARCHAR(3) DEFAULT 'LYD',
    opening_balance DECIMAL(15,2) DEFAULT 0.00,
    current_balance DECIMAL(15,2) DEFAULT 0.00,
    bank_name VARCHAR(100),
    account_number VARCHAR(50),
    status ENUM('active', 'inactive') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (account_id) REFERENCES chart_of_accounts(id)
);

-- جدول المدفوعات
CREATE TABLE payments (
    id INT PRIMARY KEY AUTO_INCREMENT,
    payment_number VARCHAR(20) UNIQUE NOT NULL,
    payment_type ENUM('receipt', 'payment') NOT NULL,
    payment_method ENUM('cash', 'check', 'transfer', 'credit_card') NOT NULL,
    reference_type ENUM('sales', 'purchase', 'expense', 'other') NOT NULL,
    reference_id INT,
    customer_id INT NULL,
    supplier_id INT NULL,
    cash_account_id INT NOT NULL,
    amount DECIMAL(15,2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'LYD',
    exchange_rate DECIMAL(10,4) DEFAULT 1.0000,
    payment_date DATE NOT NULL,
    check_number VARCHAR(50),
    check_date DATE,
    bank_name VARCHAR(100),
    description TEXT,
    status ENUM('pending', 'cleared', 'bounced', 'cancelled') DEFAULT 'cleared',
    created_by INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES customers(id),
    FOREIGN KEY (supplier_id) REFERENCES suppliers(id),
    FOREIGN KEY (cash_account_id) REFERENCES cash_accounts(id),
    FOREIGN KEY (created_by) REFERENCES users(id)
);

-- جدول المصروفات
CREATE TABLE expenses (
    id INT PRIMARY KEY AUTO_INCREMENT,
    expense_number VARCHAR(20) UNIQUE NOT NULL,
    expense_category_id INT NOT NULL,
    amount DECIMAL(15,2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'LYD',
    expense_date DATE NOT NULL,
    payment_method ENUM('cash', 'check', 'transfer') NOT NULL,
    cash_account_id INT NOT NULL,
    description TEXT NOT NULL,
    receipt_number VARCHAR(50),
    supplier_id INT NULL,
    tax_amount DECIMAL(15,2) DEFAULT 0.00,
    status ENUM('pending', 'approved', 'paid', 'cancelled') DEFAULT 'pending',
    created_by INT,
    approved_by INT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (cash_account_id) REFERENCES cash_accounts(id),
    FOREIGN KEY (supplier_id) REFERENCES suppliers(id),
    FOREIGN KEY (created_by) REFERENCES users(id),
    FOREIGN KEY (approved_by) REFERENCES users(id)
);

-- جدول فئات المصروفات
CREATE TABLE expense_categories (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    account_id INT NOT NULL,
    description TEXT,
    status ENUM('active', 'inactive') DEFAULT 'active',
    FOREIGN KEY (account_id) REFERENCES chart_of_accounts(id)
);

-- جدول سجل العمليات (Audit Log)
CREATE TABLE audit_log (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    table_name VARCHAR(50) NOT NULL,
    record_id INT NOT NULL,
    action ENUM('create', 'update', 'delete') NOT NULL,
    old_values JSON,
    new_values JSON,
    ip_address VARCHAR(45),
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- بيانات أولية

-- إدراج وحدات القياس الأساسية
INSERT INTO units (name, symbol, type) VALUES
('قطعة', 'قطعة', 'basic'),
('كيلو جرام', 'كجم', 'basic'),
('متر', 'م', 'basic'),
('لتر', 'لتر', 'basic'),
('كرتونة', 'كرتونة', 'basic'),
('صندوق', 'صندوق', 'basic'),
('دزينة', 'دزينة', 'basic');

-- إدراج فئات المنتجات الأساسية
INSERT INTO product_categories (name, description) VALUES
('إلكترونيات', 'أجهزة إلكترونية ومكوناتها'),
('أغذية ومشروبات', 'منتجات غذائية ومشروبات'),
('ملابس', 'ملابس رجالية ونسائية وأطفال'),
('أدوات منزلية', 'أدوات وأجهزة منزلية'),
('قرطاسية', 'مستلزمات مكتبية وقرطاسية'),
('أدوية', 'أدوية ومستلزمات طبية');

-- إدراج شجرة الحسابات الأساسية
INSERT INTO chart_of_accounts (code, name, account_type, level) VALUES
-- الأصول
('1000', 'الأصول', 'assets', 1),
('1100', 'الأصول المتداولة', 'assets', 2),
('1110', 'النقدية', 'assets', 3),
('1111', 'الصندوق الرئيسي', 'assets', 4),
('1112', 'البنك الأهلي', 'assets', 4),
('1120', 'العملاء', 'assets', 3),
('1130', 'المخزون', 'assets', 3),
('1200', 'الأصول الثابتة', 'assets', 2),
('1210', 'الأراضي والمباني', 'assets', 3),
('1220', 'الأثاث والمعدات', 'assets', 3),

-- الخصوم
('2000', 'الخصوم', 'liabilities', 1),
('2100', 'الخصوم المتداولة', 'liabilities', 2),
('2110', 'الموردون', 'liabilities', 3),
('2120', 'الضرائب المستحقة', 'liabilities', 3),
('2200', 'الخصوم طويلة الأجل', 'liabilities', 2),
('2210', 'القروض طويلة الأجل', 'liabilities', 3),

-- حقوق الملكية
('3000', 'حقوق الملكية', 'equity', 1),
('3100', 'رأس المال', 'equity', 2),
('3200', 'الأرباح المحتجزة', 'equity', 2),

-- الإيرادات
('4000', 'الإيرادات', 'revenue', 1),
('4100', 'إيرادات المبيعات', 'revenue', 2),
('4200', 'إيرادات أخرى', 'revenue', 2),

-- المصروفات
('5000', 'المصروفات', 'expenses', 1),
('5100', 'تكلفة البضاعة المباعة', 'expenses', 2),
('5200', 'مصروفات التشغيل', 'expenses', 2),
('5210', 'مصروفات الرواتب', 'expenses', 3),
('5220', 'مصروفات الإيجار', 'expenses', 3),
('5230', 'مصروفات الكهرباء والمياه', 'expenses', 3),
('5240', 'مصروفات التسويق', 'expenses', 3);

-- تحديث parent_id في شجرة الحسابات
UPDATE chart_of_accounts SET parent_id = 1 WHERE code IN ('1100', '1200');
UPDATE chart_of_accounts SET parent_id = 2 WHERE code IN ('1110', '1120', '1130');
UPDATE chart_of_accounts SET parent_id = 3 WHERE code IN ('1111', '1112');
UPDATE chart_of_accounts SET parent_id = 6 WHERE code IN ('2100', '2200');
UPDATE chart_of_accounts SET parent_id = 7 WHERE code IN ('2110', '2120');
UPDATE chart_of_accounts SET parent_id = 9 WHERE code = '2210';
UPDATE chart_of_accounts SET parent_id = 10 WHERE code IN ('3100', '3200');
UPDATE chart_of_accounts SET parent_id = 12 WHERE code IN ('4100', '4200');
UPDATE chart_of_accounts SET parent_id = 15 WHERE code IN ('5100', '5200');
UPDATE chart_of_accounts SET parent_id = 17 WHERE code IN ('5210', '5220', '5230', '5240');

-- إدراج مخازن أساسية
INSERT INTO warehouses (code, name, address, status) VALUES
('WH001', 'المخزن الرئيسي', 'المنطقة الصناعية - طرابلس', 'active'),
('WH002', 'مخزن الفرع الثاني', 'شارع الجمهورية - بنغازي', 'active');

-- إدراج حسابات النقدية
INSERT INTO cash_accounts (account_id, name, type, currency, opening_balance, current_balance) VALUES
(4, 'الصندوق الرئيسي', 'cash', 'LYD', 10000.00, 10000.00),
(5, 'البنك الأهلي', 'bank', 'LYD', 50000.00, 50000.00);

-- إدراج فئات المصروفات
INSERT INTO expense_categories (name, account_id, description) VALUES
('رواتب الموظفين', 18, 'رواتب ومكافآت الموظفين'),
('إيجار المحل', 19, 'إيجار المحلات والمكاتب'),
('فواتير الكهرباء', 20, 'فواتير الكهرباء والمياه'),
('التسويق والإعلان', 21, 'مصروفات التسويق والدعاية');

-- إدراج مستخدم إداري افتراضي
INSERT INTO users (username, email, password_hash, full_name, role, permissions, status) VALUES
('admin', 'admin@company.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'مدير النظام', 'admin', '["all"]', 'active');

-- إنشاء الفهارس لتحسين الأداء
CREATE INDEX idx_customers_code ON customers(code);
CREATE INDEX idx_customers_name ON customers(name);
CREATE INDEX idx_suppliers_code ON suppliers(code);
CREATE INDEX idx_suppliers_name ON suppliers(name);
CREATE INDEX idx_products_code ON products(code);
CREATE INDEX idx_products_barcode ON products(barcode);
CREATE INDEX idx_products_name ON products(name);
CREATE INDEX idx_sales_invoices_number ON sales_invoices(invoice_number);
CREATE INDEX idx_sales_invoices_date ON sales_invoices(invoice_date);
CREATE INDEX idx_purchase_invoices_number ON purchase_invoices(invoice_number);
CREATE INDEX idx_purchase_invoices_date ON purchase_invoices(invoice_date);
CREATE INDEX idx_inventory_movements_date ON inventory_movements(movement_date);
CREATE INDEX idx_payments_date ON payments(payment_date);
CREATE INDEX idx_journal_entries_date ON journal_entries(entry_date);
