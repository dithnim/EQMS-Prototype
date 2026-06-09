// EquipTrack - Shared localStorage Database Utility (ES Module)

const DB_KEYS = {
  USERS: 'eqms_users',
  EQUIPMENT: 'eqms_equipment',
  REQUESTS: 'eqms_requests',
  RECORDS: 'eqms_records',
  NOTIFICATIONS: 'eqms_notifications',
  CURRENT_USER: 'eqms_current_user',
  SYSTEM_TIME_OFFSET: 'eqms_system_time_offset',
  EXTENSION_REQUESTS: 'eqms_extension_requests'
};

const INITIAL_USERS = [
  {
    userId: 'u-1',
    name: 'Dr. Perera',
    email: 'admin@sjp.ac.lk',
    role: 'university_admin',
    department: 'Administration',
    phone: '0112903000',
    isActive: true,
    avatar: 'https://lh3.googleusercontent.com/aida/AP1WRLsgAykbPgj4j_fqsr0TQWDMWZilb5iPy3IVhQmvp55pkgm1SjaEzg6W9c7YvaBfA0hPHSQxZnd9r2K4oyAaSaPOLGnCXGLUx8ogssMayJvt9juP1fdYqxM0bZxm4EgZ4reOTd0JSUpvl3ltFCyuEiN-wfhb0KGHyK7suZHILBqUex1sQ5h-aO_1xPBAFqZiotBokLKPABLAsIbCYdwgRnCk5NpX8xEINfeRRlGsU7FBKPkglT0uVyFjDNQ6'
  },
  {
    userId: 'u-2',
    name: 'Chamath Perera',
    email: 'depthead@sjp.ac.lk',
    role: 'dept_head',
    department: 'Faculty of Technology',
    phone: '0112903100',
    isActive: true,
    avatar: 'https://lh3.googleusercontent.com/aida/AP1WRL-2Oh2hHgeAF8PnsavxW3twkR1xdjAlEHZKDix2tz5ekKrY-b1b5Xt2SED1tAWC3t26gmTpwxgfdYwONEWUYLp3JqhYaQPtj6kSNqN2W8W7gxYfDui6Gp_hiw51FFBzOPm3kLwOgPm9hkZ07FJuUL9-APxbC00UcPlmXdwZZop6AoAkBa-u-t6HBmUeFvrEoozuUvwtNrI8kskF4S7rhTg976EiWgpT8KoPVLOj7jvLV-3RbGfItoYKTYK'
  },
  {
    userId: 'u-3',
    name: 'Kasun Rathnayake',
    email: 'coordinator@sjp.ac.lk',
    role: 'club_coordinator',
    department: 'Dept. of Bioscience',
    club: 'Robotics Club',
    phone: '0712345678',
    isActive: true,
    avatar: 'https://lh3.googleusercontent.com/aida/AP1WRLs10A8g8TiXiWCwhjd_a78RIEQCpeFueP2dShS546M59wXm_WOJ74DyiTv-vlCq47w3eiyLTQBQ4ICNBMiwrhkXq0E829MfNtDXxUagNiW6KZ1UbsN6IRDo0x1ND79K2oTGDllkETt07AJQADdY6gwvVftnnHMs8twbAUKFOTiidprdwQEu6XEF-x6VmVr8sov0YNAXaBB3I87eldrSTlyhk_eEt17rfZP5lOsj1xVYWBySsBeiciTKReqv'
  },
  {
    userId: 'u-4',
    name: 'Amali De Silva',
    email: 'student@sjp.ac.lk',
    role: 'student',
    department: 'Dept. of Computer Science',
    phone: '0789966887',
    isActive: true,
    avatar: 'https://lh3.googleusercontent.com/aida/AP1WRLuyIoYfxyRK2ukqMI-5l42QQKhWgMZIJIjjbwzeWjD1bseJdSz7TlWWuUNGyABQzDOsk1qTR9k-IB4ezIqqG3nQ32llTIFMP7L2Ly1OS_y6r7ROJwvYb-e8aewTOz0t8gVu1NyEaSWt245uGL2ruh1Osqod3Tb_Q2MmfDXmcBMipoJTiEp7fhLeAsXbDZdZeIkMIJw904Y7d6z2DsjG1_iuaAZC5t4rvuL2Cb0wowSgZsKSj2pZad4zSv81'
  },
  {
    userId: 'u-5',
    name: 'Global Tech Institute',
    email: 'external@gmail.com',
    role: 'external',
    department: 'External Partner',
    phone: '0117788990',
    isActive: true,
    avatar: 'https://lh3.googleusercontent.com/aida/AP1WRLtV__A8Ss-2__vMN016ynrPpnUYN2EhyKoMjL4GBn6dGJWtd5c_2bdm-Kejmhfd-2SVTiqqu37-K-RV7UWp4fsiYnIbTSidoC8RiHi8W8e2sbD5DAM7Oi3pFXlz413fxuLa-qw29UtYTm-i5kswvKen3J49LbluS4i5rb5bARkftVedtz4paHXOQbv-mPjS75uLitL8IYC3F3gNCL8CRbsn8idjgmLsa7z9-3Hx6CHqum'
  }
];

