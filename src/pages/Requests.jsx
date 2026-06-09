import { useState } from 'react';
import { useDatabase } from '../context/DatabaseContext';

const Requests = () => {
  const { currentUser, requests, equipment, records, cancelRequest, requestExtension } = useDatabase();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [expandedRequestId, setExpandedRequestId] = useState(null);

  // Extension modal state
  const [extModalRecordId, setExtModalRecordId] = useState(null);
  const [extDays, setExtDays] = useState(3);
  const [extReason, setExtReason] = useState('');

  if (!currentUser) return null;

  const isManager = ['university_admin', 'dept_head'].includes(currentUser.role);

  const getFilteredRequests = () => {
    let list;
    if (currentUser.role === 'university_admin') {
      list = requests;
    } else if (currentUser.role === 'dept_head') {
      list = requests.filter(r => {
        const item = equipment.find(eq => eq.itemId === r.itemId);
        return item && item.ownerName === currentUser.department;
      });
    } else {
      list = requests.filter(r => r.requesterId === currentUser.userId);
    }

    return list.filter(r => {
      const matchesSearch = r.itemName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.serialNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.requesterName.toLowerCase().includes(searchQuery.toLowerCase());

      let matchesStatus = true;
      if (statusFilter !== 'All') {
        if (statusFilter === 'Pending') {
          matchesStatus = r.status.startsWith('Pending') || r.status.startsWith('Approved by Dept. Head');
        } else if (statusFilter === 'Approved') {
          matchesStatus = r.status.includes('Approved (Checked Out)');
        } else if (statusFilter === 'Rejected') {
          matchesStatus = r.status === 'Rejected';
        } else if (statusFilter === 'Returned') {
          matchesStatus = r.status === 'Returned';
        } else if (statusFilter === 'Overdue') {
          matchesStatus = r.status === 'Overdue';
        } else if (statusFilter === 'Cancelled') {
          matchesStatus = r.status === 'Cancelled';
        }
      }
      return matchesSearch && matchesStatus;
    }).sort((a, b) => new Date(b.dateSubmitted) - new Date(a.dateSubmitted));
  };

  const toggleExpand = (reqId) => {
    setExpandedRequestId(expandedRequestId === reqId ? null : reqId);
  };

  const handleCancel = (reqId) => {
    if (window.confirm('Cancel this borrow request? This cannot be undone.')) {
      cancelRequest(reqId);
    }
  };

  // Find the active loan record for a given request
  const getActiveRecord = (requestId) => {
    return records.find(r => r.requestId === requestId && r.actualReturnDate === null);
  };

  const handleOpenExtModal = (recordId) => {
    setExtModalRecordId(recordId);
    setExtDays(3);
    setExtReason('');
  };

  const handleSubmitExtension = (e) => {
    e.preventDefault();
    if (!extReason.trim()) { alert('Please state the reason for the extension.'); return; }
    const res = requestExtension(extModalRecordId, extDays, extReason);
    if (res.success) {
      setExtModalRecordId(null);
    } else {
      alert(res.message || 'Failed to submit extension request.');
    }
  };

  const filteredRequests = getFilteredRequests();

  return (
    <div className="flex flex-col gap-stack_lg">
      {/* Header */}
      <header>
        <h2 className="font-headline-lg text-headline-lg text-on-background">Borrow Requests Log</h2>
        <p className="font-body-md text-body-md text-on-surface-variant mt-1">
          {isManager
            ? 'Track and manage department-wide or university-wide checkout logs.'
            : 'Track the status and timeline of your equipment borrow requests.'}
        </p>
      </header>

      {/* Filter and Search */}
      <div className="bg-surface-container-lowest p-4 rounded-xl border border-surface-container-highest shadow-[0_2px_4px_rgba(0,0,0,0.02)] flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="relative w-full sm:w-80">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-md select-none">search</span>
          <input
            type="text"
            placeholder="Search by equipment, requester..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-surface-container-low border-0 rounded-lg py-2.5 pl-10 pr-4 font-body-md text-body-md text-on-surface placeholder:text-on-surface-variant focus:ring-2 focus:ring-secondary-container"
          />
        </div>

        <div className="flex flex-wrap gap-2 overflow-x-auto w-full sm:w-auto">
          {['All', 'Pending', 'Approved', 'Rejected', 'Returned', 'Overdue', 'Cancelled'].map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-4 py-2 font-label-sm-caps text-label-sm-caps rounded-lg transition-all border
                ${statusFilter === status
                  ? 'bg-primary border-primary text-on-primary font-bold shadow-sm'
                  : 'bg-surface border-surface-container-highest hover:bg-surface-container-low text-on-surface-variant'}`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Request Cards List */}
      <div className="flex flex-col gap-4">
        {filteredRequests.map((req) => {
          const item = equipment.find(eq => eq.itemId === req.itemId) || {};
          const isExpanded = expandedRequestId === req.requestId;
          const isExternal = req.requesterRole === 'external';
          const isMyRequest = req.requesterId === currentUser.userId;
          const canCancel = isMyRequest && ['Pending Dept. Head', 'Approved by Dept. Head'].includes(req.status);
          const activeRecord = getActiveRecord(req.requestId);
          const canExtend = isMyRequest && ['Approved (Checked Out)', 'Overdue'].includes(req.status) && activeRecord;

          let statusBadgeColor = 'bg-secondary-container/10 text-on-secondary-container border-secondary-container/30';
          if (req.status === 'Approved (Checked Out)') {
            statusBadgeColor = 'bg-primary-container/15 text-primary border-primary-container/30';
          } else if (req.status === 'Rejected') {
            statusBadgeColor = 'bg-error-container/20 text-error border-error/20 font-bold';
          } else if (req.status === 'Returned') {
            statusBadgeColor = 'bg-surface-container-highest text-on-surface-variant border-surface-dim';
          } else if (req.status === 'Overdue') {
            statusBadgeColor = 'bg-error-container text-on-error-container border-error/20 font-bold text-error';
          } else if (req.status === 'Cancelled') {
            statusBadgeColor = 'bg-surface-container-highest text-on-surface-variant border-surface-dim';
          }

          return (
            <div
              key={req.requestId}
              className={`bg-surface-container-lowest border border-surface-container-highest rounded-xl overflow-hidden shadow-sm transition-all duration-200
                ${isExpanded ? 'ring-1 ring-primary' : 'hover:shadow-md'}`}
            >
              {/* Card Summary Line */}
              <div
                onClick={() => toggleExpand(req.requestId)}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer select-none"
              >
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-lg overflow-hidden bg-surface-container-high shrink-0">
                    <img alt={req.itemName} src={item.image} className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <h3 className="font-headline-md text-headline-md text-on-background font-semibold line-clamp-1">{req.itemName}</h3>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mt-1 text-sm text-on-surface-variant font-medium">
                      <span>SN: {req.serialNumber}</span>
                      <span>•</span>
                      <span>Submitted: {new Date(req.dateSubmitted).toLocaleDateString()}</span>
                      {isManager && (
                        <>
                          <span>•</span>
                          <span>Requester: <strong className="text-primary">{req.requesterName}</strong></span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 justify-between sm:justify-end">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full font-label-sm-caps text-label-sm-caps border ${statusBadgeColor}`}>
                    {req.status}
                  </span>
                  <span className="material-symbols-outlined text-on-surface-variant hidden sm:block">
                    {isExpanded ? 'expand_less' : 'expand_more'}
                  </span>
                </div>
              </div>

              {/* Expandable Details Area */}
              {isExpanded && (
                <div className="px-5 pb-5 pt-3 border-t border-surface-container-highest/60 bg-surface-bright/40 flex flex-col gap-6 animate-[slideDown_0.2s_ease-out]">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="flex flex-col gap-4 md:col-span-2">
                      <div>
                        <h4 className="font-label-sm-caps text-label-sm-caps text-on-surface-variant font-semibold">Purpose of Request</h4>
                        <p className="font-body-md text-body-md text-on-surface mt-1 leading-relaxed bg-surface-container-low/30 p-3 rounded-lg border border-surface-container-low">
                          {req.purpose}
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <h4 className="font-label-sm-caps text-label-sm-caps text-on-surface-variant font-semibold">Requested Start Date</h4>
                          <p className="font-body-md text-body-md text-on-surface mt-0.5 font-semibold">
                            {new Date(req.startDate).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                          </p>
                        </div>
                        <div>
                          <h4 className="font-label-sm-caps text-label-sm-caps text-on-surface-variant font-semibold">Borrow Duration</h4>
                          <p className="font-body-md text-body-md text-on-surface mt-0.5 font-semibold">{req.duration}</p>
                        </div>
                      </div>

                      {activeRecord && (
                        <div className="bg-surface-container-low p-3 rounded-lg border border-surface-container-highest text-sm">
                          <p className="font-label-sm-caps text-[10px] text-on-surface-variant uppercase tracking-wider mb-1 font-semibold">Active Loan</p>
                          <p className="font-semibold text-on-surface">Return deadline: {new Date(activeRecord.returnDeadline).toLocaleDateString()}</p>
                          {activeRecord.isOverdue && <p className="text-error font-bold text-xs mt-0.5">⚠ OVERDUE — Please return immediately</p>}
                        </div>
                      )}
                    </div>

                    <div className="flex flex-col gap-4">
                      <div>
                        <h4 className="font-label-sm-caps text-label-sm-caps text-on-surface-variant font-semibold">Priority Level</h4>
                        <span className={`inline-flex items-center gap-1 mt-1 text-sm font-semibold
                          ${req.priority === 'High Priority' ? 'text-error font-bold' : 'text-on-surface-variant'}`}>
                          <span className="material-symbols-outlined text-sm">
                            {req.priority === 'High Priority' ? 'error' : 'offline_pin'}
                          </span>
                          {req.priority}
                        </span>
                      </div>

                      <div>
                        <h4 className="font-label-sm-caps text-label-sm-caps text-on-surface-variant font-semibold">Requester Credentials</h4>
                        <p className="font-body-md text-body-md text-on-surface mt-0.5 font-semibold truncate">{req.requesterDetails}</p>
                        {req.borrowerPhone && <p className="font-body-md text-xs text-on-surface-variant mt-0.5">{req.borrowerPhone}</p>}
                      </div>

                      {req.mouUrl && (
                        <div>
                          <h4 className="font-label-sm-caps text-label-sm-caps text-on-surface-variant font-semibold">Signed Agreement (MOU)</h4>
                          <a
                            href={req.mouUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 mt-1 text-xs text-primary font-bold hover:underline"
                          >
                            <span className="material-symbols-outlined text-sm">verified_user</span>
                            View PDF Attachment
                          </a>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Workflow Stepper */}
                  <div className="border-t border-surface-container-high pt-5 flex flex-col gap-3">
                    <h4 className="font-label-sm-caps text-label-sm-caps text-on-surface-variant font-semibold">Workflow Status Stepper</h4>
                    <div className="relative flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 sm:gap-2 px-4 py-3 bg-surface-container-low/50 rounded-xl border border-surface-container-high/40">
                      <div className="flex items-center gap-3 flex-1">
                        <div className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center font-bold text-sm shadow-sm shrink-0">
                          <span className="material-symbols-outlined text-[16px]">done</span>
                        </div>
                        <div>
                          <p className="font-body-md text-sm font-bold text-on-surface">Submitted</p>
                          <p className="font-body-md text-[11px] text-on-surface-variant">Request created</p>
                        </div>
                      </div>

                      <div className="hidden sm:block h-0.5 bg-outline-variant/30 flex-grow mx-2" />

                      {!isExternal && (
                        <>
                          <div className="flex items-center gap-3 flex-1">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm shrink-0 shadow-sm
                              ${req.steps.deptHead === true ? 'bg-primary text-on-primary' : req.steps.deptHead === false ? 'bg-error text-on-error' : 'bg-surface border-2 border-outline-variant/40 text-on-surface-variant/40'}`}>
                              {req.steps.deptHead === true ? <span className="material-symbols-outlined text-[16px]">done</span> : req.steps.deptHead === false ? <span className="material-symbols-outlined text-[16px]">close</span> : <span>2</span>}
                            </div>
                            <div>
                              <p className={`font-body-md text-sm font-bold ${req.steps.deptHead !== null ? 'text-on-surface' : 'text-on-surface-variant/60'}`}>Dept. Head Approval</p>
                              <p className="font-body-md text-[11px] text-on-surface-variant">
                                {req.steps.deptHead === true ? 'Cleared' : req.steps.deptHead === false ? 'Rejected' : 'Pending head decision'}
                              </p>
                            </div>
                          </div>
                          <div className="hidden sm:block h-0.5 bg-outline-variant/30 flex-grow mx-2" />
                        </>
                      )}

                      <div className="flex items-center gap-3 flex-1">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm shrink-0 shadow-sm
                          ${req.steps.admin === true ? 'bg-primary text-on-primary' : req.steps.admin === false ? 'bg-error text-on-error' : 'bg-surface border-2 border-outline-variant/40 text-on-surface-variant/40'}`}>
                          {req.steps.admin === true ? <span className="material-symbols-outlined text-[16px]">done</span> : req.steps.admin === false ? <span className="material-symbols-outlined text-[16px]">close</span> : <span>{isExternal ? '2' : '3'}</span>}
                        </div>
                        <div>
                          <p className={`font-body-md text-sm font-bold ${req.steps.admin !== null ? 'text-on-surface' : 'text-on-surface-variant/60'}`}>Admin Clearance</p>
                          <p className="font-body-md text-[11px] text-on-surface-variant">
                            {req.steps.admin === true ? 'Equipment Handed Over' : req.steps.admin === false ? 'Rejected' : 'Pending dispatcher check'}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Requester Self-Actions */}
                  {(canCancel || canExtend) && (
                    <div className="flex gap-3 justify-end pt-2 border-t border-surface-container-high/60">
                      {canCancel && (
                        <button
                          onClick={() => handleCancel(req.requestId)}
                          className="px-4 py-2 bg-surface border border-error/30 hover:bg-error-container/10 text-error font-body-md text-sm font-semibold rounded-lg transition-colors flex items-center gap-1.5"
                        >
                          <span className="material-symbols-outlined text-sm">cancel</span>
                          Cancel Request
                        </button>
                      )}
                      {canExtend && (
                        <button
                          onClick={() => handleOpenExtModal(activeRecord.recordId)}
                          className="px-4 py-2 bg-surface border border-outline hover:bg-surface-container-high text-on-surface font-body-md text-sm font-semibold rounded-lg transition-colors flex items-center gap-1.5"
                        >
                          <span className="material-symbols-outlined text-sm">more_time</span>
                          Request Extension
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}

        {filteredRequests.length === 0 && (
          <div className="bg-surface-container-lowest p-12 rounded-xl border border-surface-container-highest text-center text-on-surface-variant shadow-sm">
            <span className="material-symbols-outlined text-5xl mb-3 text-on-surface-variant/30">playlist_remove</span>
            <h4 className="font-headline-md text-headline-md font-semibold text-on-surface mb-1">No requests match criteria</h4>
            <p className="font-body-md">Modify your search keywords or toggle your status category filters.</p>
          </div>
        )}
      </div>

      {/* Extension Request Modal */}
      {extModalRecordId && (
        <div className="fixed inset-0 bg-on-background/60 z-50 flex items-center justify-center p-margin_mobile">
          <div className="bg-surface-container-lowest rounded-2xl max-w-md w-full p-6 border border-surface-container-highest shadow-xl animate-[fadeIn_0.2s_ease-out]">
            <div className="flex justify-between items-start mb-4">
              <h3 className="font-headline-md text-headline-md text-on-background font-bold">Request Loan Extension</h3>
              <button onClick={() => setExtModalRecordId(null)} className="text-on-surface-variant hover:bg-surface-container-high p-1 rounded-full transition-colors">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <form onSubmit={handleSubmitExtension} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <label className="font-label-sm-caps text-label-sm-caps text-on-surface-variant font-semibold">Additional Days</label>
                <select
                  value={extDays}
                  onChange={(e) => setExtDays(Number(e.target.value))}
                  className="bg-surface-container-low border-0 rounded-lg p-2.5 text-on-surface font-body-md text-body-md focus:ring-2 focus:ring-secondary-container cursor-pointer"
                >
                  {[1, 2, 3, 5, 7, 14].map(d => <option key={d} value={d}>{d} Day{d !== 1 ? 's' : ''}</option>)}
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <label className="font-label-sm-caps text-label-sm-caps text-on-surface-variant font-semibold">Reason <span className="text-error">*</span></label>
                <textarea
                  required rows="3"
                  value={extReason}
                  onChange={(e) => setExtReason(e.target.value)}
                  placeholder="Explain why additional time is needed..."
                  className="bg-surface-container-low border-0 rounded-lg p-2.5 text-on-surface font-body-md text-body-md focus:ring-2 focus:ring-secondary-container resize-none"
                />
              </div>
              <div className="flex gap-3 justify-end pt-2 border-t border-surface-container-highest">
                <button type="button" onClick={() => setExtModalRecordId(null)}
                  className="px-4 py-2.5 bg-surface border border-outline hover:bg-surface-container-high rounded-lg font-body-md text-on-surface font-semibold transition-colors">
                  Cancel
                </button>
                <button type="submit"
                  className="px-4 py-2.5 bg-primary hover:bg-primary/95 text-on-primary rounded-lg font-body-md font-semibold transition-colors shadow-sm">
                  Submit Extension Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Requests;
