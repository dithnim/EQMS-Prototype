// EquipTrack - Shared localStorage Database Utility (ES Module)

import {
  EQUIPMENT_IMAGES,
  resolveEquipmentImage,
  resolveUserAvatar,
} from './lib/mockImages';
import { canEditEquipment } from './lib/permissions';

const MOCK_DATA_VERSION = 3;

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
    avatar: ''
  },
  {
    userId: 'u-2',
    name: 'Chamath Perera',
    email: 'depthead@sjp.ac.lk',
    role: 'dept_head',
    department: 'Faculty of Technology',
    phone: '0112903100',
    isActive: true,
    avatar: ''
  },
  {
    userId: 'u-4',
    name: 'Amali De Silva',
    email: 'student@sjp.ac.lk',
    role: 'student',
    department: 'Dept. of Computer Science',
    phone: '0789966887',
    isActive: true,
    avatar: ''
  },
  {
    userId: 'u-5',
    name: 'Global Tech Institute',
    email: 'external@gmail.com',
    role: 'external',
    department: 'External Partner',
    phone: '0117788990',
    isActive: true,
    avatar: ''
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
    description: 'Binocular compound microscope with adjustable head, mechanical stage, and integrated LED illumination. Suitable for research and clinical sample analysis.',
    image: EQUIPMENT_IMAGES.microscope
  },
  {
    itemId: 'item-2',
    name: 'UV-Vis Spectrophotometer',
    serialNumber: 'SPE-UV-012',
    category: 'Lab/Scientific',
    ownerType: 'department',
    ownerName: 'Dept. of Bioscience',
    status: 'Available',
    maintenanceNote: '',
    description: 'Benchtop spectrophotometer with digital display and wavelength scanning for liquid sample absorbance measurements.',
    image: EQUIPMENT_IMAGES.spectrophotometer
  },
  {
    itemId: 'item-3',
    name: 'Benchmark MultiCycler',
    serialNumber: 'PCR-MC-003',
    category: 'Lab/Scientific',
    ownerType: 'department',
    ownerName: 'Dept. of Bioscience',
    status: 'Borrowed',
    maintenanceNote: '',
    description: 'Dual-block thermal cycler with touchscreen interface for PCR workflows. Supports standard 96-well plates and individual tube formats.',
    image: EQUIPMENT_IMAGES.pcrCycler
  },
  {
    itemId: 'item-4',
    name: 'Cisco Catalyst 9300 Switch',
    serialNumber: 'IT-NET-9300',
    category: 'IT Hardware',
    ownerType: 'department',
    ownerName: 'Faculty of Technology',
    status: 'Borrowed',
    maintenanceNote: '',
    description: '24-port Gigabit Ethernet managed switch with SFP uplink module. Used for lab networking demonstrations and temporary infrastructure deployments.',
    image: EQUIPMENT_IMAGES.ciscoSwitch
  }
];