const INITIAL_EQUIPMENT = [
  {
    itemId: 'item-1',
    name: 'Leica DM1000 Microscope',
    serialNumber: 'MIC-004',
    category: 'Lab/Scientific',
    ownerType: 'department',
    ownerName: 'Dept. of Bioscience',
    status: 'Available',
    maintenanceNote: '',
    description: 'A high-quality close-up of a modern laboratory microscope sitting on a clean, white desk under bright, clinical lighting. The metallic components gleam subtly, suggesting precision and scientific rigor.',
    image: 'https://lh3.googleusercontent.com/aida/AP1WRLtgvAsaI6yds68Zgegd9V3i3lj4W7mdUNOS9zlVL96bBlmEHbmYYzuGviQqVtcW8Y6n3CkCs3coHWyD2B_xg2HZXpU9ml4dBXSqdpC3thAMZOqZPohqZ9xdeef5v0OLHgDzz7y5h0z6A6kBhrRjodfU2670oYnRF3tQxRCUGHh0x4zf6lRNzcUMU696e5svPC6oMRgRr7fP4Mg9O9qSMcSi4eUzsQYHwVjOzobYgyJ7WthVieG3O7vyjbJU'
  },
  {
    itemId: 'item-2',
    name: 'MacBook Pro M2',
    serialNumber: 'IT-LPT-042',
    category: 'IT Hardware',
    ownerType: 'department',
    ownerName: 'Faculty of Technology',
    status: 'Available',
    maintenanceNote: '',
    description: 'Sleek dark space gray metal finish. Equipped with Apple M2 chip, 16GB unified memory, and 512GB SSD. Perfect for software engineering and mobile development workloads.',
    image: 'https://lh3.googleusercontent.com/aida/AP1WRLuUvhBDAoZBYtjda_LRM3erS6ufTk87MT_hC8QQEMF-784uXQiF3nU2Y3_N6xPnYO_sFDnGpvjjGZh4VuTq_FUeqjxEV-icu0VjTvSX4aVPpahqNwEzuezQDMJvZnmh1xMSuSpmRD2ofCneUE4VA4WBtldaA6sQ-JqzFlswcxq2FHYCy5Ok1NNLeLMY-GvtFllMmc-rJ4WVUUBNr9T5eDRufXmrFolMOlckkINTHjhzBXKF2paGCBPTJdY'
  },
  {
    itemId: 'item-3',
    name: 'Sony Alpha A7III Camera',
    serialNumber: 'MED-CAM-02',
    category: 'Audio/Visual',
    ownerType: 'club',
    ownerName: 'Media Club',
    status: 'Borrowed',
    maintenanceNote: '',
    description: 'Mirrorless full-frame camera with 24.2 MP sensor, 4K HDR video capabilities, and high-speed autofocus. Includes FE 28-70mm lens kit.',
    image: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&q=80&w=400'
  },
  {
    itemId: 'item-4',
    name: 'Cisco Switch 24P',
    serialNumber: 'IT-NET-11',
    category: 'IT Hardware',
    ownerType: 'department',
    ownerName: 'Faculty of Technology',
    status: 'Borrowed',
    maintenanceNote: '',
    description: 'Cisco Catalyst 24-Port Gigabit Ethernet managed switch. Essential networking gear for laboratory setups and local network routing demonstrations.',
    image: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&q=80&w=400'
  },
  {
    itemId: 'item-5',
    name: 'Dell XPS 15 Laptop',
    serialNumber: 'LAP-012',
    category: 'IT Hardware',
    ownerType: 'department',
    ownerName: 'Faculty of Technology',
    status: 'Available',
    maintenanceNote: '',
    description: 'Sleek silver laptop with infinity-edge display, 16GB RAM, Intel Core i7 processor, and NVIDIA GeForce graphics card.',
    image: 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&q=80&w=400'
  },
  {
    itemId: 'item-6',
    name: 'Spalding Basketball Set',
    serialNumber: 'SPO-BB-09',
    category: 'Sports/Recreation',
    ownerType: 'club',
    ownerName: 'Sports Club',
    status: 'Available',
    maintenanceNote: '',
    description: 'Set of 3 premium leather indoor/outdoor basketballs along with a heavy-duty carrying bag and inflating pump.',
    image: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&q=80&w=400'
  }
];

