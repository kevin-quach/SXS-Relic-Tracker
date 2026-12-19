/**
 * Font Awesome icons used on the site. Only icons registered here are bundled.
 *
 * Use one in a template with <FaIcon icon="star" />. To use a new icon, import it below and add it
 * to library.add(). Browse names at
 * https://fontawesome.com/search?ic=free (free, solid).
 */
import { library, config } from '@fortawesome/fontawesome-svg-core';
import '@fortawesome/fontawesome-svg-core/styles.css';
import {
  faArrowUp,
  faBars,
  faCheck,
  faChevronDown,
  faChevronLeft,
  faChevronRight,
  faChevronUp,
  faCircleInfo,
  faCircleQuestion,
  faCompress,
  faExpand,
  faEye,
  faEyeSlash,
  faFileExport,
  faFilter,
  faGear,
  faHandPointer,
  faGem,
  faLayerGroup,
  faListCheck,
  faMoon,
  faRotateLeft,
  faSliders,
  faStar,
  faSun,
  faToolbox,
  faTable,
  faGrip,
  faTriangleExclamation,
  faXmark,
} from '@fortawesome/free-solid-svg-icons';

// The CSS is imported above, so don't let Font Awesome inject it again at runtime.
config.autoAddCss = false;

library.add(
  // UI
  faArrowUp,
  faBars,
  faCheck,
  faChevronDown,
  faChevronLeft,
  faChevronRight,
  faChevronUp,
  faCircleInfo,
  faCircleQuestion,
  faCompress,
  faExpand,
  faEye,
  faEyeSlash,
  faFileExport,
  faFilter,
  faGear,
  faHandPointer,
  faGem,
  faLayerGroup,
  faListCheck,
  faMoon,
  faRotateLeft,
  faSliders,
  faStar,
  faSun,
  faToolbox,
  faTable,
  faGrip,
  faTriangleExclamation,
  faXmark,
);
