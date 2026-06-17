import { useParams, Link, useNavigate } from 'react-router-dom';
import { useDatabase } from '../context/DatabaseContext';

const ItemDetail = () => {
  const { itemId } = useParams();
  const navigate = useNavigate();
  const { currentUser, equipment, records, requests, markRepaired, decommissionItem } = useDatabase();

  const item = equipment.find(eq => eq.itemId === itemId);

  if (!item) {
    return (
      <div className="bg-surface-container-lowest p-8 rounded-xl border border-surface-container-highest text-center max-w-md mx-auto my-12">
        <span className="material-symbols-outlined text-error text-5xl mb-4">error</span>
        <h3 className="font-headline-md text-headline-md font-bold text-on-background">Item Not Found</h3>
        <p className="font-body-md text-on-surface-variant mt-2">This equipment item does not exist or has been removed.</p>
        <Link to="/catalog" className="mt-6 inline-flex bg-primary text-on-primary font-body-md font-semibold px-4 py-2 rounded-lg hover:bg-primary/95 transition-colors">
          Back to Catalog
        </Link>
      </div>
    );
  }

  const isAdmin = currentUser?.role === 'university_admin';
  const isManager = ['university_admin', 'dept_head'].includes(currentUser?.role);
  const canBorrow = currentUser?.role !== 'university_admin';

  // All records for this item, most recent first
  const itemRecords = records
    .filter(r => r.itemId === itemId)
    .sort((a, b) => new Date(b.borrowDate) - new Date(a.borrowDate));

  const handleMarkRepaired = () => {
    if (window.confirm('Mark this item as repaired and restore it to Available status?')) {
      markRepaired(itemId);
    }
  };

  const handleDecommission = () => {
    if (window.confirm(`Are you sure you want to decommission "${item.name}"? This cannot be undone and the item will be removed from active circulation.`)) {
      decommissionItem(itemId);
      navigate('/catalog');
    }
  };

  const statusColors = {
    Available: 'bg-primary-container/15 text-primary border-primary-container/30',
    Borrowed: 'bg-secondary-container/15 text-on-secondary-container border-secondary-container/30',
    Overdue: 'bg-error-container/20 text-error border-error/20 font-bold',
    Maintenance: 'bg-tertiary-container/20 text-on-tertiary-container border-tertiary-container/30 font-bold',
    Decommissioned: 'bg-surface-container-highest text-on-surface-variant border-surface-dim'
  };

  const timesLent = itemRecords.length;
  const overdueCount = itemRecords.filter(r => r.isOverdue || (r.actualReturnDate && new Date(r.actualReturnDate) > new Date(r.returnDeadline))).length;

  return (
    <div className="flex flex-col gap-stack_lg max-w-5xl mx-auto">
      {/* Back nav */}
      <div>
        <Link to="/catalog" className="inline-flex items-center gap-1.5 text-sm text-primary font-semibold hover:underline">
          <span className="material-symbols-outlined text-sm">arrow_back</span>
          Back to Catalog
        </Link>
      </div>

      {/* Item Header Card */}
      <div className="bg-surface-container-lowest rounded-xl border border-surface-container-highest shadow-sm overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-5">
          {/* Image */}
          <div className="md:col-span-2 h-64 md:h-auto bg-surface-container-high relative overflow-hidden">
            <img alt={item.name} src={item.image} className="w-full h-full object-cover" />
            <span className={`absolute top-3 right-3 inline-flex items-center px-2.5 py-0.5 rounded-full font-label-sm-caps text-label-sm-caps border shadow-sm ${statusColors[item.status] || ''}`}>
              {item.status}
            </span>
          </div>

          {/* Details */}
          <div className="md:col-span-3 p-6 flex flex-col gap-4">
            <div>
              <div className="flex items-center gap-1.5 text-xs text-on-surface-variant font-semibold mb-1">
                <span className="material-symbols-outlined text-sm">label</span>
                <span>{item.category}</span>
              </div>
              <h2 className="font-headline-lg text-headline-lg text-on-background font-bold">{item.name}</h2>
              <p className="font-body-md text-body-md text-on-surface-variant mt-1">Serial Number: {item.serialNumber}</p>
            </div>

            <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
              {item.description || 'No description provided.'}
            </p>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="bg-surface-container-low p-3 rounded-lg">
                <p className="font-label-sm-caps text-[10px] text-on-surface-variant uppercase tracking-wider mb-0.5">Owner</p>
                <p className="font-semibold text-on-surface">{item.ownerName}</p>
                <p className="text-on-surface-variant text-xs capitalize">{item.ownerType}</p>
              </div>
              <div className="bg-surface-container-low p-3 rounded-lg">
                <p className="font-label-sm-caps text-[10px] text-on-surface-variant uppercase tracking-wider mb-0.5">Usage Stats</p>
                <p className="font-semibold text-on-surface">{timesLent} total loans</p>
                <p className={`text-xs font-semibold ${overdueCount > 0 ? 'text-error' : 'text-primary'}`}>{overdueCount} overdue incident{overdueCount !== 1 ? 's' : ''}</p>
              </div>
            </div>

            {/* Maintenance note */}
            {item.status === 'Maintenance' && item.maintenanceNote && (
              <div className="bg-error-container/10 border border-error/20 p-3 rounded-lg flex gap-2 text-sm">
                <span className="material-symbols-outlined text-error text-sm mt-0.5 shrink-0">build</span>
                <div>
                  <p className="font-semibold text-error text-xs mb-0.5">Maintenance Note</p>
                  <p className="text-on-surface-variant text-xs">{item.maintenanceNote}</p>
                </div>
              </div>
            )}

            {/* Admin actions */}
            {isManager && (
              <div className="flex flex-wrap gap-2 pt-2 border-t border-surface-container-highest">
                {item.status === 'Available' && canBorrow && (
                  <Link
                    to={`/submit-request/${item.itemId}`}
                    className="bg-primary hover:bg-primary/95 text-on-primary font-body-md text-sm font-semibold px-4 py-2 rounded-lg transition-colors flex items-center gap-1.5 shadow-sm"
                  >
                    <span className="material-symbols-outlined text-sm">send</span>
                    Borrow Item
                  </Link>
                )}
                {item.status === 'Maintenance' && isAdmin && (
                  <button
                    onClick={handleMarkRepaired}
                    className="bg-primary hover:bg-primary/95 text-on-primary font-body-md text-sm font-semibold px-4 py-2 rounded-lg transition-colors flex items-center gap-1.5 shadow-sm"
                  >
                    <span className="material-symbols-outlined text-sm">build_circle</span>
                    Mark as Repaired
                  </button>
                )}
                {['Available', 'Maintenance'].includes(item.status) && isAdmin && (
                  <button
                    onClick={handleDecommission}
                    className="bg-surface border border-error/30 hover:bg-error-container/10 text-error font-body-md text-sm font-semibold px-4 py-2 rounded-lg transition-colors flex items-center gap-1.5"
                  >
                    <span className="material-symbols-outlined text-sm">delete_forever</span>
                    Decommission
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Borrow History Table */}
      <div className="bg-surface-container-lowest rounded-xl border border-surface-container-highest shadow-sm overflow-hidden">
        <div className="p-5 border-b border-surface-container-highest bg-surface-bright flex items-center justify-between">
          <h3 className="font-headline-md text-headline-md text-on-background font-semibold">Borrow History</h3>
          <span className="font-label-sm-caps text-label-sm-caps text-on-surface-variant">{itemRecords.length} record{itemRecords.length !== 1 ? 's' : ''}</span>
        </div>

        {itemRecords.length === 0 ? (
          <div className="p-10 text-center text-on-surface-variant">
            <span className="material-symbols-outlined text-4xl mb-2 text-on-surface-variant/30">history</span>
            <p className="font-body-md">No borrow history for this item yet.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-container-low border-b border-surface-container-highest">
                  <th className="p-4 font-label-sm-caps text-label-sm-caps text-on-surface-variant font-semibold">Borrower</th>
                  <th className="p-4 font-label-sm-caps text-label-sm-caps text-on-surface-variant font-semibold">Borrow Date</th>
                  <th className="p-4 font-label-sm-caps text-label-sm-caps text-on-surface-variant font-semibold">Deadline</th>
                  <th className="p-4 font-label-sm-caps text-label-sm-caps text-on-surface-variant font-semibold">Returned</th>
                  <th className="p-4 font-label-sm-caps text-label-sm-caps text-on-surface-variant font-semibold">Condition</th>
                  <th className="p-4 font-label-sm-caps text-label-sm-caps text-on-surface-variant font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-container-highest">
                {itemRecords.map((rec) => {
                  const isReturned = rec.actualReturnDate !== null;
                  const wasLate = isReturned && new Date(rec.actualReturnDate) > new Date(rec.returnDeadline);

                  return (
                    <tr key={rec.recordId} className="hover:bg-surface-container-low/50 transition-colors">
                      <td className="p-4">
                        <p className="font-body-md text-sm font-semibold text-on-surface">{rec.borrowerName}</p>
                        <p className="font-body-md text-xs text-on-surface-variant">{rec.borrowerPhone}</p>
                      </td>
                      <td className="p-4 font-body-md text-xs text-on-surface-variant">
                        {new Date(rec.borrowDate).toLocaleDateString()}
                      </td>
                      <td className="p-4 font-body-md text-xs text-on-surface">
                        {new Date(rec.returnDeadline).toLocaleDateString()}
                      </td>
                      <td className="p-4 font-body-md text-xs text-on-surface">
                        {isReturned ? new Date(rec.actualReturnDate).toLocaleDateString() : '—'}
                        {wasLate && <span className="ml-1 text-error font-bold text-[10px]">(Late)</span>}
                      </td>
                      <td className="p-4 font-body-md text-xs text-on-surface">
                        {rec.conditionOnReturn || (isReturned ? 'Good' : '—')}
                      </td>
                      <td className="p-4">
                        {!isReturned ? (
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full font-label-sm-caps text-[10px] border ${rec.isOverdue ? 'bg-error-container text-error border-error/20 font-bold' : 'bg-primary-container/15 text-primary border-primary-container/20'}`}>
                            {rec.isOverdue ? 'Overdue' : 'On Loan'}
                          </span>
                        ) : (
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full font-label-sm-caps text-[10px] border ${wasLate ? 'bg-error-container/10 text-error border-error/20' : 'bg-surface-container-highest text-on-surface-variant border-surface-dim'}`}>
                            {wasLate ? 'Returned Late' : 'Returned'}
                          </span>
                        )}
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

export default ItemDetail;
