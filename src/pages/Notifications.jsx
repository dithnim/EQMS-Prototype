import { useState } from 'react';
import { useDatabase } from '../context/DatabaseContext';

const Notifications = () => {
  const { currentUser, notifications, markNotificationsAsRead, markNotificationAsRead } = useDatabase();
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');

  if (!currentUser) return null;

  const filtered = notifications.filter(n => {
    const matchesSearch = n.message.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = typeFilter === 'All' || n.type === typeFilter;
    return matchesSearch && matchesType;
  });

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <div className="flex flex-col gap-stack_lg max-w-4xl mx-auto">
      {/* Header */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-headline-lg text-headline-lg text-on-background">Notifications Feed</h2>
          <p className="font-body-md text-body-md text-on-surface-variant mt-1">
            Stay updated with equipment borrow approvals, clearance reviews, and overdue warnings.
          </p>
        </div>
        {unreadCount > 0 && (
          <button
            onClick={() => markNotificationsAsRead()}
            className="bg-surface border border-outline hover:bg-surface-container-high text-on-surface font-body-md font-semibold px-4 py-2.5 rounded-lg flex items-center gap-1.5 transition-colors shadow-sm shrink-0"
          >
            <span className="material-symbols-outlined text-sm">done_all</span>
            Mark All as Read
          </button>
        )}
      </header>

      {/* Search & Filter */}
      <div className="bg-surface-container-lowest p-4 rounded-xl border border-surface-container-highest shadow-sm flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="relative w-full sm:w-80">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-md select-none">search</span>
          <input
            type="text"
            placeholder="Search notifications..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-surface-container-low border-0 rounded-lg py-2.5 pl-10 pr-4 font-body-md text-body-md text-on-surface placeholder:text-on-surface-variant focus:ring-2 focus:ring-secondary-container"
          />
        </div>
        <div className="flex flex-wrap gap-2 w-full sm:w-auto">
          {['All', 'overdue', 'request', 'status'].map(t => (
            <button
              key={t}
              onClick={() => setTypeFilter(t)}
              className={`px-3 py-1.5 font-label-sm-caps text-label-sm-caps rounded-lg transition-all border capitalize
                ${typeFilter === t
                  ? 'bg-primary border-primary text-on-primary font-bold shadow-sm'
                  : 'bg-surface border-surface-container-highest hover:bg-surface-container-low text-on-surface-variant'}`}
            >
              {t === 'All' ? 'All' : t === 'overdue' ? 'Overdue' : t === 'request' ? 'Requests' : 'Status'}
            </button>
          ))}
        </div>
      </div>

      {/* Notifications List */}
      <div className="bg-surface-container-lowest border border-surface-container-highest rounded-xl shadow-sm overflow-hidden flex flex-col divide-y divide-surface-container-high/60">
        {filtered.map((notif) => {
          let icon = 'notifications';
          let iconBg = 'bg-surface-container-low text-on-surface-variant';

          if (notif.type === 'overdue') {
            icon = 'warning';
            iconBg = 'bg-error-container text-error';
          } else if (notif.type === 'request') {
            icon = 'assignment';
            iconBg = 'bg-secondary-container/20 text-on-secondary-container';
          } else if (notif.type === 'status') {
            icon = 'verified_user';
            iconBg = 'bg-primary-container/20 text-primary';
          }

          return (
            <div
              key={notif.notifId}
              className={`p-4 sm:p-5 flex gap-4 transition-colors duration-150 relative overflow-hidden
                ${!notif.isRead ? 'bg-surface-bright/70' : 'opacity-80'}`}
            >
              {!notif.isRead && (
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary" />
              )}

              <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 shadow-sm ${iconBg}`}>
                <span className="material-symbols-outlined text-md">{icon}</span>
              </div>

              <div className="flex-1 min-w-0">
                <p className={`font-body-md text-sm text-on-surface leading-relaxed ${!notif.isRead ? 'font-semibold' : ''}`}>
                  {notif.message}
                </p>
                <div className="flex items-center gap-2 mt-2 text-[10px] text-on-surface-variant font-medium">
                  <span className="material-symbols-outlined text-sm">schedule</span>
                  <span>{new Date(notif.sentAt).toLocaleString(undefined, {
                    month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
                  })}</span>
                  {!notif.isRead && (
                    <>
                      <span>•</span>
                      <span className="text-primary font-bold uppercase tracking-wider">Unread</span>
                    </>
                  )}
                </div>
              </div>

              {/* Per-notification mark as read */}
              {!notif.isRead && (
                <button
                  onClick={() => markNotificationAsRead(notif.notifId)}
                  className="shrink-0 p-1.5 rounded-lg hover:bg-surface-container-high text-on-surface-variant transition-colors self-start"
                  title="Mark as read"
                >
                  <span className="material-symbols-outlined text-sm">done</span>
                </button>
              )}
            </div>
          );
        })}

        {filtered.length === 0 && (
          <div className="p-12 text-center text-on-surface-variant">
            <span className="material-symbols-outlined text-5xl mb-3 text-on-surface-variant/30">notifications_off</span>
            <h4 className="font-headline-md text-headline-md font-semibold text-on-surface mb-1">
              {notifications.length === 0 ? 'Your inbox is clear' : 'No notifications match your search'}
            </h4>
            <p className="font-body-md">
              {notifications.length === 0
                ? 'When there are status updates or action requests, they will show up here.'
                : 'Try adjusting your search or filter.'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Notifications;
