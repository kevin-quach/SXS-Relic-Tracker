/**
 * Font Awesome icons used on the site. Only icons registered here are bundled.
 *
 * Use one in a template with <FaIcon icon="tree" />. To use a new icon (including in
 * regions.json), import it below and add it to library.add(). Browse names at
 * https://fontawesome.com/search?ic=free (free, solid).
 */
import { library, config } from '@fortawesome/fontawesome-svg-core';
import '@fortawesome/fontawesome-svg-core/styles.css';
import {
  faArrowUp,
  faCheck,
  faChevronRight,
  faCircleHalfStroke,
  faDragon,
  faEyeSlash,
  faFileExport,
  faFilter,
  faLayerGroup,
  faMasksTheater,
  faMoon,
  faMountain,
  faRotateLeft,
  faSliders,
  faSun,
  faTree,
  faWater,
  faXmark,
} from '@fortawesome/free-solid-svg-icons';

// The CSS is imported above, so don't let Font Awesome inject it again at runtime.
config.autoAddCss = false;

library.add(
  // UI
  faArrowUp,
  faCheck,
  faChevronRight,
  faEyeSlash,
  faFileExport,
  faFilter,
  faLayerGroup,
  faMoon,
  faRotateLeft,
  faSliders,
  faSun,
  faXmark,
  // Regions
  faCircleHalfStroke,
  faDragon,
  faMasksTheater,
  faMountain,
  faTree,
  faWater,
);
