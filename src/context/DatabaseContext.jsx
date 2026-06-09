/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState } from 'react';
import db from '../db';

const DatabaseContext = createContext();

export const useDatabase = () => {
  return useContext(DatabaseContext);
};

export const DatabaseProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(() => db.getCurrentUser());
  const [equipment, setEquipment] = useState(() => db.getEquipment());
  const [requests, setRequests] = useState(() => db.getRequests());
  const [records, setRecords] = useState(() => db.getRecords());
  const [notifications, setNotifications] = useState(() => db.getNotifications());
  const [extensionRequests, setExtensionRequests] = useState(() => db.getExtensionRequests());
  const [users, setUsers] = useState(() => db.getUsers());
  const [timeOffset, setTimeOffset] = useState(() => parseInt(localStorage.getItem('eqms_system_time_offset') || '0'));

  const syncState = () => {
    setCurrentUser(db.getCurrentUser());
    setEquipment(db.getEquipment());
    setRequests(db.getRequests());
    setRecords(db.getRecords());
    setNotifications(db.getNotifications());
    setExtensionRequests(db.getExtensionRequests());
    setUsers(db.getUsers());
    setTimeOffset(parseInt(localStorage.getItem('eqms_system_time_offset') || '0'));
  };

  const handleSetCurrentUser = (role) => {
    const user = db.setCurrentUserByRole(role);
    setCurrentUser(user);
    setNotifications(db.getNotifications());
    return user;
  };

  const handleAddEquipment = (item) => {
    db.addEquipmentItem(item);
    syncState();
  };

  const handleUpdateEquipment = (item) => {
    db.updateEquipmentItem(item);
    syncState();
  };

  const handleDecommissionItem = (itemId) => {
    const res = db.decommissionItem(itemId);
    syncState();
    return res;
  };

  const handleMarkRepaired = (itemId) => {
    const res = db.markRepaired(itemId);
    syncState();
    return res;
  };

  const handleSubmitRequest = (requestData) => {
    const res = db.submitBorrowRequest(requestData);
    syncState();
    return res;
  };

  const handleCancelRequest = (requestId) => {
    const res = db.cancelRequest(requestId);
    syncState();
    return res;
  };

  const handleApproveRequest = (requestId) => {
    const res = db.approveRequest(requestId);
    syncState();
    return res;
  };

  const handleRejectRequest = (requestId, remarks) => {
    const res = db.rejectRequest(requestId, remarks);
    syncState();
    return res;
  };

  const handleRegisterReturn = (recordId, checklist) => {
    const res = db.registerReturn(recordId, checklist);
    syncState();
    return res;
  };

  const handleRequestExtension = (recordId, additionalDays, reason) => {
    const res = db.requestExtension(recordId, additionalDays, reason);
    syncState();
    return res;
  };

  const handleApproveExtension = (extensionId) => {
    const res = db.approveExtension(extensionId);
    syncState();
    return res;
  };

  const handleRejectExtension = (extensionId, remarks) => {
    const res = db.rejectExtension(extensionId, remarks);
    syncState();
    return res;
  };

  const handleAdvanceTime = (hours) => {
    db.advanceSystemTime(hours);
    syncState();
  };

  const handleResetTime = () => {
    db.resetSystemTime();
    syncState();
  };

  const handleMarkNotificationsAsRead = () => {
    db.markNotificationsAsRead();
    setNotifications(db.getNotifications());
  };

  const handleMarkNotificationAsRead = (notifId) => {
    db.markNotificationAsRead(notifId);
    setNotifications(db.getNotifications());
  };

  const handleAddUser = (userData) => {
    const res = db.addUser(userData);
    setUsers(db.getUsers());
    return res;
  };

  const handleUpdateUser = (userData) => {
    const res = db.updateUser(userData);
    syncState();
    return res;
  };

  const value = {
    currentUser,
    equipment,
    requests,
    records,
    notifications,
    extensionRequests,
    users,
    timeOffset,
    login: handleSetCurrentUser,
    addEquipment: handleAddEquipment,
    updateEquipment: handleUpdateEquipment,
    decommissionItem: handleDecommissionItem,
    markRepaired: handleMarkRepaired,
    submitRequest: handleSubmitRequest,
    cancelRequest: handleCancelRequest,
    approveRequest: handleApproveRequest,
    rejectRequest: handleRejectRequest,
    registerReturn: handleRegisterReturn,
    requestExtension: handleRequestExtension,
    approveExtension: handleApproveExtension,
    rejectExtension: handleRejectExtension,
    advanceTime: handleAdvanceTime,
    resetTime: handleResetTime,
    markNotificationsAsRead: handleMarkNotificationsAsRead,
    markNotificationAsRead: handleMarkNotificationAsRead,
    addUser: handleAddUser,
    updateUser: handleUpdateUser,
    refreshDb: syncState
  };

  return (
    <DatabaseContext.Provider value={value}>
      {children}
    </DatabaseContext.Provider>
  );
};
