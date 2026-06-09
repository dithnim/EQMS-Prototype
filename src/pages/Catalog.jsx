import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDatabase } from '../context/DatabaseContext';

const Catalog = () => {
  const { currentUser, equipment, addEquipment, updateEquipment, decommissionItem, markRepaired } = useDatabase();
  const navigate = useNavigate();

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  // Form Field State
  const [formData, setFormData] = useState({
    name: '',
    serialNumber: '',
    category: 'Lab/Scientific',
    ownerType: 'department',
    ownerName: 'Faculty of Technology',
    description: '',
    image: ''
  });

  const categories = ['All', 'Lab/Scientific', 'IT Hardware', 'Audio/Visual', 'Sports/Recreation'];
  const statuses = ['All', 'Available', 'Borrowed', 'Overdue', 'Maintenance', 'Decommissioned'];

  // Handle open modal
  const openAddModal = () => {
    setEditingItem(null);
    setFormData({
      name: '',
      serialNumber: '',
      category: 'Lab/Scientific',
      ownerType: 'department',
      ownerName: currentUser.department || '',
      description: '',
      image: ''
    });
    setIsModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setFormData({
      name: item.name,
      serialNumber: item.serialNumber,
      category: item.category,
      ownerType: item.ownerType,
      ownerName: item.ownerName,
      description: item.description,
      image: item.image
    });
    setIsModalOpen(true);
  };

  // Form validation & submit
  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.serialNumber.trim()) {
      alert('Please fill out the item name and serial number.');
      return;
    }

    // Default image if empty
    const finalImage = formData.image.trim() || 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&q=80&w=400';

    if (editingItem) {
      updateEquipment({
        ...editingItem,
        ...formData,
        image: finalImage
      });
    } else {
      addEquipment({
        ...formData,
        image: finalImage
      });
    }
    setIsModalOpen(false);
  };

  // Filter equipment based on queries
  const filteredEquipment = equipment.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.serialNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          item.ownerName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    const matchesStatus = selectedStatus === 'All' || item.status === selectedStatus;
    return matchesSearch && matchesCategory && matchesStatus;
  });

  // Check if current user is an manager (Admin or Dept Head)
  const isManager = currentUser && ['university_admin', 'dept_head'].includes(currentUser.role);

  return (
    <div className="flex flex-col gap-stack_lg">
      {/* Header and Add Action */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-headline-lg text-headline-lg text-on-background">Equipment Catalog</h2>
          <p className="font-body-md text-body-md text-on-surface-variant mt-1">
            Browse and search for items available for booking in the university inventory.
          </p>
        </div>
        {isManager && (
          <button 
            onClick={openAddModal}
            className="bg-primary hover:bg-primary/95 text-on-primary font-body-md font-semibold px-5 py-2.5 rounded-lg flex items-center gap-2 shadow-sm transition-colors"
          >
            <span className="material-symbols-outlined">add_box</span>
            Add New Item
          </button>
        )}
      </header>

      {/* Filter and Search Bar */}
      <div className="bg-surface-container-lowest p-4 rounded-xl border border-surface-container-highest shadow-[0_2px_4px_rgba(0,0,0,0.02)] flex flex-col md:flex-row gap-4 items-center justify-between">
        {/* Search */}
        <div className="relative w-full md:w-80">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-md select-none">search</span>
          <input 
            type="text" 
            placeholder="Search catalog by name, code..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-surface-container-low border-0 rounded-lg py-2.5 pl-10 pr-4 font-body-md text-body-md text-on-surface placeholder:text-on-surface-variant focus:ring-2 focus:ring-secondary-container"
          />
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-3 w-full md:w-auto">
          {/* Category Dropdown */}
          <div className="flex flex-col w-full sm:w-auto">
            <span className="font-label-sm-caps text-[9px] text-on-surface-variant uppercase tracking-wider mb-1 font-semibold">Category</span>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="bg-surface-container-low border-0 rounded-lg py-2 px-3 font-body-md text-body-md text-on-surface focus:ring-2 focus:ring-secondary-container cursor-pointer"
            >
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          {/* Status Dropdown */}
          <div className="flex flex-col w-full sm:w-auto">
            <span className="font-label-sm-caps text-[9px] text-on-surface-variant uppercase tracking-wider mb-1 font-semibold">Status</span>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="bg-surface-container-low border-0 rounded-lg py-2 px-3 font-body-md text-body-md text-on-surface focus:ring-2 focus:ring-secondary-container cursor-pointer"
            >
              {statuses.map(st => (
                <option key={st} value={st}>{st}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Grid of Equipment Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter">
        {filteredEquipment.map((item) => {
          let badgeColor = '';
          if (item.status === 'Available') {
            badgeColor = 'bg-primary-container/15 text-primary border-primary-container/30';
          } else if (item.status === 'Borrowed') {
            badgeColor = 'bg-secondary-container/15 text-on-secondary-container border-secondary-container/30';
          } else if (item.status === 'Overdue') {
            badgeColor = 'bg-error-container/20 text-error border-error/20 font-bold';
          } else if (item.status === 'Maintenance') {
            badgeColor = 'bg-tertiary-container/20 text-on-tertiary-container border-tertiary-container/30 font-bold';
          } else if (item.status === 'Decommissioned') {
            badgeColor = 'bg-surface-container-highest text-on-surface-variant border-surface-dim';
          }

          return (
            <div 
              key={item.itemId} 
              className="bg-surface-container-lowest rounded-xl border border-surface-container-highest shadow-[0_4px_6px_-1px_rgba(0,0,0,0.04)] overflow-hidden flex flex-col hover:shadow-md transition-shadow duration-200"
            >
              {/* Product Thumbnail */}
              <div className="h-48 bg-surface-container-high relative overflow-hidden select-none">
                <img 
                  alt={item.name} 
                  src={item.image} 
                  className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                />
                <span className={`absolute top-3 right-3 inline-flex items-center px-2.5 py-0.5 rounded-full font-label-sm-caps text-label-sm-caps border shadow-sm ${badgeColor}`}>
                  {item.status}
                </span>
              </div>

              {/* Product Details */}
              <div className="p-5 flex-grow flex flex-col gap-3">
                <div>
                  <div className="flex items-center gap-1.5 text-xs text-on-surface-variant font-semibold">
                    <span className="material-symbols-outlined text-sm">label</span>
                    <span>{item.category}</span>
                  </div>
                  <h3 className="font-headline-md text-headline-md text-on-background font-semibold mt-1 line-clamp-1">{item.name}</h3>
                  <p className="font-body-md text-body-md text-on-surface-variant text-sm mt-0.5">SN: {item.serialNumber}</p>
                </div>

                <p className="font-body-md text-body-md text-on-surface-variant text-sm line-clamp-2 leading-relaxed flex-grow">
                  {item.description || 'No description provided.'}
                </p>

                {/* Owner Tag */}
                <div className="flex items-center gap-2 bg-surface-container-low px-3 py-2 rounded-lg text-sm text-on-surface-variant">
                  <span className="material-symbols-outlined text-sm">home_work</span>
                  <span className="font-body-md text-xs font-semibold truncate">Owner: {item.ownerName}</span>
                </div>

                {/* Actions */}
                <div className="flex gap-2 pt-2 border-t border-surface-container-highest mt-auto">
                  {/* View Details always visible */}
                  <Link
                    to={`/catalog/item/${item.itemId}`}
                    className="flex-none bg-surface border border-outline hover:bg-surface-container-high text-on-surface font-body-md text-sm font-semibold py-2 px-3 rounded-lg transition-colors flex items-center justify-center gap-1"
                    title="View Details"
                  >
                    <span className="material-symbols-outlined text-sm">open_in_new</span>
                  </Link>

                  {isManager ? (
                    <>
                      {item.status !== 'Decommissioned' && (
                        <button
                          onClick={() => openEditModal(item)}
                          className="flex-1 bg-surface border border-outline hover:bg-surface-container-high text-on-surface font-body-md text-sm font-semibold py-2 rounded-lg transition-colors flex items-center justify-center gap-1.5"
                        >
                          <span className="material-symbols-outlined text-sm">edit</span>
                          Edit
                        </button>
                      )}
                      {item.status === 'Maintenance' && currentUser.role === 'university_admin' && (
                        <button
                          onClick={() => { if (window.confirm('Mark as repaired and restore to Available?')) markRepaired(item.itemId); }}
                          className="flex-1 bg-primary hover:bg-primary/95 text-on-primary font-body-md text-sm font-semibold py-2 rounded-lg transition-colors flex items-center justify-center gap-1.5 shadow-sm"
                        >
                          <span className="material-symbols-outlined text-sm">build_circle</span>
                          Repaired
                        </button>
                      )}
                      {item.status === 'Available' && (
                        <button
                          onClick={() => navigate(`/submit-request/${item.itemId}`)}
                          className="flex-1 bg-primary hover:bg-primary/95 text-on-primary font-body-md text-sm font-semibold py-2 rounded-lg transition-colors flex items-center justify-center gap-1.5"
                        >
                          <span className="material-symbols-outlined text-sm">send</span>
                          Borrow
                        </button>
                      )}
                    </>
                  ) : (
                    <button
                      disabled={item.status !== 'Available'}
                      onClick={() => navigate(`/submit-request/${item.itemId}`)}
                      className="flex-1 bg-primary hover:bg-primary/95 text-on-primary disabled:bg-surface-variant disabled:text-on-surface-variant/40 font-body-md font-semibold py-2.5 rounded-lg transition-colors flex items-center justify-center gap-2"
                    >
                      <span className="material-symbols-outlined text-md">send</span>
                      Submit Borrow Request
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filteredEquipment.length === 0 && (
        <div className="bg-surface-container-lowest p-12 rounded-xl border border-surface-container-highest text-center text-on-surface-variant">
          <span className="material-symbols-outlined text-5xl mb-3 text-on-surface-variant/30">search_off</span>
          <h4 className="font-headline-md text-headline-md font-semibold text-on-surface mb-1">No matches found</h4>
          <p className="font-body-md">Try modifying your search queries or resetting your status filters.</p>
        </div>
      )}

      {/* Add / Edit Item Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-on-background/60 z-50 flex items-center justify-center p-margin_mobile">
          <div className="bg-surface-container-lowest rounded-2xl max-w-lg w-full p-6 border border-surface-container-highest shadow-xl flex flex-col max-h-[90vh] overflow-y-auto animate-[fadeIn_0.2s_ease-out]">
            <div className="flex justify-between items-start mb-4">
              <h3 className="font-headline-md text-headline-md text-on-background font-bold">
                {editingItem ? 'Edit Equipment Details' : 'Add New Equipment'}
              </h3>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-on-surface-variant hover:bg-surface-container-high p-1 rounded-full flex items-center justify-center transition-colors"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="flex flex-col gap-4">
              {/* Item Name */}
              <div className="flex flex-col gap-1">
                <label className="font-label-sm-caps text-label-sm-caps text-on-surface-variant font-semibold">Equipment Name</label>
                <input 
                  type="text" 
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Sony Alpha A7III Camera"
                  className="bg-surface-container-low border-0 rounded-lg p-2.5 text-on-surface font-body-md text-body-md focus:ring-2 focus:ring-secondary-container"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Serial Number */}
                <div className="flex flex-col gap-1">
                  <label className="font-label-sm-caps text-label-sm-caps text-on-surface-variant font-semibold">Serial / Asset Number</label>
                  <input 
                    type="text" 
                    value={formData.serialNumber}
                    onChange={(e) => setFormData({ ...formData, serialNumber: e.target.value })}
                    placeholder="e.g. IT-LPT-042"
                    className="bg-surface-container-low border-0 rounded-lg p-2.5 text-on-surface font-body-md text-body-md focus:ring-2 focus:ring-secondary-container"
                    required
                  />
                </div>

                {/* Category */}
                <div className="flex flex-col gap-1">
                  <label className="font-label-sm-caps text-label-sm-caps text-on-surface-variant font-semibold">Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="bg-surface-container-low border-0 rounded-lg p-2.5 text-on-surface font-body-md text-body-md focus:ring-2 focus:ring-secondary-container cursor-pointer"
                  >
                    {categories.filter(c => c !== 'All').map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Owner Type */}
                <div className="flex flex-col gap-1">
                  <label className="font-label-sm-caps text-label-sm-caps text-on-surface-variant font-semibold">Owner Type</label>
                  <select
                    value={formData.ownerType}
                    onChange={(e) => setFormData({ ...formData, ownerType: e.target.value })}
                    className="bg-surface-container-low border-0 rounded-lg p-2.5 text-on-surface font-body-md text-body-md focus:ring-2 focus:ring-secondary-container cursor-pointer"
                  >
                    <option value="department">Department / Faculty</option>
                    <option value="club">Student Club</option>
                  </select>
                </div>

                {/* Owner Name */}
                <div className="flex flex-col gap-1">
                  <label className="font-label-sm-caps text-label-sm-caps text-on-surface-variant font-semibold">Owner Entity Name</label>
                  <input 
                    type="text" 
                    value={formData.ownerName}
                    onChange={(e) => setFormData({ ...formData, ownerName: e.target.value })}
                    placeholder="e.g. Faculty of Technology"
                    className="bg-surface-container-low border-0 rounded-lg p-2.5 text-on-surface font-body-md text-body-md focus:ring-2 focus:ring-secondary-container"
                    required
                  />
                </div>
              </div>

              {/* Image URL */}
              <div className="flex flex-col gap-1">
                <label className="font-label-sm-caps text-label-sm-caps text-on-surface-variant font-semibold">Image URL (Optional)</label>
                <input 
                  type="text" 
                  value={formData.image}
                  onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                  placeholder="https://images.unsplash.com/photo-..."
                  className="bg-surface-container-low border-0 rounded-lg p-2.5 text-on-surface font-body-md text-body-md focus:ring-2 focus:ring-secondary-container"
                />
              </div>

              {/* Description */}
              <div className="flex flex-col gap-1">
                <label className="font-label-sm-caps text-label-sm-caps text-on-surface-variant font-semibold">Description</label>
                <textarea 
                  rows="3"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Provide technical specs, accessory listings, or usage constraints..."
                  className="bg-surface-container-low border-0 rounded-lg p-2.5 text-on-surface font-body-md text-body-md focus:ring-2 focus:ring-secondary-container resize-none"
                />
              </div>

              {/* Footer Actions */}
              <div className="flex gap-3 justify-end pt-3 border-t border-surface-container-highest mt-2">
                <button 
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 bg-surface border border-outline hover:bg-surface-container-high rounded-lg font-body-md text-on-surface font-semibold transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-5 py-2.5 bg-primary hover:bg-primary/95 text-on-primary rounded-lg font-body-md font-semibold transition-colors shadow-sm"
                >
                  {editingItem ? 'Save Changes' : 'Register Equipment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Catalog;