const INITIAL_REQUESTS = [
  {
    requestId: 'req-1',
    itemId: 'item-2',
    itemName: 'MacBook Pro M2',
    serialNumber: 'IT-LPT-042',
    requesterId: 'u-4',
    requesterName: 'Amali De Silva',
    requesterRole: 'student',
    requesterDetails: 'Dept. of Computer Science • Post-grad',
    borrowerPhone: '0789966887',
    startDate: '2026-06-12',
    duration: '2 Weeks',
    purpose: 'Required for compiling heavy machine learning models for the final year thesis project. Current lab machines are fully booked.',
    mouUrl: '',
    status: 'Pending Dept. Head',
    priority: 'High Priority',
    steps: {
      requester: true,
      deptHead: null,
      admin: null
    },
    dateSubmitted: '2026-06-09T10:00:00Z'
  },
  {
    requestId: 'req-2',
    itemId: 'item-1',
    itemName: 'Leica DM1000 Microscope',
    serialNumber: 'MIC-004',
    requesterId: 'u-3',
    requesterName: 'Kasun Rathnayake',
    requesterRole: 'club_coordinator',
    requesterDetails: 'Dept. of Bioscience • Research Asst.',
    borrowerPhone: '0712345678',
    startDate: '2026-06-15',
    duration: '3 Days',
    purpose: 'Off-site field sample analysis at the central province ecological reserve. Approved by supervising lecturer.',
    mouUrl: '',
    status: 'Approved by Dept. Head',
    priority: 'Standard',
    steps: {
      requester: true,
      deptHead: true,
      admin: null
    },
    dateSubmitted: '2026-06-08T09:00:00Z'
  }
];

const INITIAL_RECORDS = [
  {
    recordId: 'rec-1',
    requestId: 'req-prev-1',
    itemId: 'item-3',
    itemName: 'Sony Alpha A7III Camera',
    serialNumber: 'MED-CAM-02',
    borrowerId: 'u-3',
    borrowerName: 'Kasun Rathnayake',
    borrowerPhone: '0712345678',
    borrowDate: '2026-06-01T08:00:00Z',
    returnDeadline: '2026-06-05T08:00:00Z',
    actualReturnDate: null,
    isOverdue: true,
    conditionOnReturn: ''
  },
  {
    recordId: 'rec-2',
    requestId: 'req-prev-2',
    itemId: 'item-4',
    itemName: 'Cisco Switch 24P',
    serialNumber: 'IT-NET-11',
    borrowerId: 'u-4',
    borrowerName: 'Amali De Silva',
    borrowerPhone: '0789966887',
    borrowDate: '2026-06-03T10:00:00Z',
    returnDeadline: '2026-06-08T10:00:00Z',
    actualReturnDate: null,
    isOverdue: true,
    conditionOnReturn: ''
  }
];

const INITIAL_NOTIFICATIONS = [
  {
    notifId: 'notif-1',
    userId: 'u-1',
    type: 'request',
    message: 'New request for Dell XPS 15 submitted by Kasun Rathnayake',
    referenceId: 'req-2',
    isRead: false,
    sentAt: '2026-06-08T09:05:00Z'
  },
  {
    notifId: 'notif-2',
    userId: 'u-4',
    type: 'overdue',
    message: 'Your loan for Cisco Switch 24P is overdue by 1 day!',
    referenceId: 'rec-2',
    isRead: false,
    sentAt: '2026-06-08T10:00:00Z'
  }
];

