import equipTrackLogo from '../assets/EquipTrack Logo.png';

const sizeClasses = {
  sm: 'h-8',
  md: 'h-12',
  lg: 'h-20',
};

const EquipTrackLogo = ({ size = 'md', className = '' }) => (
  <img
    src={equipTrackLogo}
    alt="EquipTrack"
    className={`w-auto object-contain ${sizeClasses[size] || sizeClasses.md} ${className}`}
  />
);

export default EquipTrackLogo;
