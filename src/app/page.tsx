"use client";

import { FormEvent, useMemo, useState } from "react";

type Status = "مكتملة" | "بانتظار الطرف الآخر" | "تحتاج مراجعة" | "مسودة";
type Transaction = {
  id: string;
  title: string;
  company: string;
  category: string;
  amount: number;
  date: string;
  status: Status;
};

const initialTransactions: Transaction[] = [
  { id: "TH-2026-0148", title: "توريد قطع غيار صناعية", company: "المتحدة للتجهيزات", category: "توريد معدات", amount: 4850, date: "08 ديسمبر 2026", status: "بانتظار الطرف الآخر" },
  { id: "TH-2026-0147", title: "صيانة أنظمة التبريد", company: "الحلول الفنية الحديثة", category: "خدمات صيانة", amount: 1275, date: "07 ديسمبر 2026", status: "مكتملة" },
  { id: "TH-2026-0146", title: "توريد مواد كهربائية", company: "الأفق للمقاولات", category: "مواد ومستلزمات", amount: 3260, date: "06 ديسمبر 2026", status: "تحتاج مراجعة" },
  { id: "TH-2026-0145", title: "تركيب مضخات مياه", company: "الريادة الهندسية", category: "تركيب وتشغيل", amount: 2100, date: "04 ديسمبر 2026", status: "مكتملة" },
  { id: "TH-2026-0144", title: "توريد أدوات سلامة", company: "درع للصناعات", category: "توريد معدات", amount: 890, date: "02 ديسمبر 2026", status: "مسودة" }
];

const filters = ["الكل", "مكتملة", "بانتظار الطرف الآخر", "تحتاج مراجعة", "مسودة"] as const;

function formatAmount(amount: number) {
  return new Intl.NumberFormat("ar-JO", { maximumFractionDigits: 2 }).format(amount) + " د.أ";
}

function StatusBadge({ status }: { status: Status }) {
  const className = status === "مكتملة" ? "complete" : status === "بانتظار الطرف الآخر" ? "pending" : status === "تحتاج مراجعة" ? "review" : "draft";
  return <span className={`status ${className}`}>{status}</span>;
}

