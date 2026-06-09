import { useState } from 'react';
import { useDatabase } from '../context/DatabaseContext';

const getSystemDate = (offset) => {
  return new Date(Date.now() + offset);
};

const Return = () => {
  const { currentUser, records, equipment, registerReturn, timeOffset } = useDatabase();
  
  const systemTime = getSystemDate(timeOffset);

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [showOnlyOverdue, setShowOnlyOverdue] = useState(false);

  // Modal State
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [checklist, setChecklist] = useState({
    partsComplete: false,
    noDamage: false,
    powersOn: false,
    cleaned: false
  });
  const [condition, setCondition] = useState('Good');

  if (!currentUser || currentUser.role !== 'university_admin') return null;

  // Filter records to show only active loans (actualReturnDate is null)
  const getActiveLoans = () => {
    return records.filter(r => {
      if (r.actualReturnDate !== null) return false;

      const matchesSearch = r.itemName.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            r.borrowerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            r.serialNumber.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesOverdue = !showOnlyOverdue || r.isOverdue;

      return matchesSearch && matchesOverdue;
    }).sort((a, b) => {
      // Show overdue items first
      if (a.isOverdue && !b.isOverdue) return -1;
      if (!a.isOverdue && b.isOverdue) return 1;
      return new Date(a.returnDeadline) - new Date(b.returnDeadline);
    });
  };

  const handleOpenInspection = (record) => {
    setSelectedRecord(record);
    setChecklist({
      partsComplete: false,
      noDamage: false,
      powersOn: false,
      cleaned: false
    });
    setCondition('Good');
  };

  const handleSubmitReturn = (e) => {
    e.preventDefault();
    
    // Check if checklist is complete
    const allChecked = Object.values(checklist).every(val => val === true);
    if (!allChecked && condition === 'Good') {
      if (!window.confirm('Some inspection checklist items are not marked as verified. Are you sure you want to mark the item condition as "Good"?')) {
        return;
      }
    }

    registerReturn(selectedRecord.recordId, {
      condition: condition,
      checklist: checklist
    });

    setSelectedRecord(null);
  };

  const activeLoans = getActiveLoans();

  return (
    <div className="flex flex-col gap-stack_lg">
      {/* Header */}
      <header>
        <h2 className="font-headline-lg text-headline-lg text-on-background">Process Returns</h2>
        <p className="font-body-md text-body-md text-on-surface-variant mt-1">
          Inspect, evaluate equipment condition, and check-in items returning from active loans.
        </p>
      </header>

      {/* Filter and Search */}
      <div className="bg-surface-container-lowest p-4 rounded-xl border border-surface-container-highest shadow-[0_2px_4px_rgba(0,0,0,0.02)] flex flex-col sm:flex-row gap-4 items-center justify-between">
        {/* Search */}
        <div className="relative w-full sm:w-80">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-md select-none">search</span>
          <input 
            type="text" 
            placeholder="Search by equipment, borrower name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-surface-container-low border-0 rounded-lg py-2.5 pl-10 pr-4 font-body-md text-body-md text-on-surface placeholder:text-on-surface-variant focus:ring-2 focus:ring-secondary-container"
          />
        </div>

        {/* Filter Checkbox */}
        <div className="flex items-center gap-2">
          <label className="flex items-center gap-2 font-body-md text-sm text-on-surface cursor-pointer select-none">
            <input 
              type="checkbox"
              checked={showOnlyOverdue}
              onChange={(e) => setShowOnlyOverdue(e.target.checked)}
              className="rounded text-primary focus:ring-primary focus:ring-offset-0 w-4 h-4 cursor-pointer"
            />
            Show Only Overdue Loans
          </label>
        </div>
      </div>

      {/* Active Loans Table */}
      <div className="bg-surface-container-lowest rounded-xl border border-surface-container-highest shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-container-low border-b border-surface-container-highest">
                <th className="p-4 font-label-sm-caps text-label-sm-caps text-on-surface-variant font-semibold">Equipment Item</th>
                <th className="p-4 font-label-sm-caps text-label-sm-caps text-on-surface-variant font-semibold">Borrower</th>
                <th className="p-4 font-label-sm-caps text-label-sm-caps text-on-surface-variant font-semibold">Checkout Date</th>
                <th className="p-4 font-label-sm-caps text-label-sm-caps text-on-surface-variant font-semibold">Deadline</th>
                <th className="p-4 font-label-sm-caps text-label-sm-caps text-on-surface-variant font-semibold">Status</th>
                <th className="p-4 text-right font-label-sm-caps text-label-sm-caps text-on-surface-variant font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container-highest">
              {activeLoans.map((rec) => {
                const item = equipment.find(eq => eq.itemId === rec.itemId) || {};
                
                // Calculate days overdue or remaining
                const now = systemTime || new Date();
                const deadline = new Date(rec.returnDeadline);
                const isOverdue = rec.isOverdue;
                const diffTime = Math.abs(now - deadline);
                const diffDays = Math.max(1, Math.round(diffTime / (1000 * 60 * 60 * 24)));

                return (
                  <tr key={rec.recordId} className="hover:bg-surface-container-low/50 transition-colors">
                    <td className="p-4 flex items-center gap-3">
                      <div className="w-12 h-12 rounded-lg overflow-hidden bg-surface-container-highest flex-shrink-0">
                        <img alt={rec.itemName} className="w-full h-full object-cover" src={item.image} />
                      </div>
                      <div>
                        <p className="font-body-md text-body-md font-semibold text-on-background">{rec.itemName}</p>
                        <p className="font-body-md text-xs text-on-surface-variant">SN: {rec.serialNumber}</p>
                      </div>
                    </td>
                    <td className="p-4">
                      <p className="font-body-md text-sm font-semibold text-on-surface">{rec.borrowerName}</p>
                      <p className="font-body-md text-xs text-on-surface-variant">{rec.borrowerPhone}</p>
                    </td>
                    <td className="p-4 font-body-md text-xs text-on-surface-variant">
                      {new Date(rec.borrowDate).toLocaleDateString()}
                    </td>
                    <td className="p-4">
                      <p className="font-body-md text-xs text-on-surface font-semibold">{deadline.toLocaleDateString()}</p>
                      <p className={`font-body-md text-[10px] mt-0.5 font-bold ${isOverdue ? 'text-error' : 'text-primary'}`}>
                        {isOverdue ? `${diffDays} Day(s) Overdue` : `${diffDays} Day(s) Left`}
                      </p>
                    </td>
                    <td className="p-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full font-label-sm-caps text-[10px] border 
                        ${isOverdue 
                          ? 'bg-error-container text-on-error-container border-error/20 font-bold' 
                          : 'bg-primary-container/15 text-primary border-primary-container/20'}`}>
                        {isOverdue ? 'Overdue' : 'On Loan'}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <button 
                        onClick={() => handleOpenInspection(rec)}
                        className="bg-primary hover:bg-primary/95 text-on-primary font-body-md text-xs font-semibold px-4 py-2 rounded-lg transition-colors inline-flex items-center gap-1 shadow-sm"
                      >
                        <span className="material-symbols-outlined text-sm">fact_check</span>
                        Process Return
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {activeLoans.length === 0 && (
            <div className="p-12 text-center text-on-surface-variant">
              <span className="material-symbols-outlined text-5xl mb-3 text-on-surface-variant/30">playlist_add_check</span>
              <h4 className="font-headline-md text-headline-md font-semibold text-on-surface mb-1">No active loans found</h4>
              <p className="font-body-md">All university equipment items are currently accounted for in the warehouse.</p>
            </div>
          )}
        </div>
      </div>

      {/* Return Inspection Modal */}
      {selectedRecord && (
        <div className="fixed inset-0 bg-on-background/60 z-50 flex items-center justify-center p-margin_mobile">
          <div className="bg-surface-container-lowest rounded-2xl max-w-lg w-full p-6 border border-surface-container-highest shadow-xl flex flex-col max-h-[90vh] overflow-y-auto animate-[fadeIn_0.2s_ease-out]">
            <div className="flex justify-between items-start mb-4 border-b border-surface-container-high pb-3">
              <div>
                <h3 className="font-headline-md text-headline-md text-on-background font-bold">Equipment Inspection</h3>
                <p className="font-body-md text-xs text-on-surface-variant mt-0.5">
                  Check-in evaluation for <strong>{selectedRecord.itemName}</strong>
                </p>
              </div>
              <button 
                onClick={() => setSelectedRecord(null)}
                className="text-on-surface-variant hover:bg-surface-container-high p-1 rounded-full flex items-center justify-center transition-colors"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <form onSubmit={handleSubmitReturn} className="flex flex-col gap-5">
              {/* Inspection Checklist */}
              <div className="flex flex-col gap-3">
                <span className="font-label-sm-caps text-label-sm-caps text-on-surface-variant font-bold">Physical Checklist</span>
                <div className="flex flex-col gap-2.5 bg-surface-container-low p-4 rounded-xl border border-surface-container-highest">
                  
                  {/* Item 1 */}
                  <label className="flex items-center gap-3 font-body-md text-sm text-on-surface cursor-pointer select-none">
                    <input 
                      type="checkbox"
                      checked={checklist.partsComplete}
                      onChange={(e) => setChecklist({ ...checklist, partsComplete: e.target.checked })}
                      className="rounded text-primary focus:ring-primary focus:ring-offset-0 w-4.5 h-4.5 cursor-pointer"
                    />
                    Fittings / Cables complete & intact
                  </label>

                  {/* Item 2 */}
                  <label className="flex items-center gap-3 font-body-md text-sm text-on-surface cursor-pointer select-none">
                    <input 
                      type="checkbox"
                      checked={checklist.noDamage}
                      onChange={(e) => setChecklist({ ...checklist, noDamage: e.target.checked })}
                      className="rounded text-primary focus:ring-primary focus:ring-offset-0 w-4.5 h-4.5 cursor-pointer"
                    />
                    No visible structural damage or cracks
                  </label>

                  {/* Item 3 */}
                  <label className="flex items-center gap-3 font-body-md text-sm text-on-surface cursor-pointer select-none">
                    <input 
                      type="checkbox"
                      checked={checklist.powersOn}
                      onChange={(e) => setChecklist({ ...checklist, powersOn: e.target.checked })}
                      className="rounded text-primary focus:ring-primary focus:ring-offset-0 w-4.5 h-4.5 cursor-pointer"
                    />
                    Device powers on and functions correctly
                  </label>

                  {/* Item 4 */}
                  <label className="flex items-center gap-3 font-body-md text-sm text-on-surface cursor-pointer select-none">
                    <input 
                      type="checkbox"
                      checked={checklist.cleaned}
                      onChange={(e) => setChecklist({ ...checklist, cleaned: e.target.checked })}
                      className="rounded text-primary focus:ring-primary focus:ring-offset-0 w-4.5 h-4.5 cursor-pointer"
                    />
                    Accessories cleaned & properly packaged
                  </label>

                </div>
              </div>

              {/* Evaluated Condition */}
              <div className="flex flex-col gap-1.5">
                <label className="font-label-sm-caps text-label-sm-caps text-on-surface-variant font-semibold">Evaluation Status</label>
                <select
                  value={condition}
                  onChange={(e) => setCondition(e.target.value)}
                  className="bg-surface-container-low border-0 rounded-lg p-2.5 text-on-surface font-body-md text-body-md focus:ring-2 focus:ring-secondary-container cursor-pointer"
                >
                  <option value="Good">Good Condition (Restock immediately)</option>
                  <option value="Needs Repair">Needs Repair (Flag for inspection)</option>
                  <option value="Damaged / Accessories Missing">Damaged / Accessories Missing</option>
                </select>
              </div>

              {/* Warning box if overdue */}
              {selectedRecord.isOverdue && (
                <div className="bg-error-container/10 border border-error/20 p-3 rounded-lg flex items-start gap-2 text-error text-xs">
                  <span className="material-symbols-outlined text-sm mt-0.5">warning</span>
                  <p className="font-body-md">
                    This item is overdue. Checking it in will resolve the system overdue state and clear any active alerts on the borrower account.
                  </p>
                </div>
              )}

              {/* Footer Actions */}
              <div className="flex gap-3 justify-end pt-3 border-t border-surface-container-highest mt-2">
                <button 
                  type="button"
                  onClick={() => setSelectedRecord(null)}
                  className="px-5 py-2.5 bg-surface border border-outline hover:bg-surface-container-high rounded-lg font-body-md text-on-surface font-semibold transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-5 py-2.5 bg-primary hover:bg-primary/95 text-on-primary rounded-lg font-body-md font-semibold transition-colors shadow-sm"
                >
                  Register Check-In
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Return;
