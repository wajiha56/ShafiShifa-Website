import zonesData from './zones.json';

/**
 * Areas in the Gujranwala District pilot. Wazirabad is its own district now, so it is not in zones.json.
 * Show this count instead of writing a number into the page, so it always matches the list.
 */
export const PILOT_ZONE_COUNT: number = zonesData.length;
