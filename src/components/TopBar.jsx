import { Link } from 'react-router-dom';
import { useDatabase } from '../context/DatabaseContext';

const TopBar = ({ toggleSidebar }) => {
  const { currentUser, notifications } = useDatabase();

  if (!currentUser) return null;

  // Check for unread alerts
  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <header className="fixed top-0 right-0 left-0 md:left-[260px] h-16 flex justify-between items-center px-margin_mobile md:px-margin_desktop bg-surface border-b border-surface-container-highest shadow-sm z-40">
      <div className="flex items-center gap-4 flex-1">
        {/* Hamburger Menu for Mobile */}
        <button 
          onClick={toggleSidebar} 
          className="md:hidden text-primary p-2 rounded-full hover:bg-surface-container-low transition-colors"
          aria-label="Toggle Navigation Sidebar"
        >
          <span className="material-symbols-outlined">menu</span>
        </button>

        {/* Global Search Prompt */}
        <div className="relative w-64 focus-within:ring-2 focus-within:ring-secondary-container rounded-full transition-shadow hidden sm:block">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant select-none">search</span>
          <input 
            className="w-full bg-surface-container-low border-0 rounded-full py-2 pl-10 pr-4 font-body-md text-body-md text-on-surface placeholder:text-on-surface-variant focus:ring-0" 
            placeholder="Search equipment..." 
            type="text"
          />
        </div>
      </div>

      <div className="flex items-center gap-4">
        {/* Notifications Icon with dynamic badge */}
        <Link 
          to="/notifications" 
          className="p-2 text-primary hover:bg-surface-container-low transition-colors rounded-full relative"
          aria-label="View Notifications Feed"
        >
          <span className="material-symbols-outlined">notifications</span>
          {unreadCount > 0 && (
            <span className="absolute top-2 right-2 w-2 h-2 bg-error rounded-full" />
          )}
        </Link>

        {/* Help button */}
        <button className="p-2 text-primary hover:bg-surface-container-low transition-colors rounded-full" aria-label="Help Center">
          <span className="material-symbols-outlined">help</span>
        </button>

        {/* User profile detail summary */}
        <div className="flex items-center gap-2 border-l border-surface-container-highest pl-4">
          <div className="w-8 h-8 rounded-full overflow-hidden border border-surface-container-highest">
            <img 
              id="user-avatar" 
              alt={`${currentUser.name}'s Avatar`} 
              className="w-full h-full object-cover" 
              src={currentUser.avatar}
            />
          </div>
          <span className="font-body-md text-body-md text-on-surface font-semibold hidden md:block">
            {currentUser.name}
          </span>
        </div>
      </div>
    </header>
  );
};

export default TopBar;
