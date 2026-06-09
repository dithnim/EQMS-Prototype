import { useState } from 'react';
import { useDatabase } from '../context/DatabaseContext';

const ROLES = ['student', 'club_coordinator', 'dept_head', 'university_admin', 'external'];
const ROLE_LABELS = {
  student: 'Student',
  club_coordinator: 'Club Coordinator',
  dept_head: 'Department Head',
  university_admin: 'University Admin',
  external: 'External Party'
};

const emptyForm = {
  name: '',
  email: '',
  role: 'student',
  department: '',
  club: '',
  phone: '',
  isActive: true
};

const Users = () => {
  const { currentUser, users, addUser, updateUser } = useDatabase();

  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [formData, setFormData] = useState(emptyForm);

  if (!currentUser || currentUser.role !== 'university_admin') return null;

  const filtered = users.filter(u => {
    const matchesSearch = u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (u.department || '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole = roleFilter === 'All' || u.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const openAddModal = () => {
    setEditingUser(null);
    setFormData(emptyForm);
    setIsModalOpen(true);
  };

  const openEditModal = (user) => {
    setEditingUser(user);
    setFormData({
      name: user.name,
      email: user.email,
      role: user.role,
      department: user.department || '',
      club: user.club || '',
      phone: user.phone || '',
      isActive: user.isActive !== false
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim()) {
      alert('Name and email are required.');
      return;
    }
    if (editingUser) {
      updateUser({ ...editingUser, ...formData });
    } else {
      addUser(formData);
    }
    setIsModalOpen(false);
  };

  const toggleActive = (user) => {
    const action = user.isActive ? 'deactivate' : 'reactivate';
    if (window.confirm(`Are you sure you want to ${action} ${user.name}?`)) {
      updateUser({ ...user, isActive: !user.isActive });
    }
  };

  const roleBadge = (role) => {
    const colors = {
      university_admin: 'bg-error-container/20 text-error border-error/20',
      dept_head: 'bg-primary-container/15 text-primary border-primary-container/30',
      club_coordinator: 'bg-secondary-container/15 text-on-secondary-container border-secondary-container/30',
      student: 'bg-surface-container-high text-on-surface-variant border-surface-container-highest',
      external: 'bg-tertiary-container/15 text-on-tertiary-container border-tertiary-container/30'
    };
    return colors[role] || '';
  };

  return (
    <div className="flex flex-col gap-stack_lg">
      {/* Header */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-headline-lg text-headline-lg text-on-background">User Management</h2>
          <p className="font-body-md text-body-md text-on-surface-variant mt-1">
            Manage university accounts, roles, and access permissions.
          </p>
        </div>
        <button
          onClick={openAddModal}
          className="bg-primary hover:bg-primary/95 text-on-primary font-body-md font-semibold px-5 py-2.5 rounded-lg flex items-center gap-2 shadow-sm transition-colors"
        >
          <span className="material-symbols-outlined">person_add</span>
          Add New User
        </button>
      </header>

      {/* Filter Bar */}
      <div className="bg-surface-container-lowest p-4 rounded-xl border border-surface-container-highest shadow-sm flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="relative w-full sm:w-80">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-md select-none">search</span>
          <input
            type="text"
            placeholder="Search by name, email, department..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-surface-container-low border-0 rounded-lg py-2.5 pl-10 pr-4 font-body-md text-body-md text-on-surface placeholder:text-on-surface-variant focus:ring-2 focus:ring-secondary-container"
          />
        </div>
        <div className="flex flex-col w-full sm:w-auto">
          <span className="font-label-sm-caps text-[9px] text-on-surface-variant uppercase tracking-wider mb-1 font-semibold">Role</span>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="bg-surface-container-low border-0 rounded-lg py-2 px-3 font-body-md text-body-md text-on-surface focus:ring-2 focus:ring-secondary-container cursor-pointer"
          >
            <option value="All">All Roles</option>
            {ROLES.map(r => <option key={r} value={r}>{ROLE_LABELS[r]}</option>)}
          </select>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter">
        {[
          { label: 'Total Users', value: users.length, icon: 'group' },
          { label: 'Active', value: users.filter(u => u.isActive !== false).length, icon: 'check_circle' },
          { label: 'Inactive', value: users.filter(u => u.isActive === false).length, icon: 'block' },
          { label: 'External', value: users.filter(u => u.role === 'external').length, icon: 'business' }
        ].map((s, i) => (
          <div key={i} className="bg-surface-container-lowest p-4 rounded-xl border border-surface-container-highest shadow-sm">
            <div className="flex items-center gap-2 mb-2">
              <span className="material-symbols-outlined text-primary text-sm">{s.icon}</span>
              <span className="font-label-sm-caps text-[10px] text-on-surface-variant uppercase tracking-wider">{s.label}</span>
            </div>
            <p className="font-headline-xl text-headline-xl text-on-background font-bold">{s.value}</p>
          </div>
        ))}
      </div>

      {/* Users Table */}
      <div className="bg-surface-container-lowest rounded-xl border border-surface-container-highest shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-container-low border-b border-surface-container-highest">
                <th className="p-4 font-label-sm-caps text-label-sm-caps text-on-surface-variant font-semibold">User</th>
                <th className="p-4 font-label-sm-caps text-label-sm-caps text-on-surface-variant font-semibold">Role</th>
                <th className="p-4 font-label-sm-caps text-label-sm-caps text-on-surface-variant font-semibold hidden sm:table-cell">Department / Club</th>
                <th className="p-4 font-label-sm-caps text-label-sm-caps text-on-surface-variant font-semibold hidden md:table-cell">Phone</th>
                <th className="p-4 font-label-sm-caps text-label-sm-caps text-on-surface-variant font-semibold">Status</th>
                <th className="p-4 text-right font-label-sm-caps text-label-sm-caps text-on-surface-variant font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container-highest">
              {filtered.map((user) => (
                <tr key={user.userId} className={`hover:bg-surface-container-low/50 transition-colors ${user.isActive === false ? 'opacity-50' : ''}`}>
                  <td className="p-4 flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full overflow-hidden bg-surface-container-high shrink-0 border border-surface-container-highest">
                      <img alt={user.name} src={user.avatar} className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <p className="font-body-md text-sm font-semibold text-on-surface">{user.name}</p>
                      <p className="font-body-md text-xs text-on-surface-variant">{user.email}</p>
                    </div>
                  </td>
                  <td className="p-4">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full font-label-sm-caps text-[10px] border ${roleBadge(user.role)}`}>
                      {ROLE_LABELS[user.role] || user.role}
                    </span>
                  </td>
                  <td className="p-4 font-body-md text-xs text-on-surface-variant hidden sm:table-cell">
                    {user.department || '—'}
                    {user.club && <span className="block text-primary font-semibold">{user.club}</span>}
                  </td>
                  <td className="p-4 font-body-md text-xs text-on-surface-variant hidden md:table-cell">
                    {user.phone || '—'}
                  </td>
                  <td className="p-4">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full font-label-sm-caps text-[10px] border ${user.isActive !== false ? 'bg-primary-container/10 text-primary border-primary-container/20' : 'bg-surface-container-highest text-on-surface-variant border-surface-dim'}`}>
                      {user.isActive !== false ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex gap-2 justify-end">
                      <button
                        onClick={() => openEditModal(user)}
                        className="p-1.5 rounded-lg bg-surface border border-outline hover:bg-surface-container-high text-on-surface transition-colors"
                        title="Edit user"
                      >
                        <span className="material-symbols-outlined text-sm">edit</span>
                      </button>
                      {user.userId !== currentUser.userId && (
                        <button
                          onClick={() => toggleActive(user)}
                          className={`p-1.5 rounded-lg border transition-colors ${user.isActive !== false ? 'bg-surface border-error/30 hover:bg-error-container/10 text-error' : 'bg-surface border-primary/30 hover:bg-primary-container/10 text-primary'}`}
                          title={user.isActive !== false ? 'Deactivate' : 'Reactivate'}
                        >
                          <span className="material-symbols-outlined text-sm">{user.isActive !== false ? 'block' : 'check_circle'}</span>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="p-10 text-center text-on-surface-variant">
              <span className="material-symbols-outlined text-4xl mb-2 text-on-surface-variant/30">person_search</span>
              <p className="font-body-md">No users match your criteria.</p>
            </div>
          )}
        </div>
      </div>

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-on-background/60 z-50 flex items-center justify-center p-margin_mobile">
          <div className="bg-surface-container-lowest rounded-2xl max-w-lg w-full p-6 border border-surface-container-highest shadow-xl flex flex-col max-h-[90vh] overflow-y-auto animate-[fadeIn_0.2s_ease-out]">
            <div className="flex justify-between items-start mb-4">
              <h3 className="font-headline-md text-headline-md text-on-background font-bold">
                {editingUser ? 'Edit User' : 'Add New User'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-on-surface-variant hover:bg-surface-container-high p-1 rounded-full transition-colors">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label className="font-label-sm-caps text-label-sm-caps text-on-surface-variant font-semibold">Full Name *</label>
                  <input
                    type="text" required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Dr. Amali Perera"
                    className="bg-surface-container-low border-0 rounded-lg p-2.5 text-on-surface font-body-md text-body-md focus:ring-2 focus:ring-secondary-container"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-label-sm-caps text-label-sm-caps text-on-surface-variant font-semibold">Email *</label>
                  <input
                    type="email" required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="user@sjp.ac.lk"
                    className="bg-surface-container-low border-0 rounded-lg p-2.5 text-on-surface font-body-md text-body-md focus:ring-2 focus:ring-secondary-container"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label className="font-label-sm-caps text-label-sm-caps text-on-surface-variant font-semibold">Role *</label>
                  <select
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                    className="bg-surface-container-low border-0 rounded-lg p-2.5 text-on-surface font-body-md text-body-md focus:ring-2 focus:ring-secondary-container cursor-pointer"
                  >
                    {ROLES.map(r => <option key={r} value={r}>{ROLE_LABELS[r]}</option>)}
                  </select>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-label-sm-caps text-label-sm-caps text-on-surface-variant font-semibold">Phone</label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="e.g. 0712345678"
                    className="bg-surface-container-low border-0 rounded-lg p-2.5 text-on-surface font-body-md text-body-md focus:ring-2 focus:ring-secondary-container"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label className="font-label-sm-caps text-label-sm-caps text-on-surface-variant font-semibold">Department / Faculty</label>
                <input
                  type="text"
                  value={formData.department}
                  onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                  placeholder="e.g. Faculty of Technology"
                  className="bg-surface-container-low border-0 rounded-lg p-2.5 text-on-surface font-body-md text-body-md focus:ring-2 focus:ring-secondary-container"
                />
              </div>

              {formData.role === 'club_coordinator' && (
                <div className="flex flex-col gap-1">
                  <label className="font-label-sm-caps text-label-sm-caps text-on-surface-variant font-semibold">Club Name</label>
                  <input
                    type="text"
                    value={formData.club}
                    onChange={(e) => setFormData({ ...formData, club: e.target.value })}
                    placeholder="e.g. Robotics Club"
                    className="bg-surface-container-low border-0 rounded-lg p-2.5 text-on-surface font-body-md text-body-md focus:ring-2 focus:ring-secondary-container"
                  />
                </div>
              )}

              {editingUser && (
                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-2 font-body-md text-sm text-on-surface cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={formData.isActive}
                      onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                      className="rounded text-primary focus:ring-primary focus:ring-offset-0 w-4 h-4"
                    />
                    Account Active
                  </label>
                </div>
              )}

              <div className="flex gap-3 justify-end pt-3 border-t border-surface-container-highest mt-2">
                <button type="button" onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 bg-surface border border-outline hover:bg-surface-container-high rounded-lg font-body-md text-on-surface font-semibold transition-colors">
                  Cancel
                </button>
                <button type="submit"
                  className="px-5 py-2.5 bg-primary hover:bg-primary/95 text-on-primary rounded-lg font-body-md font-semibold transition-colors shadow-sm">
                  {editingUser ? 'Save Changes' : 'Create User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Users;
