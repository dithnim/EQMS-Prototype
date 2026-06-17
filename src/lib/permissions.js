export const canEditEquipment = (user, item) => {
  if (!user || !item) return false;
  if (user.role === 'university_admin') return true;
  if (user.role === 'dept_head') return item.ownerName === user.department;
  return false;
};

export const canManageEquipmentCatalog = (user) =>
  ['university_admin', 'dept_head'].includes(user?.role);
