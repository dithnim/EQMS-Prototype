import { useDatabase } from '../context/DatabaseContext';

const Reports = () => {
  const { currentUser, equipment, records, requests } = useDatabase();

  if (!currentUser || currentUser.role !== 'university_admin') return null;

  // ── Computed stats ──────────────────────────────────────────
  const totalItems = equipment.length;
  const available = equipment.filter(e => e.status === 'Available').length;
  const borrowed = equipment.filter(e => e.status === 'Borrowed').length;
  const overdue = equipment.filter(e => e.status === 'Overdue').length;
  const maintenance = equipment.filter(e => e.status === 'Maintenance').length;
  const decommissioned = equipment.filter(e => e.status === 'Decommissioned').length;

  // Utilization per item: (# times borrowed / total days tracked) approx
  const itemUsage = equipment.map(item => {
    const itemRecords = records.filter(r => r.itemId === item.itemId);
    const overdueCount = itemRecords.filter(r => r.isOverdue || (r.actualReturnDate && new Date(r.actualReturnDate) > new Date(r.returnDeadline))).length;
    return {
      ...item,
      loanCount: itemRecords.length,
      overdueCount,
      activeNow: itemRecords.some(r => r.actualReturnDate === null)
    };
  }).sort((a, b) => b.loanCount - a.loanCount);

  // Category breakdown
  const categories = [...new Set(equipment.map(e => e.category))];
  const categoryStats = categories.map(cat => {
    const items = equipment.filter(e => e.category === cat);
    const catRecords = records.filter(r => items.some(i => i.itemId === r.itemId));
    return {
      category: cat,
      total: items.length,
      loans: catRecords.length,
      available: items.filter(i => i.status === 'Available').length
    };
  }).sort((a, b) => b.loans - a.loans);

  // Overdue incidents (all records that had/have overdue)
  const overdueRecords = records.filter(r =>
    r.isOverdue || (r.actualReturnDate && new Date(r.actualReturnDate) > new Date(r.returnDeadline))
  ).sort((a, b) => new Date(b.returnDeadline) - new Date(a.returnDeadline));

  // Most active borrowers
  const borrowerMap = {};
  records.forEach(r => {
    if (!borrowerMap[r.borrowerId]) borrowerMap[r.borrowerId] = { name: r.borrowerName, phone: r.borrowerPhone, count: 0, overdues: 0 };
    borrowerMap[r.borrowerId].count++;
    if (r.isOverdue || (r.actualReturnDate && new Date(r.actualReturnDate) > new Date(r.returnDeadline))) {
      borrowerMap[r.borrowerId].overdues++;
    }
  });
  const topBorrowers = Object.values(borrowerMap).sort((a, b) => b.count - a.count).slice(0, 5);

  // ── CSV Export ──────────────────────────────────────────────
  const exportCSV = () => {
    const rows = [
      ['Record ID', 'Item Name', 'Serial Number', 'Borrower', 'Phone', 'Borrow Date', 'Return Deadline', 'Actual Return', 'Condition', 'Overdue']
    ];
    records.forEach(r => {
      rows.push([
        r.recordId,
        r.itemName,
        r.serialNumber,
        r.borrowerName,
        r.borrowerPhone,
        new Date(r.borrowDate).toLocaleDateString(),
        new Date(r.returnDeadline).toLocaleDateString(),
        r.actualReturnDate ? new Date(r.actualReturnDate).toLocaleDateString() : 'Still on Loan',
        r.conditionOnReturn || 'N/A',
        r.isOverdue ? 'Yes' : 'No'
      ]);
    });
    const csv = rows.map(row => row.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `equiptrack-loans-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportEquipmentCSV = () => {
    const rows = [['Item ID', 'Name', 'Serial Number', 'Category', 'Owner', 'Status', 'Total Loans', 'Overdue Incidents']];
    itemUsage.forEach(item => {
      rows.push([item.itemId, item.name, item.serialNumber, item.category, item.ownerName, item.status, item.loanCount, item.overdueCount]);
    });
    const csv = rows.map(row => row.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `equiptrack-inventory-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col gap-stack_lg">
      {/* Header */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-headline-lg text-headline-lg text-on-background">Reports & Analytics</h2>
          <p className="font-body-md text-body-md text-on-surface-variant mt-1">
            Inventory utilization, borrow trends, and overdue incident summaries.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={exportEquipmentCSV}
            className="bg-surface border border-outline hover:bg-surface-container-high text-on-surface font-body-md text-sm font-semibold px-4 py-2.5 rounded-lg flex items-center gap-1.5 transition-colors shadow-sm"
          >
            <span className="material-symbols-outlined text-sm">download</span>
            Inventory CSV
          </button>
          <button
            onClick={exportCSV}
            className="bg-primary hover:bg-primary/95 text-on-primary font-body-md text-sm font-semibold px-4 py-2.5 rounded-lg flex items-center gap-1.5 transition-colors shadow-sm"
          >
            <span className="material-symbols-outlined text-sm">download</span>
            Loan History CSV
          </button>
        </div>
      </header>

      {/* Inventory Status Overview */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-gutter">
        {[
          { label: 'Total Items', value: totalItems, icon: 'inventory_2', color: 'bg-primary-fixed text-on-primary-fixed' },
          { label: 'Available', value: available, icon: 'check_circle', color: 'bg-secondary-fixed text-on-secondary-fixed' },
          { label: 'On Loan', value: borrowed, icon: 'hourglass_top', color: 'bg-surface-container-high text-on-surface' },
          { label: 'Overdue', value: overdue, icon: 'warning', color: 'bg-error-container text-on-error-container font-bold' },
          { label: 'Maintenance', value: maintenance, icon: 'build', color: 'bg-tertiary-container/20 text-on-tertiary-container' },
          { label: 'Decommissioned', value: decommissioned, icon: 'delete_forever', color: 'bg-surface-container-highest text-on-surface-variant' }
        ].map((s, i) => (
          <div key={i} className="bg-surface-container-lowest p-4 rounded-xl border border-surface-container-highest shadow-sm flex flex-col">
            <div className={`w-8 h-8 rounded-full ${s.color} flex items-center justify-center mb-2`}>
              <span className="material-symbols-outlined text-sm">{s.icon}</span>
            </div>
            <p className="font-label-sm-caps text-[10px] text-on-surface-variant uppercase tracking-wider">{s.label}</p>
            <p className="font-headline-xl text-headline-xl text-on-background font-bold">{s.value}</p>
          </div>
        ))}
      </div>

      {/* Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter">

        {/* Equipment Utilization Table */}
        <div className="lg:col-span-8 bg-surface-container-lowest rounded-xl border border-surface-container-highest shadow-sm overflow-hidden">
          <div className="p-5 border-b border-surface-container-highest bg-surface-bright">
            <h3 className="font-headline-md text-headline-md text-on-background font-semibold">Equipment Utilization</h3>
            <p className="font-body-md text-xs text-on-surface-variant mt-0.5">Sorted by total loans (all time)</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-container-low border-b border-surface-container-highest">
                  <th className="p-4 font-label-sm-caps text-label-sm-caps text-on-surface-variant font-semibold">Item</th>
                  <th className="p-4 font-label-sm-caps text-label-sm-caps text-on-surface-variant font-semibold">Category</th>
                  <th className="p-4 font-label-sm-caps text-label-sm-caps text-on-surface-variant font-semibold">Total Loans</th>
                  <th className="p-4 font-label-sm-caps text-label-sm-caps text-on-surface-variant font-semibold">Overdue</th>
                  <th className="p-4 font-label-sm-caps text-label-sm-caps text-on-surface-variant font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-container-highest">
                {itemUsage.map((item) => (
                  <tr key={item.itemId} className="hover:bg-surface-container-low/50 transition-colors">
                    <td className="p-4">
                      <p className="font-body-md text-sm font-semibold text-on-surface">{item.name}</p>
                      <p className="font-body-md text-xs text-on-surface-variant">SN: {item.serialNumber}</p>
                    </td>
                    <td className="p-4 font-body-md text-xs text-on-surface-variant">{item.category}</td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <span className="font-headline-md text-headline-md text-on-background font-bold">{item.loanCount}</span>
                        <div className="flex-1 bg-surface-container-high rounded-full h-1.5 min-w-[40px]">
                          <div
                            className="bg-primary h-full rounded-full"
                            style={{ width: `${Math.min(100, (item.loanCount / Math.max(...itemUsage.map(i => i.loanCount), 1)) * 100)}%` }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      {item.overdueCount > 0 ? (
                        <span className="text-error font-bold font-body-md text-sm">{item.overdueCount}</span>
                      ) : (
                        <span className="text-primary font-body-md text-sm">0</span>
                      )}
                    </td>
                    <td className="p-4">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full font-label-sm-caps text-[10px] border ${
                        item.status === 'Available' ? 'bg-primary-container/15 text-primary border-primary-container/30' :
                        item.status === 'Borrowed' ? 'bg-secondary-container/15 text-on-secondary-container border-secondary-container/30' :
                        item.status === 'Overdue' ? 'bg-error-container/20 text-error border-error/20 font-bold' :
                        item.status === 'Maintenance' ? 'bg-tertiary-container/20 text-on-tertiary-container border-tertiary-container/30' :
                        'bg-surface-container-highest text-on-surface-variant border-surface-dim'
                      }`}>
                        {item.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Column: Category Breakdown + Top Borrowers */}
        <div className="lg:col-span-4 flex flex-col gap-gutter">
          {/* Category Breakdown */}
          <div className="bg-surface-container-lowest rounded-xl border border-surface-container-highest shadow-sm p-5">
            <h3 className="font-headline-md text-headline-md text-on-background font-semibold mb-4">By Category</h3>
            <div className="flex flex-col gap-3">
              {categoryStats.map((cat) => (
                <div key={cat.category}>
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-body-md text-xs font-semibold text-on-surface">{cat.category}</span>
                    <span className="font-body-md text-xs text-on-surface-variant">{cat.loans} loans • {cat.total} items</span>
                  </div>
                  <div className="bg-surface-container-high rounded-full h-2">
                    <div
                      className="bg-primary h-full rounded-full"
                      style={{ width: `${Math.min(100, (cat.loans / Math.max(...categoryStats.map(c => c.loans), 1)) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Top Borrowers */}
          <div className="bg-surface-container-lowest rounded-xl border border-surface-container-highest shadow-sm p-5">
            <h3 className="font-headline-md text-headline-md text-on-background font-semibold mb-4">Most Active Borrowers</h3>
            <div className="flex flex-col gap-3">
              {topBorrowers.length === 0 && (
                <p className="font-body-md text-xs text-on-surface-variant text-center py-2">No loan records yet.</p>
              )}
              {topBorrowers.map((b, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-surface-container-high text-on-surface-variant flex items-center justify-center font-bold text-xs shrink-0">
                    {i + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-body-md text-sm font-semibold text-on-surface truncate">{b.name}</p>
                    <p className="font-body-md text-xs text-on-surface-variant">{b.count} loan{b.count !== 1 ? 's' : ''}{b.overdues > 0 ? ` • ${b.overdues} overdue` : ''}</p>
                  </div>
                  {b.overdues > 0 && (
                    <span className="text-error font-bold text-xs shrink-0">⚠ {b.overdues}</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Overdue Incidents Log */}
      <div className="bg-surface-container-lowest rounded-xl border border-surface-container-highest shadow-sm overflow-hidden">
        <div className="p-5 border-b border-surface-container-highest bg-surface-bright flex items-center gap-2">
          <span className="material-symbols-outlined text-error text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>warning</span>
          <h3 className="font-headline-md text-headline-md text-on-background font-semibold">Overdue Incidents</h3>
          <span className="ml-auto font-label-sm-caps text-label-sm-caps text-on-surface-variant">{overdueRecords.length} incident{overdueRecords.length !== 1 ? 's' : ''}</span>
        </div>
        {overdueRecords.length === 0 ? (
          <div className="p-10 text-center text-on-surface-variant">
            <span className="material-symbols-outlined text-4xl mb-2 text-secondary" style={{ fontVariationSettings: "'FILL' 1" }}>verified</span>
            <p className="font-body-md">No overdue incidents recorded.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-container-low border-b border-surface-container-highest">
                  <th className="p-4 font-label-sm-caps text-label-sm-caps text-on-surface-variant font-semibold">Item</th>
                  <th className="p-4 font-label-sm-caps text-label-sm-caps text-on-surface-variant font-semibold">Borrower</th>
                  <th className="p-4 font-label-sm-caps text-label-sm-caps text-on-surface-variant font-semibold">Deadline</th>
                  <th className="p-4 font-label-sm-caps text-label-sm-caps text-on-surface-variant font-semibold">Returned</th>
                  <th className="p-4 font-label-sm-caps text-label-sm-caps text-on-surface-variant font-semibold">Days Late</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-container-highest">
                {overdueRecords.map((rec) => {
                  const deadline = new Date(rec.returnDeadline);
                  const returnDate = rec.actualReturnDate ? new Date(rec.actualReturnDate) : new Date();
                  const daysLate = Math.max(1, Math.round((returnDate - deadline) / (1000 * 60 * 60 * 24)));

                  return (
                    <tr key={rec.recordId} className="hover:bg-surface-container-low/50 transition-colors">
                      <td className="p-4">
                        <p className="font-body-md text-sm font-semibold text-on-surface">{rec.itemName}</p>
                        <p className="font-body-md text-xs text-on-surface-variant">SN: {rec.serialNumber}</p>
                      </td>
                      <td className="p-4">
                        <p className="font-body-md text-sm text-on-surface">{rec.borrowerName}</p>
                        <p className="font-body-md text-xs text-on-surface-variant">{rec.borrowerPhone}</p>
                      </td>
                      <td className="p-4 font-body-md text-xs text-on-surface">{deadline.toLocaleDateString()}</td>
                      <td className="p-4 font-body-md text-xs text-on-surface">
                        {rec.actualReturnDate ? new Date(rec.actualReturnDate).toLocaleDateString() : <span className="text-error font-bold">Still out</span>}
                      </td>
                      <td className="p-4">
                        <span className="text-error font-bold font-body-md text-sm">{daysLate}d</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Reports;
