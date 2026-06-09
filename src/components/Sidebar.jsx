import { NavLink, Link, useNavigate } from 'react-router-dom';
import { useDatabase } from '../context/DatabaseContext';

const Sidebar = ({ isOpen, toggleSidebar }) => {
  const { currentUser, login, requests } = useDatabase();
  const navigate = useNavigate();

  if (!currentUser) return null;

  // Handle on-the-fly role changes
  const handleRoleChange = (e) => {
    const selectedRole = e.target.value;
    login(selectedRole);
    // Redirect to dashboard on role change to prevent route guard locks
    navigate('/dashboard');
  };

  // Compute pending approval badges
  let pendingCount = 0;
  if (currentUser.role === 'dept_head') {
    pendingCount = requests.filter(r => r.status === 'Pending Dept. Head' && r.requesterRole !== 'external').length;
  } else if (currentUser.role === 'university_admin') {
    pendingCount = requests.filter(r => 
      r.status === 'Approved by Dept. Head' || 
      (r.requesterRole === 'external' && r.status === 'Pending Dept. Head')
    ).length;
  }

  // Navigation schema based on role
  const isExternal = currentUser.role === 'external';
  
  const mainLinks = [
    { name: 'Dashboard', icon: 'dashboard', to: '/dashboard' },
  ];

  if (!isExternal) {
    mainLinks.push({ name: 'Equipment Catalog', icon: 'inventory_2', to: '/catalog' });
  }

  mainLinks.push({ name: 'Borrow Requests', icon: 'sync_alt', to: '/requests' });

  if (['dept_head', 'university_admin'].includes(currentUser.role)) {
    mainLinks.push({ 
      name: 'Approvals Queue', 
      icon: 'fact_check', 
      to: '/approvals', 
      badge: pendingCount > 0 ? pendingCount : null 
    });
  }

  if (currentUser.role === 'university_admin') {
    mainLinks.push({ name: 'Process Returns', icon: 'assignment_return', to: '/return' });
    mainLinks.push({ name: 'User Management', icon: 'manage_accounts', to: '/users' });
    mainLinks.push({ name: 'Reports', icon: 'bar_chart', to: '/reports' });
  }

  mainLinks.push({ name: 'Notifications', icon: 'notifications', to: '/notifications' });

  const activeClass = 'bg-secondary-container text-on-secondary-container font-bold scale-95 shadow-sm';
  const inactiveClass = 'text-surface-variant hover:text-surface-container-lowest hover:bg-on-primary-fixed-variant/10';

  return (
    <aside 
      className={`fixed left-0 top-0 h-screen w-[260px] flex flex-col p-4 bg-primary-container border-r border-outline-variant/20 shadow-md transition-all duration-300 z-50 md:translate-x-0 
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}
    >
      {/* Brand Header */}
      <div className="flex items-center justify-between mb-6 mt-2 px-2">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded bg-surface-container-lowest flex items-center justify-center text-primary-container font-bold shadow-sm select-none">
            USJ
          </div>
          <div className="flex flex-col">
            <h1 className="font-headline-xl text-headline-xl text-surface-container-lowest tracking-tight leading-none mb-1 font-bold">EquipTrack</h1>
            <p className="font-label-sm-caps text-[9px] text-secondary-container uppercase tracking-wider">Univ. of Sri Jayewardenepura</p>
          </div>
        </div>
        
        {/* Close Button for Mobile Drawer */}
        <button 
          onClick={toggleSidebar} 
          className="md:hidden text-surface-container-lowest hover:bg-on-primary-fixed-variant/10 p-1 rounded-full flex items-center justify-center"
        >
          <span className="material-symbols-outlined text-xl">close</span>
        </button>
      </div>

      {/* Role Switcher */}
      <div className="mb-6 px-4 py-2 bg-on-primary-fixed-variant/20 rounded-lg flex flex-col gap-1 border border-outline-variant/10">
        <label className="font-label-sm-caps text-[9px] text-primary-fixed-dim uppercase tracking-wider">Demo Role Switcher</label>
        <div className="relative flex items-center">
          <select 
            value={currentUser.role}
            onChange={handleRoleChange}
            className="w-full bg-transparent border-0 p-0 pr-6 text-body-md font-bold text-surface-container-lowest focus:ring-0 cursor-pointer appearance-none"
          >
            <option value="student" className="text-on-surface">Student</option>
            <option value="club_coordinator" class="text-on-surface">Club Coordinator</option>
            <option value="dept_head" class="text-on-surface">Department Head</option>
            <option value="university_admin" class="text-on-surface">University Admin</option>
            <option value="external" class="text-on-surface">External Party</option>
          </select>
          <span className="material-symbols-outlined absolute right-0 text-secondary-container text-sm pointer-events-none select-none">swap_vert</span>
        </div>
      </div>

      {/* Nav Links */}
      <nav className="flex-grow flex flex-col gap-1 overflow-y-auto">
        {mainLinks.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            onClick={() => isOpen && toggleSidebar()}
            className={({ isActive }) => `flex items-center gap-3 px-4 py-3 transition-all rounded-lg ${isActive ? activeClass : inactiveClass}`}
          >
            <span className="material-symbols-outlined">{link.icon}</span>
            <span className="font-body-md text-body-md">{link.name}</span>
            {link.badge !== undefined && link.badge !== null && (
              <span className="ml-auto bg-primary-container text-surface-container-lowest font-label-sm-caps text-label-sm-caps px-2 py-0.5 rounded-full">
                {link.badge}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Footer Nav */}
      <div className="mt-auto border-t border-outline-variant/20 pt-4 flex flex-col gap-1">
        <Link 
          to="#" 
          className="flex items-center gap-3 px-4 py-3 text-surface-variant hover:text-surface-container-lowest hover:bg-on-primary-fixed-variant/10 transition-colors rounded-lg"
        >
          <span className="material-symbols-outlined">settings</span>
          <span className="font-body-md text-body-md">Settings</span>
        </Link>
        <Link 
          to="/login"
          onClick={() => {
            localStorage.removeItem('eqms_current_user');
            if (isOpen) toggleSidebar();
          }}
          className="flex items-center gap-3 px-4 py-3 text-surface-variant hover:text-surface-container-lowest hover:bg-on-primary-fixed-variant/10 transition-colors rounded-lg"
        >
          <span className="material-symbols-outlined">logout</span>
          <span className="font-body-md text-body-md">Sign Out</span>
        </Link>
      </div>
    </aside>
  );
};

export default Sidebar;
