# نظام إدارة المبيعات والمحاسبة - قاعدة البيانات

## متطلبات التشغيل

### 1. XAMPP
- تأكد من تثبيت XAMPP أو WAMP أو LAMP
- تشغيل Apache و MySQL

### 2. إنشاء قاعدة البيانات
```bash
# افتح phpMyAdmin في المتصفح
http://localhost/phpmyadmin

# أو استخدم MySQL Command Line
mysql -u root -p
```

### 3. تشغيل السكريبت
```sql
-- انسخ والصق محتوى ملف schema.sql في phpMyAdmin
-- أو استخدم الأمر التالي في Command Line
source /path/to/schema.sql
```

## هيكل قاعدة البيانات

### الجداول الرئيسية:

#### 1. إدارة المستخدمين
- `users` - بيانات المستخدمين والصلاحيات

#### 2. إدارة العملاء والموردين
- `customers` - بيانات العملاء
- `suppliers` - بيانات الموردين

#### 3. إدارة المنتجات والمخازن
- `product_categories` - فئات المنتجات
- `units` - وحدات القياس
- `products` - المنتجات والأصناف
- `warehouses` - المخازن
- `product_stock` - مخزون المنتجات
- `inventory_movements` - حركات المخزون

#### 4. المحاسبة العامة
- `chart_of_accounts` - شجرة الحسابات
- `journal_entries` - القيود اليومية
- `journal_entry_details` - تفاصيل القيود

#### 5. المبيعات والمشتريات
- `sales_invoices` - فواتير المبيعات
- `sales_invoice_items` - تفاصيل فواتير المبيعات
- `purchase_invoices` - فواتير المشتريات
- `purchase_invoice_items` - تفاصيل فواتير المشتريات

#### 6. الخزينة والبنوك
- `cash_accounts` - حسابات الصناديق والبنوك
- `payments` - المدفوعات والمقبوضات

#### 7. المصروفات
- `expense_categories` - فئات المصروفات
- `expenses` - المصروفات

#### 8. سجل العمليات
- `audit_log` - سجل جميع العمليات للمراجعة

## البيانات الأولية

السكريبت يحتوي على بيانات أولية شاملة:
- وحدات القياس الأساسية
- فئات المنتجات
- شجرة الحسابات الكاملة
- المخازن الأساسية
- حسابات النقدية
- فئات المصروفات
- مستخدم إداري افتراضي

## الفهارس والأداء

تم إنشاء فهارس لتحسين الأداء على:
- أكواد العملاء والموردين والمنتجات
- أرقام الفواتير والباركود
- التواريخ للتقارير السريعة

## الاتصال من التطبيق

### إعداد الاتصال (PHP)
```php
<?php
$host = 'localhost';
$username = 'root';
$password = '';
$database = 'sales_management_system';

try {
    $pdo = new PDO("mysql:host=$host;dbname=$database;charset=utf8mb4", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch(PDOException $e) {
    die("Connection failed: " . $e->getMessage());
}
?>
```

### إعداد الاتصال (Node.js)
```javascript
const mysql = require('mysql2');

const connection = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'sales_management_system',
  charset: 'utf8mb4'
});
```

## ملاحظات مهمة

1. **الأمان**: غيّر كلمة مرور المستخدم الافتراضي
2. **النسخ الاحتياطي**: انشئ نسخ احتياطية دورية
3. **الصيانة**: راقب أداء القاعدة ونظف البيانات القديمة
4. **الترقية**: استخدم Migration Scripts للتحديثات

## استكشاف الأخطاء

### مشاكل شائعة:
1. **خطأ الاتصال**: تأكد من تشغيل MySQL
2. **مشاكل الترميز**: استخدم UTF-8 دائماً
3. **بطء الاستعلامات**: تحقق من الفهارس
4. **مشاكل الصلاحيات**: تأكد من صلاحيات المستخدم

للمساعدة والدعم، راجع الوثائق أو اتصل بفريق التطوير.