export default function DashboardPage() {
  const [transactions, setTransactions] = useState(initialTransactions);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<(typeof filters)[number]>("الكل");
  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [company, setCompany] = useState("");
  const [amount, setAmount] = useState("");

  const visibleTransactions = useMemo(() => transactions.filter((transaction) => {
    const matchesFilter = filter === "الكل" || transaction.status === filter;
    const search = query.trim().toLowerCase();
    const matchesQuery = !search || [transaction.id, transaction.title, transaction.company].some((value) => value.toLowerCase().includes(search));
    return matchesFilter && matchesQuery;
  }), [transactions, query, filter]);

  const completedCount = transactions.filter((transaction) => transaction.status === "مكتملة").length;
  const pendingCount = transactions.filter((transaction) => transaction.status === "بانتظار الطرف الآخر").length;
  const reviewCount = transactions.filter((transaction) => transaction.status === "تحتاج مراجعة").length;
  const totalValue = transactions.reduce((sum, transaction) => sum + transaction.amount, 0);

  function createTransaction(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsedAmount = Number(amount);
    if (!title.trim() || !company.trim() || !Number.isFinite(parsedAmount) || parsedAmount <= 0) return;
    const nextId = `TH-2026-${String(149 + transactions.length - initialTransactions.length).padStart(4, "0")}`;
    const today = new Intl.DateTimeFormat("ar-JO", { day: "2-digit", month: "long", year: "numeric" }).format(new Date());
    setTransactions((current) => [{
      id: nextId,
      title: title.trim(),
      company: company.trim(),
      category: "معاملة جديدة",
      amount: parsedAmount,
      date: today,
      status: "مسودة"
    }, ...current]);
    setTitle("");
    setCompany("");
    setAmount("");
    setModalOpen(false);
    setFilter("الكل");
    setQuery("");
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand-lockup">
          <div className="brand-mark">ث</div>
          <div><div className="brand-name">ثَبْت</div><div className="brand-caption">توثيق المعاملات التجارية</div></div>
        </div>
        <div className="nav-label">القائمة الرئيسية</div>
        <nav className="nav-list" aria-label="القائمة الرئيسية">
          <button className="nav-item active"><span className="nav-icon">▦</span> نظرة عامة</button>
          <button className="nav-item"><span className="nav-icon">⇄</span> المعاملات</button>
          <button className="nav-item"><span className="nav-icon">▤</span> المستندات</button>
          <button className="nav-item"><span className="nav-icon">◷</span> سجل الأحداث</button>
          <button className="nav-item"><span className="nav-icon">♧</span> الأطراف والشركات</button>
        </nav>
        <div className="sidebar-bottom">
          <div className="nav-label">الإعدادات</div>
          <nav className="nav-list">
            <button className="nav-item"><span className="nav-icon">⚙</span> إعدادات الحساب</button>
          </nav>
          <div className="help-card">
            <strong>تحتاج إلى مساعدة؟</strong>
            <p>تعرف على طريقة توثيق المعاملة ومتابعة مراحلها.</p>
            <button>دليل الاستخدام ←</button>
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumb">مساحة العمل <span aria-hidden="true"> / </span> <strong>نظرة عامة</strong></div>
          <div className="top-actions">
            <button className="icon-button" aria-label="الإشعارات">♧<span className="notification-dot" /></button>
            <div className="profile">
              <div className="avatar">م ش</div>
              <div><strong>مساحة تجريبية</strong><small>إدارة الحساب</small></div>
            </div>
          </div>
        </header>

        <section className="content">
          <div className="page-heading">
            <div>
              <div className="eyebrow">الأربعاء، 9 ديسمبر 2026</div>
              <h1>نظرة عامة</h1>
              <p className="page-subtitle">تابع معاملاتك التجارية وأدلتها من مكان واحد.</p>
            </div>
            <button className="primary-button" onClick={() => setModalOpen(true)}><span>＋</span> إنشاء معاملة جديدة</button>
          </div>

          <div className="stats-grid">
            <article className="stat-card">
              <div className="stat-top"><span>إجمالي المعاملات</span><span className="stat-icon">⇄</span></div>
              <div className="stat-value">{transactions.length}</div>
              <div className="stat-foot">جميع المعاملات المسجلة</div>
            </article>
            <article className="stat-card">
              <div className="stat-top"><span>معاملات مكتملة</span><span className="stat-icon">✓</span></div>
              <div className="stat-value">{completedCount}</div>
              <div className="stat-foot"><span className="stat-trend">مكتملة</span> بعد توثيق مراحلها</div>
            </article>
            <article className="stat-card">
              <div className="stat-top"><span>بانتظار إجراء</span><span className="stat-icon">◷</span></div>
              <div className="stat-value">{pendingCount}</div>
              <div className="stat-foot">بانتظار رد الطرف الآخر</div>
            </article>
            <article className="stat-card">
              <div className="stat-top"><span>قيمة المعاملات</span><span className="stat-icon">د.أ</span></div>
              <div className="stat-value" style={{ fontSize: 22 }}>{formatAmount(totalValue)}</div>
              <div className="stat-foot">{reviewCount} معاملات تحتاج مراجعة</div>
            </article>
          </div>

          <section className="panel">
            <div className="panel-header">
              <div><div className="panel-title">أحدث المعاملات</div><div className="panel-note">ملخص المعاملات المسجلة في مساحة العمل</div></div>
              <div className="list-toolbar">
                <label className="search-box"><span aria-hidden="true">⌕</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="ابحث عن معاملة..." aria-label="ابحث عن معاملة" /></label>
                <select className="filter-select" value={filter} onChange={(event) => setFilter(event.target.value as (typeof filters)[number])} aria-label="تصفية حسب الحالة">
                  {filters.map((item) => <option key={item} value={item}>{item === "الكل" ? "كل الحالات" : item}</option>)}
                </select>
              </div>
            </div>
            <div className="table-wrap">
              <table>
                <thead><tr><th>رقم المعاملة</th><th>المعاملة / الطرف</th><th>القيمة</th><th>تاريخ الإنشاء</th><th>الحالة</th></tr></thead>
                <tbody>
                  {visibleTransactions.map((transaction) => (
                    <tr key={transaction.id}>
                      <td><span className="tx-ref">{transaction.id}</span></td>
                      <td><div className="company-cell"><strong>{transaction.title}</strong><small>{transaction.company} · {transaction.category}</small></div></td>
                      <td><span className="amount">{formatAmount(transaction.amount)}</span></td>
                      <td>{transaction.date}</td>
                      <td><StatusBadge status={transaction.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {visibleTransactions.length === 0 && <div className="empty-state">لا توجد معاملات تطابق البحث الحالي.</div>}
            </div>
          </section>
          <p className="footer-note">هذه نسخة واجهة أولية ببيانات تجريبية محفوظة في حالة الصفحة فقط. لم يتم بعد ربط قاعدة بيانات أو اعتماد هذه السجلات كأدلة تجارية.</p>
        </section>
      </main>

      {modalOpen && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setModalOpen(false); }}>
          <section className="modal" role="dialog" aria-modal="true" aria-labelledby="new-transaction-title">
            <div className="modal-header"><h2 id="new-transaction-title">إنشاء معاملة جديدة</h2><button className="icon-button" onClick={() => setModalOpen(false)} aria-label="إغلاق">×</button></div>
            <form onSubmit={createTransaction}>
              <div className="modal-body">
                <div className="field"><label htmlFor="transaction-title">عنوان المعاملة</label><input id="transaction-title" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="مثال: توريد معدات صيانة" required /></div>
                <div className="field"><label htmlFor="transaction-company">الطرف المقابل</label><input id="transaction-company" value={company} onChange={(event) => setCompany(event.target.value)} placeholder="اسم الشركة أو المنشأة" required /></div>
                <div className="field"><label htmlFor="transaction-amount">القيمة التقديرية (دينار أردني)</label><input id="transaction-amount" type="number" min="0.01" step="0.01" value={amount} onChange={(event) => setAmount(event.target.value)} placeholder="0.00" required /></div>
              </div>
              <div className="modal-footer"><button type="submit" className="primary-button">حفظ كمسودة</button><button type="button" className="primary-button secondary-button" onClick={() => setModalOpen(false)}>إلغاء</button></div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