const INITIAL_REQUESTS = [
  {
    requestId: 'req-1',
    itemId: 'item-2',
    itemName: 'UV-Vis Spectrophotometer',
    serialNumber: 'SPE-UV-012',
    requesterId: 'u-4',
    requesterName: 'Amali De Silva',
    requesterRole: 'student',
    requesterDetails: 'Dept. of Computer Science • Post-grad',
    borrowerPhone: '0789966887',
    startDate: '2026-06-12',
    duration: '2 Weeks',
    purpose: 'Required for measuring sample absorbance in biochemistry practical sessions. Shared departmental unit is currently unavailable.',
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
    requesterId: 'u-4',
    requesterName: 'Amali De Silva',
    requesterRole: 'student',
    requesterDetails: 'Dept. of Computer Science • Student',
    borrowerPhone: '0789966887',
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
    itemName: 'Benchmark MultiCycler',
    serialNumber: 'PCR-MC-003',
    borrowerId: 'u-2',
    borrowerName: 'Chamath Perera',
    borrowerPhone: '0112903100',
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
    itemName: 'Cisco Catalyst 9300 Switch',
    serialNumber: 'IT-NET-9300',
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
    message: 'New request for Leica DM1000 Microscope submitted by Amali De Silva',
    referenceId: 'req-2',
    isRead: false,
    sentAt: '2026-06-08T09:05:00Z'
  },
  {
    notifId: 'notif-2',
    userId: 'u-4',
    type: 'overdue',
    message: 'Your loan for Cisco Catalyst 9300 Switch is overdue by 1 day!',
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

    const storedMockVersion = parseInt(localStorage.getItem('eqms_mock_data_version') || '0', 10);
    if (storedMockVersion < MOCK_DATA_VERSION) {
      localStorage.setItem(DB_KEYS.EQUIPMENT, JSON.stringify(INITIAL_EQUIPMENT));
      localStorage.setItem(DB_KEYS.REQUESTS, JSON.stringify(INITIAL_REQUESTS));
      localStorage.setItem(DB_KEYS.RECORDS, JSON.stringify(INITIAL_RECORDS));
      localStorage.setItem(DB_KEYS.NOTIFICATIONS, JSON.stringify(INITIAL_NOTIFICATIONS));
      localStorage.setItem('eqms_mock_data_version', String(MOCK_DATA_VERSION));
    }

    // Migrate existing equipment to have maintenanceNote field and valid images
    const equipment = JSON.parse(localStorage.getItem(DB_KEYS.EQUIPMENT) || '[]');
    let migrated = false;
    equipment.forEach(item => {
      if (item.maintenanceNote === undefined) {
        item.maintenanceNote = '';
        migrated = true;
      }
      const resolvedImage = resolveEquipmentImage(item);
      if (item.image !== resolvedImage) {
        item.image = resolvedImage;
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
      if (
        !u.avatar ||
        u.avatar.includes('ui-avatars.com') ||
        u.avatar.includes('googleusercontent.com')
      ) {
        u.avatar = '';
        usersMigrated = true;
      }
    });
    if (usersMigrated) localStorage.setItem(DB_KEYS.USERS, JSON.stringify(users));

    // Remove deprecated club_coordinator role from existing data
    const filteredUsers = users.filter(u => u.role !== 'club_coordinator');
    if (filteredUsers.length !== users.length) {
      localStorage.setItem(DB_KEYS.USERS, JSON.stringify(filteredUsers));
      const currentUser = JSON.parse(localStorage.getItem(DB_KEYS.CURRENT_USER) || 'null');
      if (currentUser?.role === 'club_coordinator') {
        const fallback = filteredUsers.find(u => u.role === 'student') || filteredUsers[0];
        if (fallback) localStorage.setItem(DB_KEYS.CURRENT_USER, JSON.stringify(fallback));
      }
    }

    const requests = JSON.parse(localStorage.getItem(DB_KEYS.REQUESTS) || '[]');
    let reqMigrated = false;
    requests.forEach(r => {
      if (r.borrowerPhone === undefined) { r.borrowerPhone = ''; reqMigrated = true; }
      if (r.requesterRole === 'club_coordinator') {
        r.requesterRole = 'student';
        reqMigrated = true;
      }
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
    const user = this.getData(DB_KEYS.CURRENT_USER);
    if (!user) return user;
    return { ...user, avatar: resolveUserAvatar(user) };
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
    return this.getData(DB_KEYS.EQUIPMENT).map(item => ({
      ...item,
      image: resolveEquipmentImage(item),
    }));
  },

  addEquipmentItem(item) {
    const currentUser = this.getCurrentUser();
    if (currentUser?.role === 'dept_head') {
      item.ownerName = currentUser.department;
      item.ownerType = 'department';
    }

    const equipment = this.getData(DB_KEYS.EQUIPMENT);
    item.itemId = 'item-' + Date.now();
    item.status = 'Available';
    item.maintenanceNote = '';
    item.image = resolveEquipmentImage(item);
    equipment.push(item);
    this.setData(DB_KEYS.EQUIPMENT, equipment);
    return item;
  },

  updateEquipmentItem(updatedItem) {
    const equipment = this.getData(DB_KEYS.EQUIPMENT);
    const index = equipment.findIndex(eq => eq.itemId === updatedItem.itemId);
    if (index === -1) return false;

    const currentUser = this.getCurrentUser();
    const existing = equipment[index];
    if (!canEditEquipment(currentUser, existing)) return false;

    const nextItem = { ...existing, ...updatedItem };
    if (currentUser.role === 'dept_head') {
      nextItem.ownerName = currentUser.department;
      nextItem.ownerType = 'department';
    }

    equipment[index] = {
      ...nextItem,
      image: resolveEquipmentImage(nextItem),
    };
    this.setData(DB_KEYS.EQUIPMENT, equipment);
    return true;
  },

  decommissionItem(itemId) {
    const currentUser = this.getCurrentUser();
    if (currentUser?.role !== 'university_admin') return false;

    const equipment = this.getData(DB_KEYS.EQUIPMENT);
    const item = equipment.find(eq => eq.itemId === itemId);
    if (!item) return false;
    if (!['Available', 'Maintenance'].includes(item.status)) return false;
    item.status = 'Decommissioned';
    this.setData(DB_KEYS.EQUIPMENT, equipment);
    this.addNotification('u-1', 'status', `Equipment item "${item.name}" (${item.serialNumber}) has been decommissioned and removed from circulation.`, itemId);
    return true;
  },

  markRepaired(itemId) {
    const currentUser = this.getCurrentUser();
    if (currentUser?.role !== 'university_admin') return false;

    const equipment = this.getData(DB_KEYS.EQUIPMENT);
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
    if (currentUser.role === 'university_admin') {
      return { success: false, message: 'University admins cannot submit borrow requests' };
    }

    const isExternal = currentUser.role === 'external';

    const newRequest = {
      requestId: 'req-' + Date.now(),
      itemId: item.itemId,
      itemName: item.name,
      serialNumber: item.serialNumber,
      requesterId: currentUser.userId,
      requesterName: currentUser.name,
      requesterRole: currentUser.role,
      requesterDetails: isExternal ? 'External Partner' : `${currentUser.department || 'Dept'} • ${({ student: 'Student', dept_head: 'Dept Head', university_admin: 'Admin' })[currentUser.role] || currentUser.role}`,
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
    return (this.getData(DB_KEYS.USERS) || []).map(user => ({
      ...user,
      avatar: resolveUserAvatar(user),
    }));
  },

  addUser(userData) {
    const users = this.getData(DB_KEYS.USERS) || [];
    const newUser = {
      userId: 'u-' + Date.now(),
      name: userData.name,
      email: userData.email,
      role: userData.role,
      department: userData.department || '',
      phone: userData.phone || '',
      isActive: true,
      avatar: ''
    };
    users.push(newUser);
    this.setData(DB_KEYS.USERS, users);
    return { ...newUser, avatar: resolveUserAvatar(newUser) };
  },

  updateUser(updatedUser) {
    const users = this.getData(DB_KEYS.USERS) || [];
    const index = users.findIndex(u => u.userId === updatedUser.userId);
    if (index !== -1) {
      users[index] = { ...users[index], ...updatedUser, avatar: '' };
      this.setData(DB_KEYS.USERS, users);
      const current = this.getData(DB_KEYS.CURRENT_USER);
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
