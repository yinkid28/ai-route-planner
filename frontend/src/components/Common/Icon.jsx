// src/components/Common/Icon.jsx
import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faBars, faXmark, faLeaf, faLocationDot, 
  faPaperPlane, faMap, faRoute, faCompass,
  faChevronRight, faChevronLeft, faChevronDown, faChevronUp,
  faArrowLeft, faArrowRight, faUser, faUsers,
  faPlus, faMagnifyingGlass, faPen, faTrash,
  faFloppyDisk, faBookmark, faHeart, faShareNodes,
  faGear, faCreditCard, faBell, faInfoCircle,
  faCircleQuestion, faCheck, faCheckCircle,
  faTriangleExclamation, faCircleExclamation, faCircleXmark,
  faClock, faCalendarDays, faCamera, faImage,
  faMessage, faMagnifyingGlassPlus, faMagnifyingGlassMinus,
  faLayerGroup, faStar, faEye, faEyeSlash,
  faRotateRight, faSpinner, faRobot,
  faHouse, faBriefcase, faMapPin
} from '@fortawesome/free-solid-svg-icons';

// Mapping your exact existing names to FontAwesome icons
const iconMap = {
  navigation: faPaperPlane,
  bot: faRobot,
  robot: faRobot,
  home: faHouse,
  briefcase: faBriefcase,
  'map-pin': faMapPin,
  location: faLocationDot,
  leaf: faLeaf,
  map: faMap,
  route: faRoute,
  compass: faCompass,
  menu: faBars,
  close: faXmark,
  chevronRight: faChevronRight,
  chevronLeft: faChevronLeft,
  chevronDown: faChevronDown,
  chevronUp: faChevronUp,
  arrowLeft: faArrowLeft,
  arrowRight: faArrowRight,
  user: faUser,
  users: faUsers,
  plus: faPlus,
  search: faMagnifyingGlass,
  edit: faPen,
  trash: faTrash,
  save: faFloppyDisk,
  bookmark: faBookmark,
  heart: faHeart,
  share: faShareNodes,
  settings: faGear,
  credit: faCreditCard,
  bell: faBell,
  info: faInfoCircle,
  help: faCircleQuestion,
  check: faCheck,
  checkCircle: faCheckCircle,
  alert: faCircleExclamation,
  alertTriangle: faTriangleExclamation,
  xCircle: faCircleXmark,
  clock: faClock,
  calendar: faCalendarDays,
  camera: faCamera,
  image: faImage,
  message: faMessage,
  send: faPaperPlane,
  zoomIn: faMagnifyingGlassPlus,
  zoomOut: faMagnifyingGlassMinus,
  layers: faLayerGroup,
  star: faStar,
  eye: faEye,
  eyeOff: faEyeSlash,
  loader: faSpinner,
  refresh: faRotateRight,
};

const Icon = ({ name, size = 24, color, className = '', onClick, ...props }) => {
  const icon = iconMap[name];

  if (!icon) {
    console.warn(`Icon "${name}" not found in FontAwesome map`);
    return null;
  }

  // Tailwind-friendly approach: use className for colors/sizing, 
  // but allow style as a fallback for specific colors
  return (
    <span
      className={`inline-flex items-center justify-center transition-all ${onClick ? 'cursor-pointer active:scale-90' : ''} ${className}`}
      onClick={onClick}
      role={onClick ? 'button' : 'img'}
      aria-label={name}
      {...props}
    >
      <FontAwesomeIcon 
        icon={icon} 
        style={{ width: size, height: size, color: color }} 
        spin={name === 'loader'} // Automatically spin if it's the loader icon
      />
    </span>
  );
};

export default Icon;