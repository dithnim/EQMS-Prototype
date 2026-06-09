import { Link } from 'react-router-dom';
import { useDatabase } from '../context/DatabaseContext';

const getSystemDate = (offset) => {
  return new Date(Date.now() + offset);
};

const Dashboard = () => {
  const { 
    currentUser, 
    equipment, 
    requests, 
    records, 
    notifications,
    timeOffset, 
    advanceTime, 
    resetTime 
  } = useDatabase();

  const systemTime = getSystemDate(timeOffset);

  if (!currentUser) return null;

  // Render stats cards based on role
  const getStats = () => {
    if (currentUser.role === 'university_admin') {
      const total = equipment.length;
      const available = equipment.filter(e => e.status === 'Available').length;
      const active = records.filter(r => r.actualReturnDate === null).length;
      const overdue = records.filter(r => r.isOverdue).length;

      return [
        { title: 'Global Inventory', value: total, icon: 'category', color: 'bg-primary-fixed text-on-primary-fixed' },
        { title: 'Available Items', value: available, icon: 'check_circle', color: 'bg-secondary-fixed text-on-secondary-fixed' },
        { title: 'Active Borrows', value: active, icon: 'hourglass_top', color: 'bg-surface-container-highest text-on-surface-variant' },
        { title: 'Overdue Items', value: overdue, icon: 'pending_actions', color: 'bg-error-container text-on-error-container font-bold text-error' }
      ];
    } else if (currentUser.role === 'dept_head') {
      const deptItems = equipment.filter(e => e.ownerName === currentUser.department);
      const total = deptItems.length;
      const available = deptItems.filter(e => e.status === 'Available').length;
      const active = records.filter(r => r.actualReturnDate === null && deptItems.some(di => di.itemId === r.itemId)).length;
      const pending = requests.filter(r => r.status === 'Pending Dept. Head' && deptItems.some(di => di.itemId === r.itemId)).length;

      return [
        { title: 'Faculty Inventory', value: total, icon: 'category', color: 'bg-primary-fixed text-on-primary-fixed' },
        { title: 'Available Items', value: available, icon: 'check_circle', color: 'bg-secondary-fixed text-on-secondary-fixed' },
        { title: 'Active Borrows', value: active, icon: 'hourglass_top', color: 'bg-surface-container-highest text-on-surface-variant' },
        { title: 'Pending Approval', value: pending, icon: 'pending_actions', color: 'bg-error-container text-on-error-container' }
      ];
    } else if (currentUser.role === 'club_coordinator') {
      const myClub = currentUser.club;
      const clubItems = myClub
        ? equipment.filter(e => e.ownerName === myClub || e.ownerType === 'club')
        : equipment.filter(e => e.ownerType === 'club');
      const total = clubItems.length;
      const available = clubItems.filter(e => e.status === 'Available').length;
      const myRequests = requests.filter(r => r.requesterId === currentUser.userId).length;
      const active = records.filter(r => r.actualReturnDate === null && r.borrowerId === currentUser.userId).length;

      return [
        { title: 'Club Inventory', value: total, icon: 'category', color: 'bg-primary-fixed text-on-primary-fixed' },
        { title: 'Available Items', value: available, icon: 'check_circle', color: 'bg-secondary-fixed text-on-secondary-fixed' },
        { title: 'Active Borrows', value: active, icon: 'hourglass_top', color: 'bg-surface-container-highest text-on-surface-variant' },
        { title: 'Club Requests', value: myRequests, icon: 'pending_actions', color: 'bg-error-container text-on-error-container' }
      ];
    } else { // Student & External
      const totalAvail = equipment.filter(e => e.status === 'Available').length;
      const myRequests = requests.filter(r => r.requesterId === currentUser.userId).length;
      const active = records.filter(r => r.actualReturnDate === null && r.borrowerId === currentUser.userId).length;
      const overdue = records.filter(r => r.isOverdue && r.borrowerId === currentUser.userId).length;

      return [
        { title: 'Available Equipment', value: totalAvail, icon: 'category', color: 'bg-primary-fixed text-on-primary-fixed' },
        { title: 'My Active Borrows', value: active, icon: 'check_circle', color: 'bg-secondary-fixed text-on-secondary-fixed' },
        { title: 'My Requests', value: myRequests, icon: 'hourglass_top', color: 'bg-surface-container-highest text-on-surface-variant' },
        { title: 'Overdue Items', value: overdue, icon: 'pending_actions', color: overdue > 0 ? 'bg-error-container text-on-error-container font-bold text-error' : 'bg-surface-container-low text-on-surface-variant' }
      ];
    }
  };

  // Get table requests based on role
  const getFilteredRequests = () => {
    let filtered;
    if (currentUser.role === 'university_admin') {
      filtered = requests;
    } else if (currentUser.role === 'dept_head') {
      filtered = requests.filter(r => {
        const item = equipment.find(eq => eq.itemId === r.itemId);
        return item && item.ownerName === currentUser.department;
      });
    } else {
      filtered = requests.filter(r => r.requesterId === currentUser.userId);
    }
    // Sort by date submitted descending
    return [...filtered].sort((a, b) => new Date(b.dateSubmitted) - new Date(a.dateSubmitted)).slice(0, 5);
  };

  // Get quick action list based on role
  const getQuickActions = () => {
    if (currentUser.role === 'university_admin') {
      return [
        { name: 'Browse Equipment Catalog', icon: 'search', color: 'bg-surface-container-low hover:bg-surface-container-high border border-surface-container-highest text-on-background', to: '/catalog' },
        { name: 'Process Returns', icon: 'assignment_return', color: 'bg-primary text-on-primary hover:bg-primary/95 shadow-sm', to: '/return' },
        { name: 'Review Approvals Queue', icon: 'fact_check', color: 'bg-surface-container-low hover:bg-surface-container-high border border-surface-container-highest text-on-background', to: '/approvals' }
      ];
    } else if (currentUser.role === 'dept_head') {
      return [
        { name: 'Manage Catalog Items', icon: 'edit_document', color: 'bg-surface-container-low hover:bg-surface-container-high border border-surface-container-highest text-on-background', to: '/catalog' },
        { name: 'Review Approvals Queue', icon: 'fact_check', color: 'bg-primary text-on-primary hover:bg-primary/95 shadow-sm', to: '/approvals' }
      ];
    } else {
      return [
        { name: 'Browse Equipment Catalog', icon: 'search', color: 'bg-surface-container-low hover:bg-surface-container-high border border-surface-container-highest text-on-background', to: '/catalog' },
        { name: 'Submit New Request', icon: 'add_circle', color: 'bg-primary text-on-primary hover:bg-primary/95 shadow-sm', to: '/catalog' },
        { name: 'View My Requests', icon: 'history', color: 'bg-surface-container-low hover:bg-surface-container-high border border-surface-container-highest text-on-background', to: '/requests' }
      ];
    }
  };

  const getUnreadAlerts = () => {
    return notifications.filter(n => !n.isRead).slice(0, 3);
  };

  const getOverdueRecords = () => {
    return records.filter(r => r.isOverdue && r.actualReturnDate === null).slice(0, 3);
  };

  const stats = getStats();
  const recentRequests = getFilteredRequests();
  const quickActions = getQuickActions();
  const unreadAlerts = getUnreadAlerts();
  const overdueRecords = getOverdueRecords();

  const formattedTimeOffset = () => {
    if (timeOffset > 0) {
      const days = Math.round(timeOffset / (24 * 60 * 60 * 1000));
      return `Time: +${days} Day(s) Ahead`;
    }
    return 'Time: Normal';
  };

  return (
    <div className="flex flex-col gap-stack_lg">
      {/* Welcome header with simulator controls */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-headline-lg text-headline-lg text-on-background">Welcome back, {currentUser.name}</h2>
          <p className="font-body-md text-body-md text-on-surface-variant mt-1">
            {currentUser.department || ''} {currentUser.club ? '• ' + currentUser.club : ''} 
            ({currentUser.role.replace('_', ' ').replace(/\b\w/g, c => c.toUpperCase())})
          </p>
        </div>

        {/* Time Simulator Panel */}
        <div className="bg-surface-container-high border border-surface-container-highest p-3 rounded-xl flex items-center gap-3 shadow-sm">
          <div className="flex flex-col">
            <span className="font-label-sm-caps text-[10px] text-on-surface-variant uppercase font-bold">Time Machine</span>
            <span className={`font-body-md text-body-md font-bold ${timeOffset > 0 ? 'text-error' : 'text-primary'}`}>
              {formattedTimeOffset()}
            </span>
          </div>
          <div className="flex gap-2">
            <button 
              onClick={() => advanceTime(24)}
              className="bg-primary hover:bg-primary/95 text-on-primary font-label-sm-caps text-[11px] px-3 py-2 rounded-lg transition-colors flex items-center gap-1 shadow-sm"
            >
              <span className="material-symbols-outlined text-sm">fast_forward</span>
              Simulate 24h
            </button>
            {timeOffset > 0 && (
              <button 
                onClick={resetTime}
                className="bg-surface border border-outline text-on-surface font-label-sm-caps text-[11px] px-3 py-2 rounded-lg transition-colors flex items-center gap-1 shadow-sm"
              >
                <span className="material-symbols-outlined text-sm">restart_alt</span>
                Reset
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Stats Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter">
        {stats.map((stat, idx) => (
          <div key={idx} className="bg-surface-container-lowest p-5 rounded-xl border border-surface-container-highest shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05)] flex flex-col">
            <div className="flex justify-between items-start mb-4">
              <div className={`w-10 h-10 rounded-full ${stat.color} flex items-center justify-center`}>
                <span className="material-symbols-outlined">{stat.icon}</span>
              </div>
            </div>
            <h3 className="font-label-sm-caps text-label-sm-caps text-on-surface-variant mb-1">{stat.title}</h3>
            <p className="font-headline-xl text-headline-xl text-on-background font-bold">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Bento Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter">
        {/* Recent Requests (Left) */}
        <div className="lg:col-span-8 bg-surface-container-lowest rounded-xl border border-surface-container-highest shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05)] overflow-hidden">
          <div className="p-5 border-b border-surface-container-highest flex justify-between items-center bg-surface-bright">
            <h3 className="font-headline-md text-headline-md text-on-background font-semibold">Recent Requests</h3>
            <Link className="font-body-md text-body-md text-primary hover:underline font-semibold" to="/requests">View All</Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr class="bg-surface-container-low border-b border-surface-container-highest">
                  <th className="p-4 font-label-sm-caps text-label-sm-caps text-on-surface-variant font-semibold">Item</th>
                  <th className="p-4 font-label-sm-caps text-label-sm-caps text-on-surface-variant font-semibold">Requester</th>
                  <th className="p-4 font-label-sm-caps text-label-sm-caps text-on-surface-variant font-semibold">Date Submitted</th>
                  <th className="p-4 font-label-sm-caps text-label-sm-caps text-on-surface-variant font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-container-highest">
                {recentRequests.map((req) => {
                  const item = equipment.find(eq => eq.itemId === req.itemId) || {};
                  
                  let badgeClass = 'bg-secondary-container/10 text-on-secondary-container border-secondary-container/20'; // Pending
                  if (req.status.includes('Approved') || req.status.includes('Out')) {
                    badgeClass = 'bg-primary-container/15 text-primary border-primary-container/20';
                  } else if (req.status === 'Rejected') {
                    badgeClass = 'bg-error-container text-on-error-container border-error/20';
                  } else if (req.status === 'Returned') {
                    badgeClass = 'bg-surface-container-highest text-on-surface-variant border-surface-dim';
                  }

                  return (
                    <tr key={req.requestId} className="hover:bg-surface-container-low/50 transition-colors">
                      <td className="p-4 flex items-center gap-3">
                        <div className="w-12 h-12 rounded-lg overflow-hidden bg-surface-container-highest flex-shrink-0">
                          <img alt={req.itemName} className="w-full h-full object-cover" src={item.image} />
                        </div>
                        <div>
                          <p className="font-body-md text-body-md font-semibold text-on-background">{req.itemName}</p>
                          <p className="font-body-md text-body-md text-on-surface-variant text-sm">ID: {req.serialNumber}</p>
                        </div>
                      </td>
                      <td className="p-4 font-body-md text-body-md text-on-surface">
                        {req.requesterId === currentUser.userId ? 'Self' : req.requesterName}
                      </td>
                      <td className="p-4 font-body-md text-body-md text-on-surface-variant">
                        {new Date(req.dateSubmitted).toLocaleDateString()}
                      </td>
                      <td className="p-4">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full font-label-sm-caps text-label-sm-caps border ${badgeClass}`}>
                          {req.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {recentRequests.length === 0 && (
              <div className="p-8 text-center text-on-surface-variant">
                <span className="material-symbols-outlined text-4xl mb-2 text-on-surface-variant/40">assignment_late</span>
                <p className="font-body-md">No borrow requests found.</p>
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions & Side Widgets (Right) */}
        <div className="lg:col-span-4 flex flex-col gap-gutter">
          {/* Quick Actions Panel */}
          <div className="bg-surface-container-lowest rounded-xl border border-surface-container-highest shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05)] p-5">
            <h3 className="font-headline-md text-headline-md text-on-background mb-4 font-semibold">Quick Actions</h3>
            <div className="flex flex-col gap-3">
              {quickActions.map((act, idx) => (
                <Link 
                  key={idx} 
                  to={act.to} 
                  className={`w-full flex items-center justify-between p-4 rounded-lg transition-colors group ${act.color}`}
                >
                  <div className="flex items-center gap-3">
                    <span className="material-symbols-outlined group-hover:scale-110 transition-transform">{act.icon}</span>
                    <span className="font-body-md text-body-md font-semibold">{act.name}</span>
                  </div>
                  <span className="material-symbols-outlined">arrow_forward</span>
                </Link>
              ))}
            </div>
          </div>

          {/* Conditional Side Widget */}
          {['university_admin', 'dept_head'].includes(currentUser.role) ? (
            /* Overdue Widget for Admins/Heads */
            <div className="bg-surface-container-lowest rounded-xl border border-surface-container-highest shadow-sm flex flex-col overflow-hidden">
              <div className="p-4 border-b border-surface-container-highest bg-surface-container-low/50">
                <h3 className="font-headline-md text-headline-md text-on-surface flex items-center gap-2 font-semibold">
                  <span className="material-symbols-outlined text-error" style={{ fontVariationSettings: "'FILL' 1" }}>warning</span>
                  Critical Overdue
                </h3>
              </div>
              <div className="p-4 flex flex-col gap-4">
                {overdueRecords.map(rec => {
                  const diff = systemTime 
                    ? Math.max(1, Math.round((systemTime - new Date(rec.returnDeadline)) / (24 * 60 * 60 * 1000)))
                    : 1;
                  return (
                    <div key={rec.recordId} className="flex gap-3 pb-4 border-b border-surface-container-highest/50 last:border-0 last:pb-0">
                      <div className="w-10 h-10 rounded-lg bg-error/10 text-error flex items-center justify-center shrink-0">
                        <span className="material-symbols-outlined">warning</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-body-md text-body-md text-on-surface font-semibold truncate">{rec.itemName}</p>
                        <p className="font-label-sm-caps text-label-sm-caps text-error mb-1 font-semibold">{diff} Day(s) Overdue</p>
                        <div className="flex items-center gap-2 text-on-surface-variant bg-surface-container-low rounded px-2 py-1 w-fit">
                          <span className="material-symbols-outlined text-[14px]">person</span>
                          <span className="font-body-md text-body-md text-[12px]">{rec.borrowerName} • {rec.borrowerPhone}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
                {overdueRecords.length === 0 && (
                  <div className="text-center py-6 text-on-surface-variant">
                    <span className="material-symbols-outlined text-3xl mb-1 text-secondary">check_circle</span>
                    <p className="font-body-md">All active loans in good standing.</p>
                  </div>
                )}
              </div>
              {overdueRecords.length > 0 && currentUser.role === 'university_admin' && (
                <Link 
                  to="/return" 
                  className="p-3 text-center border-t border-surface-container-highest font-body-md text-body-md text-primary font-medium hover:bg-surface-container-low transition-colors block"
                >
                  View All Overdue ({overdueRecords.length})
                </Link>
              )}
            </div>
          ) : (
            /* Policy & Alerts Widget for Requesters */
            <div className="flex flex-col gap-4">
              <div className="bg-secondary-container rounded-xl p-5 relative overflow-hidden">
                <div className="absolute -right-4 -bottom-4 opacity-20">
                  <span className="material-symbols-outlined text-9xl">info</span>
                </div>
                <h4 className="font-headline-md text-headline-md text-on-secondary-container mb-2 relative z-10 font-semibold">Return Policy Update</h4>
                <p className="font-body-md text-body-md text-on-secondary-container/80 relative z-10">Please note that all lab equipment must now be returned within 48 hours of checkout unless extended via the portal.</p>
              </div>

              <div className="bg-surface-container-lowest border border-surface-container-highest rounded-xl p-5 shadow-sm">
                <h4 className="font-headline-md text-headline-md text-on-surface mb-3 flex items-center gap-2 font-semibold">
                  <span className="material-symbols-outlined text-primary">notifications</span>
                  Recent Alerts
                </h4>
                <div className="flex flex-col gap-3">
                  {unreadAlerts.map(n => (
                    <div key={n.notifId} className="flex gap-2 text-sm text-on-surface-variant pb-2 border-b border-surface-container-high last:border-0 last:pb-0">
                      <span className="material-symbols-outlined text-primary text-md">notifications_active</span>
                      <p className="font-body-md text-xs">{n.message}</p>
                    </div>
                  ))}
                  {unreadAlerts.length === 0 && (
                    <p className="font-body-md text-xs text-on-surface-variant/75">No new notifications.</p>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
