import { useState } from 'react';
import { useDatabase } from '../context/DatabaseContext';

const Approvals = () => {
  const { currentUser, requests, equipment, extensionRequests, approveRequest, rejectRequest, approveExtension, rejectExtension } = useDatabase();

  const [activeTab, setActiveTab] = useState('requests');
  const [rejectingReqId, setRejectingReqId] = useState(null);
  const [remarks, setRemarks] = useState('');
  const [rejectingExtId, setRejectingExtId] = useState(null);
  const [extRemarks, setExtRemarks] = useState('');

  if (!currentUser) return null;

  const isHead = currentUser.role === 'dept_head';
  const isAdmin = currentUser.role === 'university_admin';

  const getPendingQueue = () => {
    if (isHead) return requests.filter(r => r.status === 'Pending Dept. Head' && r.requesterRole !== 'external');
    if (isAdmin) return requests.filter(r =>
      r.status === 'Approved by Dept. Head' ||
      (r.requesterRole === 'external' && r.status === 'Pending Dept. Head')
    );
    return [];
  };

  const getResolvedQueue = () => {
    if (isHead) return requests.filter(r => r.steps.deptHead !== null && r.requesterRole !== 'external');
    if (isAdmin) return requests.filter(r => r.steps.admin !== null);
    return [];
  };

  const getPendingExtensions = () => {
    if (!isAdmin) return [];
    return extensionRequests.filter(e => e.status === 'Pending');
  };

  const getResolvedExtensions = () => {
    if (!isAdmin) return [];
    return extensionRequests.filter(e => e.status !== 'Pending');
  };

  const handleApprove = (reqId) => {
    if (window.confirm('Approve this borrow request?')) {
      approveRequest(reqId);
    }
  };

  const handleRejectClick = (reqId) => {
    setRejectingReqId(reqId);
    setRemarks('');
  };

  const handleConfirmReject = (e) => {
    e.preventDefault();
    if (!remarks.trim()) { alert('Please state the reason for rejection.'); return; }
    rejectRequest(rejectingReqId, remarks);
    setRejectingReqId(null);
    setRemarks('');
  };

  const handleApproveExt = (extId) => {
    if (window.confirm('Approve this extension request?')) {
      approveExtension(extId);
    }
  };

  const handleRejectExtClick = (extId) => {
    setRejectingExtId(extId);
    setExtRemarks('');
  };

  const handleConfirmRejectExt = (e) => {
    e.preventDefault();
    if (!extRemarks.trim()) { alert('Please state the reason for rejection.'); return; }
    rejectExtension(rejectingExtId, extRemarks);
    setRejectingExtId(null);
    setExtRemarks('');
  };

  const pendingRequests = getPendingQueue();
  const resolvedRequests = getResolvedQueue().sort((a, b) => new Date(b.dateSubmitted) - new Date(a.dateSubmitted));
  const pendingExtensions = getPendingExtensions();
  const resolvedExtensions = getResolvedExtensions().sort((a, b) => new Date(b.dateSubmitted) - new Date(a.dateSubmitted));

  const extBadge = pendingExtensions.length;

  return (
    <div className="flex flex-col gap-stack_lg">
      <header>
        <h2 className="font-headline-lg text-headline-lg text-on-background">Approvals Queue</h2>
        <p className="font-body-md text-body-md text-on-surface-variant mt-1">
          Review, approve, or reject student and external partner requests.
        </p>
      </header>

      {/* Tabs (admin only sees extensions tab) */}
      {isAdmin && (
        <div className="flex gap-2 border-b border-surface-container-highest pb-0">
          {[
            { key: 'requests', label: 'Borrow Requests', badge: pendingRequests.length },
            { key: 'extensions', label: 'Extension Requests', badge: extBadge }
          ].map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`px-5 py-2.5 font-body-md text-sm font-semibold rounded-t-lg border border-b-0 transition-colors flex items-center gap-2
                ${activeTab === tab.key
                  ? 'bg-surface-container-lowest border-surface-container-highest text-primary -mb-px'
                  : 'bg-surface-container-low border-transparent text-on-surface-variant hover:text-on-surface'}`}
            >
              {tab.label}
              {tab.badge > 0 && (
                <span className="bg-primary text-on-primary font-label-sm-caps text-[10px] px-2 py-0.5 rounded-full">{tab.badge}</span>
              )}
            </button>
          ))}
        </div>
      )}

      {/* ── Borrow Requests Tab ── */}
      {activeTab === 'requests' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter">
          {/* Pending Queue */}
          <div className="lg:col-span-8 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h3 className="font-headline-md text-headline-md text-on-background font-semibold flex items-center gap-2">
                Pending Verification
                <span className="bg-primary text-on-primary font-label-sm-caps text-label-sm-caps text-xs px-2.5 py-0.5 rounded-full">
                  {pendingRequests.length}
                </span>
              </h3>
            </div>

            {pendingRequests.map((req) => {
              const item = equipment.find(eq => eq.itemId === req.itemId) || {};
              const isExternal = req.requesterRole === 'external';

              return (
                <div
                  key={req.requestId}
                  className="bg-surface-container-lowest border border-surface-container-highest rounded-xl shadow-[0_2px_4px_rgba(0,0,0,0.02)] p-5 flex flex-col gap-5 hover:shadow-md transition-shadow duration-200"
                >
                  <div className="flex flex-col sm:flex-row justify-between items-start gap-4 pb-4 border-b border-surface-container-high">
                    <div className="flex items-start gap-3.5">
                      <div className="w-12 h-12 rounded-lg overflow-hidden bg-surface-container-high shrink-0">
                        <img alt={req.itemName} src={item.image} className="w-full h-full object-cover" />
                      </div>
                      <div>
                        <span className={`inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider
                          ${req.priority === 'High Priority' ? 'text-error' : 'text-on-surface-variant'}`}>
                          <span className="material-symbols-outlined text-xs">{req.priority === 'High Priority' ? 'error' : 'offline_pin'}</span>
                          {req.priority}
                        </span>
                        <h4 className="font-headline-md text-headline-md font-bold text-on-background line-clamp-1">{req.itemName}</h4>
                        <p className="font-body-md text-xs text-on-surface-variant">Serial Code: {req.serialNumber}</p>
                      </div>
                    </div>

                    <div className="flex flex-col items-start sm:items-end text-sm">
                      <span className="font-label-sm-caps text-label-sm-caps text-on-surface-variant font-semibold">Requester Profile</span>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="font-body-md font-semibold text-on-surface text-[13px]">{req.requesterName}</span>
                        <span className="bg-surface-container-low text-on-surface-variant text-[10px] font-bold px-2 py-0.5 rounded border border-surface-container-highest">
                          {req.requesterRole.replace('_', ' ')}
                        </span>
                      </div>
                      <span className="font-body-md text-xs text-on-surface-variant/80 mt-0.5">{req.requesterDetails}</span>
                      {req.borrowerPhone && (
                        <span className="font-body-md text-xs text-on-surface-variant mt-0.5 flex items-center gap-1">
                          <span className="material-symbols-outlined text-[12px]">phone</span>
                          {req.borrowerPhone}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="md:col-span-2">
                      <h5 className="font-label-sm-caps text-label-sm-caps text-on-surface-variant font-semibold">Stated Purpose</h5>
                      <p className="font-body-md text-sm text-on-surface mt-1 leading-relaxed bg-surface-container-low/40 p-3 rounded-lg border border-surface-container-low">
                        {req.purpose}
                      </p>
                    </div>
                    <div className="flex flex-col gap-3">
                      <div>
                        <h5 className="font-label-sm-caps text-label-sm-caps text-on-surface-variant font-semibold">Timeline & Frame</h5>
                        <p className="font-body-md text-sm text-on-surface font-semibold mt-1">Starts: {new Date(req.startDate).toLocaleDateString()}</p>
                        <p className="font-body-md text-xs text-on-surface-variant mt-0.5">Duration: {req.duration}</p>
                      </div>
                      {isExternal && req.mouUrl && (
                        <div>
                          <h5 className="font-label-sm-caps text-label-sm-caps text-on-surface-variant font-semibold">Clearance PDF</h5>
                          <a href={req.mouUrl} target="_blank" rel="noreferrer"
                            className="inline-flex items-center gap-1 mt-1 text-xs text-primary font-bold hover:underline">
                            <span className="material-symbols-outlined text-sm">verified_user</span>
                            Signed MOU Document
                          </a>
                        </div>
                      )}
                    </div>
                  </div>

                  {rejectingReqId === req.requestId ? (
                    <form onSubmit={handleConfirmReject} className="bg-error-container/10 border border-error/20 p-4 rounded-xl flex flex-col gap-3 mt-2">
                      <div className="flex items-start gap-2 text-error">
                        <span className="material-symbols-outlined mt-0.5 text-md">warning</span>
                        <div>
                          <h5 className="font-body-md text-sm font-bold">State Reason for Rejection</h5>
                          <p className="font-body-md text-xs opacity-80 mt-0.5">This comment will be sent to the requester.</p>
                        </div>
                      </div>
                      <textarea required rows="2" value={remarks} onChange={(e) => setRemarks(e.target.value)}
                        placeholder="e.g. Item reserved for departmental labs..."
                        className="bg-surface border-0 rounded-lg p-2 text-on-surface font-body-md text-sm focus:ring-2 focus:ring-error" />
                      <div className="flex gap-2 justify-end">
                        <button type="button" onClick={() => setRejectingReqId(null)}
                          className="px-4 py-2 bg-surface border border-outline hover:bg-surface-container-high rounded-lg font-body-md text-xs font-semibold text-on-surface transition-colors">
                          Cancel
                        </button>
                        <button type="submit"
                          className="px-4 py-2 bg-error hover:bg-error/95 text-on-error rounded-lg font-body-md text-xs font-semibold transition-colors shadow-sm">
                          Confirm Rejection
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="flex gap-3 justify-end pt-3 border-t border-surface-container-high/60 mt-2">
                      <button onClick={() => handleRejectClick(req.requestId)}
                        className="px-5 py-2.5 bg-surface border border-outline hover:bg-surface-container-high rounded-lg font-body-md text-sm font-semibold text-on-surface flex items-center gap-1.5 transition-colors">
                        <span className="material-symbols-outlined text-sm">close</span>
                        Reject Request
                      </button>
                      <button onClick={() => handleApprove(req.requestId)}
                        className="px-5 py-2.5 bg-primary hover:bg-primary/95 text-on-primary rounded-lg font-body-md text-sm font-semibold flex items-center gap-1.5 transition-colors shadow-sm">
                        <span className="material-symbols-outlined text-sm">check</span>
                        Approve & Clear
                      </button>
                    </div>
                  )}
                </div>
              );
            })}

            {pendingRequests.length === 0 && (
              <div className="bg-surface-container-lowest p-12 rounded-xl border border-surface-container-highest text-center text-on-surface-variant shadow-sm">
                <span className="material-symbols-outlined text-5xl mb-3 text-secondary" style={{ fontVariationSettings: "'FILL' 1" }}>verified</span>
                <h4 className="font-headline-md text-headline-md font-semibold text-on-surface mb-1">Queue Fully Cleared</h4>
                <p className="font-body-md">No requests are awaiting your authorization at this time.</p>
              </div>
            )}
          </div>

          {/* Approval History */}
          <div className="lg:col-span-4 bg-surface-container-lowest p-5 rounded-xl border border-surface-container-highest shadow-sm flex flex-col gap-4 h-fit max-h-[80vh] overflow-y-auto">
            <h3 className="font-headline-md text-headline-md text-on-background font-semibold border-b border-surface-container-high pb-3">
              Approval History
            </h3>
            <div className="flex flex-col gap-4">
              {resolvedRequests.map((req) => {
                const isApproved = isHead ? req.steps.deptHead === true : req.steps.admin === true;
                return (
                  <div key={req.requestId} className="flex gap-3 pb-3 border-b border-surface-container-high/60 last:border-0 last:pb-0">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow-sm ${isApproved ? 'bg-primary-container/20 text-primary' : 'bg-error-container/20 text-error'}`}>
                      <span className="material-symbols-outlined text-sm">{isApproved ? 'check' : 'close'}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-body-md text-sm font-semibold text-on-surface truncate">{req.itemName}</p>
                      <p className="font-body-md text-xs text-on-surface-variant mt-0.5 truncate">Borrower: {req.requesterName}</p>
                      <div className="flex justify-between items-center mt-1">
                        <span className={`text-[10px] font-bold uppercase tracking-wide ${isApproved ? 'text-primary' : 'text-error'}`}>
                          {isApproved ? 'Approved' : 'Rejected'}
                        </span>
                        <span className="text-[10px] text-on-surface-variant">{new Date(req.dateSubmitted).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
              {resolvedRequests.length === 0 && (
                <p className="font-body-md text-xs text-on-surface-variant text-center py-6">No past approvals logged in this session.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── Extension Requests Tab (Admin only) ── */}
      {activeTab === 'extensions' && isAdmin && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter">
          <div className="lg:col-span-8 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h3 className="font-headline-md text-headline-md text-on-background font-semibold flex items-center gap-2">
                Pending Extensions
                <span className="bg-primary text-on-primary font-label-sm-caps text-label-sm-caps text-xs px-2.5 py-0.5 rounded-full">
                  {pendingExtensions.length}
                </span>
              </h3>
            </div>

            {pendingExtensions.map((ext) => (
              <div key={ext.extensionId} className="bg-surface-container-lowest border border-surface-container-highest rounded-xl shadow-sm p-5 flex flex-col gap-4">
                <div className="flex flex-col sm:flex-row justify-between items-start gap-3 pb-4 border-b border-surface-container-high">
                  <div>
                    <h4 className="font-headline-md text-headline-md font-bold text-on-background">{ext.itemName}</h4>
                    <p className="font-body-md text-xs text-on-surface-variant">SN: {ext.serialNumber}</p>
                  </div>
                  <div className="flex flex-col items-start sm:items-end text-sm">
                    <span className="font-body-md font-semibold text-on-surface">{ext.requesterName}</span>
                    <span className="font-body-md text-xs text-on-surface-variant mt-0.5">{ext.borrowerPhone}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
                  <div>
                    <p className="font-label-sm-caps text-[10px] text-on-surface-variant uppercase tracking-wider mb-1">Current Deadline</p>
                    <p className="font-semibold text-on-surface">{new Date(ext.currentDeadline).toLocaleDateString()}</p>
                  </div>
                  <div>
                    <p className="font-label-sm-caps text-[10px] text-on-surface-variant uppercase tracking-wider mb-1">Requested Extension</p>
                    <p className="font-semibold text-primary">+{ext.additionalDays} Day{ext.additionalDays !== 1 ? 's' : ''}</p>
                  </div>
                  <div>
                    <p className="font-label-sm-caps text-[10px] text-on-surface-variant uppercase tracking-wider mb-1">New Deadline Would Be</p>
                    <p className="font-semibold text-on-surface">
                      {new Date(new Date(ext.currentDeadline).getTime() + ext.additionalDays * 86400000).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <div>
                  <p className="font-label-sm-caps text-[10px] text-on-surface-variant uppercase tracking-wider mb-1 font-semibold">Reason Stated</p>
                  <p className="font-body-md text-sm text-on-surface bg-surface-container-low/40 p-3 rounded-lg border border-surface-container-low leading-relaxed">{ext.reason}</p>
                </div>

                {rejectingExtId === ext.extensionId ? (
                  <form onSubmit={handleConfirmRejectExt} className="bg-error-container/10 border border-error/20 p-4 rounded-xl flex flex-col gap-3">
                    <p className="font-body-md text-sm text-error font-bold">State rejection reason</p>
                    <textarea required rows="2" value={extRemarks} onChange={(e) => setExtRemarks(e.target.value)}
                      placeholder="e.g. Item is needed by another borrower..."
                      className="bg-surface border-0 rounded-lg p-2 text-on-surface font-body-md text-sm focus:ring-2 focus:ring-error" />
                    <div className="flex gap-2 justify-end">
                      <button type="button" onClick={() => setRejectingExtId(null)}
                        className="px-4 py-2 bg-surface border border-outline rounded-lg font-body-md text-xs font-semibold text-on-surface transition-colors">Cancel</button>
                      <button type="submit"
                        className="px-4 py-2 bg-error hover:bg-error/95 text-on-error rounded-lg font-body-md text-xs font-semibold transition-colors">Confirm Rejection</button>
                    </div>
                  </form>
                ) : (
                  <div className="flex gap-3 justify-end pt-3 border-t border-surface-container-high/60">
                    <button onClick={() => handleRejectExtClick(ext.extensionId)}
                      className="px-5 py-2.5 bg-surface border border-outline hover:bg-surface-container-high rounded-lg font-body-md text-sm font-semibold text-on-surface flex items-center gap-1.5 transition-colors">
                      <span className="material-symbols-outlined text-sm">close</span>
                      Reject
                    </button>
                    <button onClick={() => handleApproveExt(ext.extensionId)}
                      className="px-5 py-2.5 bg-primary hover:bg-primary/95 text-on-primary rounded-lg font-body-md text-sm font-semibold flex items-center gap-1.5 transition-colors shadow-sm">
                      <span className="material-symbols-outlined text-sm">more_time</span>
                      Approve Extension
                    </button>
                  </div>
                )}
              </div>
            ))}

            {pendingExtensions.length === 0 && (
              <div className="bg-surface-container-lowest p-12 rounded-xl border border-surface-container-highest text-center text-on-surface-variant shadow-sm">
                <span className="material-symbols-outlined text-5xl mb-3 text-secondary" style={{ fontVariationSettings: "'FILL' 1" }}>more_time</span>
                <h4 className="font-headline-md text-headline-md font-semibold text-on-surface mb-1">No Pending Extensions</h4>
                <p className="font-body-md">No borrowers have requested deadline extensions.</p>
              </div>
            )}
          </div>

          {/* Extensions History */}
          <div className="lg:col-span-4 bg-surface-container-lowest p-5 rounded-xl border border-surface-container-highest shadow-sm flex flex-col gap-4 h-fit max-h-[80vh] overflow-y-auto">
            <h3 className="font-headline-md text-headline-md text-on-background font-semibold border-b border-surface-container-high pb-3">Extension History</h3>
            <div className="flex flex-col gap-4">
              {resolvedExtensions.map((ext) => (
                <div key={ext.extensionId} className="flex gap-3 pb-3 border-b border-surface-container-high/60 last:border-0 last:pb-0">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow-sm ${ext.status === 'Approved' ? 'bg-primary-container/20 text-primary' : 'bg-error-container/20 text-error'}`}>
                    <span className="material-symbols-outlined text-sm">{ext.status === 'Approved' ? 'check' : 'close'}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-body-md text-sm font-semibold text-on-surface truncate">{ext.itemName}</p>
                    <p className="font-body-md text-xs text-on-surface-variant truncate">+{ext.additionalDays}d • {ext.requesterName}</p>
                    <span className={`text-[10px] font-bold uppercase tracking-wide ${ext.status === 'Approved' ? 'text-primary' : 'text-error'}`}>{ext.status}</span>
                  </div>
                </div>
              ))}
              {resolvedExtensions.length === 0 && (
                <p className="font-body-md text-xs text-on-surface-variant text-center py-6">No past extensions processed.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Approvals;