const db = {
  init() {
    if (!localStorage.getItem(DB_KEYS.USERS)) {
      localStorage.setItem(DB_KEYS.USERS, JSON.stringify(INITIAL_USERS));
    }
    if (!localStorage.getItem(DB_KEYS.EQUIPMENT)) {
      localStorage.setItem(DB_KEYS.EQUIPMENT, JSON.stringify(INITIAL_EQUIPMENT));
    }
    if (!localStorage.getItem(DB_KEYS.REQUESTS)) {
      localStorage.setItem(DB_KEYS.REQUESTS, JSON.stringify(INITIAL_REQUESTS));
    }
    if (!localStorage.getItem(DB_KEYS.RECORDS)) {
      localStorage.setItem(DB_KEYS.RECORDS, JSON.stringify(INITIAL_RECORDS));
    }
    if (!localStorage.getItem(DB_KEYS.NOTIFICATIONS)) {
      localStorage.setItem(DB_KEYS.NOTIFICATIONS, JSON.stringify(INITIAL_NOTIFICATIONS));
    }
    if (!localStorage.getItem(DB_KEYS.CURRENT_USER)) {
      localStorage.setItem(DB_KEYS.CURRENT_USER, JSON.stringify(INITIAL_USERS[0]));
    }
    if (!localStorage.getItem(DB_KEYS.SYSTEM_TIME_OFFSET)) {
      localStorage.setItem(DB_KEYS.SYSTEM_TIME_OFFSET, '0');
    }
    if (!localStorage.getItem(DB_KEYS.EXTENSION_REQUESTS)) {
      localStorage.setItem(DB_KEYS.EXTENSION_REQUESTS, JSON.stringify([]));
    }
    // Migrate existing equipment to have maintenanceNote field
    const equipment = JSON.parse(localStorage.getItem(DB_KEYS.EQUIPMENT) || '[]');
    let migrated = false;
    equipment.forEach(item => {
      if (item.maintenanceNote === undefined) {
        item.maintenanceNote = '';
        migrated = true;
      }
    });
    if (migrated) localStorage.setItem(DB_KEYS.EQUIPMENT, JSON.stringify(equipment));

    // Migrate existing users to have isActive + phone field
    const users = JSON.parse(localStorage.getItem(DB_KEYS.USERS) || '[]');
    let usersMigrated = false;
    users.forEach(u => {
      if (u.isActive === undefined) { u.isActive = true; usersMigrated = true; }
      if (u.phone === undefined) { u.phone = ''; usersMigrated = true; }
    });
    if (usersMigrated) localStorage.setItem(DB_KEYS.USERS, JSON.stringify(users));

    // Migrate existing requests to have borrowerPhone field
    const requests = JSON.parse(localStorage.getItem(DB_KEYS.REQUESTS) || '[]');
    let reqMigrated = false;
    requests.forEach(r => {
      if (r.borrowerPhone === undefined) { r.borrowerPhone = ''; reqMigrated = true; }
    });
    if (reqMigrated) localStorage.setItem(DB_KEYS.REQUESTS, JSON.stringify(requests));
  },

  getData(key) {
    this.init();
    return JSON.parse(localStorage.getItem(key));
  },

  setData(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  },

  getSystemTime() {
    const offset = parseInt(localStorage.getItem(DB_KEYS.SYSTEM_TIME_OFFSET) || '0');
    return new Date(Date.now() + offset);
  },

  advanceSystemTime(hours) {
    const currentOffset = parseInt(localStorage.getItem(DB_KEYS.SYSTEM_TIME_OFFSET) || '0');
    const additionalOffset = hours * 60 * 60 * 1000;
    localStorage.setItem(DB_KEYS.SYSTEM_TIME_OFFSET, (currentOffset + additionalOffset).toString());
    this.runOverdueDetection();
  },

  resetSystemTime() {
    localStorage.setItem(DB_KEYS.SYSTEM_TIME_OFFSET, '0');
    const records = this.getData(DB_KEYS.RECORDS);
    const now = new Date();
    let changed = false;
    records.forEach(r => {
      if (r.actualReturnDate === null) {
        const deadline = new Date(r.returnDeadline);
        const shouldBeOverdue = deadline < now;
        if (r.isOverdue !== shouldBeOverdue) {
          r.isOverdue = shouldBeOverdue;
          changed = true;
          const equipment = this.getData(DB_KEYS.EQUIPMENT);
          const item = equipment.find(eq => eq.itemId === r.itemId);
          if (item) {
            item.status = shouldBeOverdue ? 'Overdue' : 'Borrowed';
            this.setData(DB_KEYS.EQUIPMENT, equipment);
          }
        }
      }
    });
    if (changed) {
      this.setData(DB_KEYS.RECORDS, records);
    }
  },

  getCurrentUser() {
    return this.getData(DB_KEYS.CURRENT_USER);
  },

  setCurrentUserByRole(role) {
    const users = this.getData(DB_KEYS.USERS);
    const user = users.find(u => u.role === role);
    if (user) {
      this.setData(DB_KEYS.CURRENT_USER, user);
      return user;
    }
    return null;
  },

  // ─── Equipment ────────────────────────────────────────────────

  getEquipment() {
    return this.getData(DB_KEYS.EQUIPMENT);
  },

  addEquipmentItem(item) {
    const equipment = this.getEquipment();
    item.itemId = 'item-' + Date.now();
    item.status = 'Available';
    item.maintenanceNote = '';
    equipment.push(item);
    this.setData(DB_KEYS.EQUIPMENT, equipment);
    return item;
  },

  updateEquipmentItem(updatedItem) {
    const equipment = this.getEquipment();
    const index = equipment.findIndex(eq => eq.itemId === updatedItem.itemId);
    if (index !== -1) {
      equipment[index] = { ...equipment[index], ...updatedItem };
      this.setData(DB_KEYS.EQUIPMENT, equipment);
      return true;
    }
    return false;
  },

  decommissionItem(itemId) {
    const equipment = this.getEquipment();
    const item = equipment.find(eq => eq.itemId === itemId);
    if (!item) return false;
    if (!['Available', 'Maintenance'].includes(item.status)) return false;
    item.status = 'Decommissioned';
    this.setData(DB_KEYS.EQUIPMENT, equipment);
    this.addNotification('u-1', 'status', `Equipment item "${item.name}" (${item.serialNumber}) has been decommissioned and removed from circulation.`, itemId);
    return true;
  },

  markRepaired(itemId) {
    const equipment = this.getEquipment();
    const item = equipment.find(eq => eq.itemId === itemId);
    if (!item || item.status !== 'Maintenance') return false;
    item.status = 'Available';
    item.maintenanceNote = '';
    this.setData(DB_KEYS.EQUIPMENT, equipment);
    return true;
  },

  // ─── Requests ────────────────────────────────────────────────

  getRequests() {
    return this.getData(DB_KEYS.REQUESTS);
  },

  submitBorrowRequest(requestData) {
    const requests = this.getRequests();
    const equipment = this.getEquipment();
    const item = equipment.find(eq => eq.itemId === requestData.itemId);

    if (!item || item.status !== 'Available') {
      return { success: false, message: 'Equipment is not available' };
    }

    const currentUser = this.getCurrentUser();
    const isExternal = currentUser.role === 'external';

    const newRequest = {
      requestId: 'req-' + Date.now(),
      itemId: item.itemId,
      itemName: item.name,
      serialNumber: item.serialNumber,
      requesterId: currentUser.userId,
      requesterName: currentUser.name,
      requesterRole: currentUser.role,
      requesterDetails: isExternal ? 'External Partner' : `${currentUser.department || 'Dept'} • ${currentUser.role === 'student' ? 'Student' : 'Coordinator'}`,
      borrowerPhone: requestData.borrowerPhone || currentUser.phone || '',
      startDate: requestData.startDate,
      duration: requestData.duration,
      purpose: requestData.purpose,
      mouUrl: requestData.mouUrl || (isExternal ? 'https://example.com/mock-mou.pdf' : ''),
      status: isExternal ? 'Approved by Dept. Head' : 'Pending Dept. Head',
      priority: requestData.priority || 'Standard',
      steps: {
        requester: true,
        deptHead: isExternal ? true : null,
        admin: null
      },
      dateSubmitted: this.getSystemTime().toISOString()
    };

    requests.push(newRequest);
    this.setData(DB_KEYS.REQUESTS, requests);

    if (isExternal) {
      this.addNotification('u-1', 'request', `External request from ${currentUser.name} for ${item.name} requires clearance.`, newRequest.requestId);
    } else {
      this.addNotification('u-2', 'request', `New request for ${item.name} submitted by ${currentUser.name}`, newRequest.requestId);
    }

    return { success: true, request: newRequest };
  },

  cancelRequest(requestId) {
    const requests = this.getRequests();
    const reqIndex = requests.findIndex(r => r.requestId === requestId);
    if (reqIndex === -1) return false;

    const request = requests[reqIndex];
    const cancellableStatuses = ['Pending Dept. Head', 'Approved by Dept. Head'];
    if (!cancellableStatuses.includes(request.status)) return false;

    request.status = 'Cancelled';
    this.setData(DB_KEYS.REQUESTS, requests);

    this.addNotification('u-2', 'status', `Borrow request for ${request.itemName} by ${request.requesterName} was cancelled.`, requestId);
    this.addNotification('u-1', 'status', `Borrow request for ${request.itemName} by ${request.requesterName} was cancelled.`, requestId);
    return true;
  },

  approveRequest(requestId) {
    const requests = this.getRequests();
    const reqIndex = requests.findIndex(r => r.requestId === requestId);
    if (reqIndex === -1) return false;

    const request = requests[reqIndex];
    const currentUser = this.getCurrentUser();

    if (currentUser.role === 'dept_head' && request.status === 'Pending Dept. Head') {
      request.status = 'Approved by Dept. Head';
      request.steps.deptHead = true;
      this.addNotification('u-1', 'request', `${request.requesterName}'s request for ${request.itemName} approved by Dept Head, needs admin clearance`, request.requestId);
      this.addNotification(request.requesterId, 'status', `Your request for ${request.itemName} has been approved by the Department Head. Pending final Admin clearance.`, request.requestId);
    } else if (currentUser.role === 'university_admin') {
      request.status = 'Approved (Checked Out)';
      request.steps.deptHead = true;
      request.steps.admin = true;

      const equipment = this.getEquipment();
      const item = equipment.find(eq => eq.itemId === request.itemId);
      if (item) {
        item.status = 'Borrowed';
        this.updateEquipmentItem(item);
      }

      const records = this.getData(DB_KEYS.RECORDS);
      const now = this.getSystemTime();
      const durationDays = this._parseDurationDays(request.duration);
      const returnDeadline = new Date(now.getTime() + durationDays * 24 * 60 * 60 * 1000);

      const newRecord = {
        recordId: 'rec-' + Date.now(),
        requestId: request.requestId,
        itemId: request.itemId,
        itemName: request.itemName,
        serialNumber: request.serialNumber,
        borrowerId: request.requesterId,
        borrowerName: request.requesterName,
        borrowerPhone: request.borrowerPhone || '',
        borrowDate: now.toISOString(),
        returnDeadline: returnDeadline.toISOString(),
        actualReturnDate: null,
        isOverdue: false,
        conditionOnReturn: ''
      };
      records.push(newRecord);
      this.setData(DB_KEYS.RECORDS, records);

      this.addNotification(request.requesterId, 'status', `Your request for ${request.itemName} is fully approved. Please collect the item. Return deadline: ${returnDeadline.toLocaleDateString()}`, request.requestId);
    }

    this.setData(DB_KEYS.REQUESTS, requests);
    return true;
  },

  rejectRequest(requestId, remarks = '') {
    const requests = this.getRequests();
    const reqIndex = requests.findIndex(r => r.requestId === requestId);
    if (reqIndex === -1) return false;

    const request = requests[reqIndex];
    const currentUser = this.getCurrentUser();

    request.status = 'Rejected';
    if (currentUser.role === 'dept_head') {
      request.steps.deptHead = false;
    } else if (currentUser.role === 'university_admin') {
      request.steps.admin = false;
    }

    this.setData(DB_KEYS.REQUESTS, requests);
    this.addNotification(request.requesterId, 'status', `Your request for ${request.itemName} was rejected. Remarks: ${remarks || 'No remarks provided.'}`, request.requestId);
    return true;
  },

  _parseDurationDays(duration) {
    if (!duration) return 1;
    if (duration.includes('3 Day')) return 3;
    if (duration.includes('1 Week') || (duration.includes('week') && !duration.includes('2'))) return 7;
    if (duration.includes('2 Week')) return 14;
    if (duration.includes('1 Month')) return 30;
    return 1;
  },

  // ─── Records ────────────────────────────────────────────────

  getRecords() {
    return this.getData(DB_KEYS.RECORDS);
  },

  registerReturn(recordId, checklist = {}) {
    const records = this.getRecords();
    const recordIndex = records.findIndex(r => r.recordId === recordId);
    if (recordIndex === -1) return false;

    const record = records[recordIndex];
    const now = this.getSystemTime();
    const condition = checklist.condition || 'Good';

    record.actualReturnDate = now.toISOString();
    record.isOverdue = false;
    record.conditionOnReturn = condition;

    this.setData(DB_KEYS.RECORDS, records);

    const needsMaintenance = ['Needs Repair', 'Damaged / Accessories Missing'].includes(condition);

    const equipment = this.getEquipment();
    const item = equipment.find(eq => eq.itemId === record.itemId);
    if (item) {
      if (needsMaintenance) {
        item.status = 'Maintenance';
        item.maintenanceNote = `Returned as "${condition}" on ${now.toLocaleDateString()} by ${record.borrowerName}.`;
      } else {
        item.status = 'Available';
        item.maintenanceNote = '';
      }
      this.updateEquipmentItem(item);
    }

    const requests = this.getRequests();
    const req = requests.find(r => r.requestId === record.requestId);
    if (req) {
      req.status = 'Returned';
      this.setData(DB_KEYS.REQUESTS, requests);
    }

    this.addNotification(record.borrowerId, 'status', `Your return of ${record.itemName} has been successfully registered and inspected.`, record.recordId);

    if (needsMaintenance) {
      this.addNotification('u-1', 'status', `MAINTENANCE ALERT: ${record.itemName} returned by ${record.borrowerName} in "${condition}" condition. Item flagged for repair before next use.`, record.recordId);
    }

    return true;
  },

  // ─── Extension Requests ────────────────────────────────────────────────

  getExtensionRequests() {
    return this.getData(DB_KEYS.EXTENSION_REQUESTS) || [];
  },

  requestExtension(recordId, additionalDays, reason) {
    const records = this.getRecords();
    const record = records.find(r => r.recordId === recordId);
    if (!record || record.actualReturnDate !== null) return { success: false, message: 'Record not found or already returned.' };

    const extensions = this.getExtensionRequests();
    const existing = extensions.find(e => e.recordId === recordId && e.status === 'Pending');
    if (existing) return { success: false, message: 'An extension request is already pending for this loan.' };

    const currentUser = this.getCurrentUser();
    const newExt = {
      extensionId: 'ext-' + Date.now(),
      recordId,
      requestId: record.requestId,
      itemId: record.itemId,
      itemName: record.itemName,
      serialNumber: record.serialNumber,
      requesterId: record.borrowerId,
      requesterName: record.borrowerName,
      borrowerPhone: record.borrowerPhone,
      currentDeadline: record.returnDeadline,
      additionalDays,
      reason,
      status: 'Pending',
      dateSubmitted: this.getSystemTime().toISOString(),
      resolvedDate: null,
      remarks: ''
    };

    extensions.push(newExt);
    this.setData(DB_KEYS.EXTENSION_REQUESTS, extensions);

    this.addNotification('u-1', 'request', `Extension request: ${record.borrowerName} needs ${additionalDays} more day(s) for ${record.itemName}.`, newExt.extensionId);
    return { success: true, extension: newExt };
  },

  approveExtension(extensionId) {
    const extensions = this.getExtensionRequests();
    const extIndex = extensions.findIndex(e => e.extensionId === extensionId);
    if (extIndex === -1) return false;

    const ext = extensions[extIndex];
    ext.status = 'Approved';
    ext.resolvedDate = this.getSystemTime().toISOString();

    const records = this.getRecords();
    const record = records.find(r => r.recordId === ext.recordId);
    if (record) {
      const newDeadline = new Date(new Date(record.returnDeadline).getTime() + ext.additionalDays * 24 * 60 * 60 * 1000);
      record.returnDeadline = newDeadline.toISOString();
      // Clear overdue flag if the extension pushes it past now
      const now = this.getSystemTime();
      if (record.isOverdue && newDeadline > now) {
        record.isOverdue = false;
        const equipment = this.getEquipment();
        const item = equipment.find(eq => eq.itemId === record.itemId);
        if (item && item.status === 'Overdue') {
          item.status = 'Borrowed';
          this.updateEquipmentItem(item);
        }
        const requests = this.getRequests();
        const req = requests.find(r => r.requestId === record.requestId);
        if (req && req.status === 'Overdue') {
          req.status = 'Approved (Checked Out)';
          this.setData(DB_KEYS.REQUESTS, requests);
        }
      }
      this.setData(DB_KEYS.RECORDS, records);
    }

    this.setData(DB_KEYS.EXTENSION_REQUESTS, extensions);
    this.addNotification(ext.requesterId, 'status', `Your extension request for ${ext.itemName} has been approved. New return deadline: ${new Date(record ? record.returnDeadline : ext.currentDeadline).toLocaleDateString()}.`, extensionId);
    return true;
  },

  rejectExtension(extensionId, remarks = '') {
    const extensions = this.getExtensionRequests();
    const extIndex = extensions.findIndex(e => e.extensionId === extensionId);
    if (extIndex === -1) return false;

    const ext = extensions[extIndex];
    ext.status = 'Rejected';
    ext.remarks = remarks;
    ext.resolvedDate = this.getSystemTime().toISOString();

    this.setData(DB_KEYS.EXTENSION_REQUESTS, extensions);
    this.addNotification(ext.requesterId, 'status', `Your extension request for ${ext.itemName} was rejected. Remarks: ${remarks || 'No remarks provided.'}`, extensionId);
    return true;
  },

  // ─── Notifications ────────────────────────────────────────────────

  getNotifications() {
    const currentUser = this.getCurrentUser();
    if (!currentUser) return [];
    const notifications = this.getData(DB_KEYS.NOTIFICATIONS) || [];
    return notifications.filter(n => n.userId === currentUser.userId);
  },

  addNotification(userId, type, message, referenceId) {
    const notifications = this.getData(DB_KEYS.NOTIFICATIONS) || [];
    const newNotif = {
      notifId: 'notif-' + Date.now() + Math.random().toString(36).substr(2, 5),
      userId,
      type,
      message,
      referenceId,
      isRead: false,
      sentAt: this.getSystemTime().toISOString()
    };
    notifications.unshift(newNotif);
    this.setData(DB_KEYS.NOTIFICATIONS, notifications);
    return newNotif;
  },

  markNotificationsAsRead() {
    const currentUser = this.getCurrentUser();
    const notifications = this.getData(DB_KEYS.NOTIFICATIONS) || [];
    notifications.forEach(n => {
      if (n.userId === currentUser.userId) {
        n.isRead = true;
      }
    });
    this.setData(DB_KEYS.NOTIFICATIONS, notifications);
  },

  markNotificationAsRead(notifId) {
    const notifications = this.getData(DB_KEYS.NOTIFICATIONS) || [];
    const notif = notifications.find(n => n.notifId === notifId);
    if (notif) {
      notif.isRead = true;
      this.setData(DB_KEYS.NOTIFICATIONS, notifications);
      return true;
    }
    return false;
  },

  // ─── Users ────────────────────────────────────────────────

  getUsers() {
    return this.getData(DB_KEYS.USERS) || [];
  },

  addUser(userData) {
    const users = this.getUsers();
    const newUser = {
      userId: 'u-' + Date.now(),
      name: userData.name,
      email: userData.email,
      role: userData.role,
      department: userData.department || '',
      club: userData.club || '',
      phone: userData.phone || '',
      isActive: true,
      avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(userData.name)}&background=random&size=128`
    };
    users.push(newUser);
    this.setData(DB_KEYS.USERS, users);
    return newUser;
  },

  updateUser(updatedUser) {
    const users = this.getUsers();
    const index = users.findIndex(u => u.userId === updatedUser.userId);
    if (index !== -1) {
      users[index] = { ...users[index], ...updatedUser };
      this.setData(DB_KEYS.USERS, users);
      // Update current user if it's the same person
      const current = this.getCurrentUser();
      if (current && current.userId === updatedUser.userId) {
        this.setData(DB_KEYS.CURRENT_USER, users[index]);
      }
      return true;
    }
    return false;
  },

  // ─── Overdue Detection ────────────────────────────────────────────────

  runOverdueDetection() {
    const records = this.getRecords();
    const equipment = this.getEquipment();
    const now = this.getSystemTime();
    let updated = false;

    records.forEach(record => {
      if (record.actualReturnDate === null) {
        const deadline = new Date(record.returnDeadline);
        if (deadline < now && !record.isOverdue) {
          record.isOverdue = true;
          updated = true;

          const item = equipment.find(eq => eq.itemId === record.itemId);
          if (item && item.status === 'Borrowed') {
            item.status = 'Overdue';
          }

          this.addNotification(
            record.borrowerId,
            'overdue',
            `CRITICAL OVERDUE: Your borrow period for ${record.itemName} expired on ${deadline.toLocaleDateString()}. Please return it immediately!`,
            record.recordId
          );

          this.addNotification(
            'u-1',
            'overdue',
            `OVERDUE ALERT: ${record.itemName} borrowed by ${record.borrowerName} is now overdue.`,
            record.recordId
          );

          const requests = this.getRequests();
          const req = requests.find(r => r.requestId === record.requestId);
          if (req) {
            req.status = 'Overdue';
            this.setData(DB_KEYS.REQUESTS, requests);
          }
        }
      }
    });

    if (updated) {
      this.setData(DB_KEYS.RECORDS, records);
      this.setData(DB_KEYS.EQUIPMENT, equipment);
    }
  }
};

db.init();
window.db = db;

export default db;
