export const EQUIPMENT_IMAGES = {
  microscope: '/equipment/microscope.jpeg',
  spectrophotometer: '/equipment/spectrophotometer.jpeg',
  pcrCycler: '/equipment/pcr-cycler.jpeg',
  ciscoSwitch: '/equipment/cisco-switch.jpeg',
};

export const EQUIPMENT_IMAGE_BY_ITEM_ID = {
  'item-1': EQUIPMENT_IMAGES.microscope,
  'item-2': EQUIPMENT_IMAGES.spectrophotometer,
  'item-3': EQUIPMENT_IMAGES.pcrCycler,
  'item-4': EQUIPMENT_IMAGES.ciscoSwitch,
};

const CATEGORY_DEFAULT_IMAGE = {
  'Lab/Scientific': EQUIPMENT_IMAGES.spectrophotometer,
  'IT Hardware': EQUIPMENT_IMAGES.ciscoSwitch,
};

const AVATAR_COLORS = ['#5c0a1e', '#7f5700', '#2d2d2d', '#3a000d'];

const isUsableImage = (image) =>
  typeof image === 'string' &&
  image.trim() !== '' &&
  !image.includes('/src/assets/') &&
  !image.startsWith('https://lh3.googleusercontent.com') &&
  !image.startsWith('https://images.unsplash.com');

export const resolveEquipmentImage = (item = {}) => {
  if (isUsableImage(item.image)) return item.image;
  if (EQUIPMENT_IMAGE_BY_ITEM_ID[item.itemId]) return EQUIPMENT_IMAGE_BY_ITEM_ID[item.itemId];
  if (CATEGORY_DEFAULT_IMAGE[item.category]) return CATEGORY_DEFAULT_IMAGE[item.category];
  return EQUIPMENT_IMAGES.spectrophotometer;
};

export const resolveUserAvatar = (user = {}) => {
  if (isUsableImage(user.avatar) && !user.avatar.includes('ui-avatars.com')) {
    return user.avatar;
  }

  const name = (user.name || 'User').trim();
  const parts = name.split(/\s+/).filter(Boolean);
  const initials = parts.length >= 2
    ? `${parts[0][0]}${parts[parts.length - 1][0]}`
    : name.slice(0, 2);
  const colorIndex = Math.abs(
    Array.from(user.userId || name).reduce((sum, char) => sum + char.charCodeAt(0), 0)
  ) % AVATAR_COLORS.length;
  const bg = AVATAR_COLORS[colorIndex];

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128"><rect width="128" height="128" fill="${bg}"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="#ffffff" font-family="Inter, Arial, sans-serif" font-size="44" font-weight="700">${initials.toUpperCase()}</text></svg>`;

  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
};
