import { PresetId, PresetProfile } from '../engine/types';

/**
 * Realistic non-sinusoidal 96-step (15-min) industrial profiles.
 * Constructed explicitly with shift transitions, compressor cycling, lunch dips,
 * and measured-style Agadir/Moroccan irradiance and ambient temperature curves.
 */

// 1. Agadir Agro-Processing Plant (Usine Agroalimentaire Agadir)
// Night cold-hold ~135 kW, 07:00 sharp morning shift ramp (310-385 kW),
// 11:00-14:15 midday shift changeover/lunch dip (200-245 kW) creating 120-170 kW PV surplus,
// 17:30-20:30 evening packaging & cold-pull peak (365-390 kW).
const AGADIR_AGRO_LOAD_KW: readonly number[] = [
  // 00:00 - 02:45 (steps 0..11): night cold-hold baseload with refrigeration compressor cycling
  132, 136, 141, 134, 130, 138, 142, 135, 131, 136, 140, 133,
  // 03:00 - 05:45 (steps 12..23): night cold-hold + pre-dawn chillers
  130, 135, 139, 134, 132, 137, 143, 136, 134, 138, 144, 148,
  // 06:00 - 06:45 (steps 24..27): line preheating & washdown startup
  165, 188, 224, 268,
  // 07:00 - 08:45 (steps 28..35): sharp morning shift ramp exceeding 350 kW subscribed limit
  332, 364, 378, 384, 380, 372, 366, 358,
  // 09:00 - 10:45 (steps 36..43): sustained morning processing line
  348, 342, 336, 328, 322, 316, 312, 295,
  // 11:00 - 14:15 (steps 44..57): midday shift changeover & lunch dip (200-245 kW)
  242, 226, 212, 206, 202, 205, 208, 214, 218, 222, 228, 234, 238, 244,
  // 14:30 - 16:45 (steps 58..67): afternoon sorting & processing ramp
  286, 304, 318, 326, 332, 338, 334, 328, 336, 344,
  // 17:00 - 20:45 (steps 68..83): evening packaging & cold-pull peak (365-390 kW during HPT)
  348, 356, 368, 376, 384, 390, 386, 382, 378, 372, 368, 364, 356, 342, 312, 274,
  // 21:00 - 23:45 (steps 84..95): end-of-shift ramp-down to night cold-hold
  238, 206, 182, 164, 152, 144, 138, 135, 134, 139, 136, 132,
];

const AGADIR_AGRO_IRRADIANCE_WM2: readonly number[] = [
  // 00:00 - 05:45 (steps 0..23): dark
  0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
  // 06:00 - 08:45 (steps 24..35): sunrise around 06:45, clear Agadir morning
  0, 0, 0, 18, 72, 148, 238, 332, 426, 518, 606, 686,
  // 09:00 - 11:45 (steps 36..47): rapid clear-sky climb; step 46 (11:30) = 925 W/m2
  756, 814, 862, 898, 922, 938, 948, 954, 958, 960, 956, 946,
  // 12:00 - 14:45 (steps 48..59): strong midday plateau (peaking 960 W/m2)
  932, 912, 886, 854, 816, 772, 722, 666, 604, 536, 464, 388,
  // 15:00 - 17:45 (steps 60..71): afternoon decline to sunset ~17:45
  310, 232, 158, 92, 42, 12, 0, 0, 0, 0, 0, 0,
  // 18:00 - 23:45 (steps 72..95): dark
  0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
];

const AGADIR_AGRO_TEMP_C: readonly number[] = [
  // 00:00 - 05:45 (steps 0..23): 17-19 C cool Agadir winter night
  18.6, 18.4, 18.2, 18.0, 17.9, 17.7, 17.6, 17.5, 17.4, 17.3, 17.2, 17.1,
  17.0, 17.0, 17.0, 17.1, 17.1, 17.2, 17.2, 17.3, 17.4, 17.5, 17.6, 17.8,
  // 06:00 - 11:45 (steps 24..47): coastal morning warming from 18 C to 24.4 C at 11:45
  18.0, 18.2, 18.4, 18.6, 18.9, 19.2, 19.6, 20.0, 20.4, 20.8, 21.2, 21.6,
  22.0, 22.4, 22.8, 23.1, 23.4, 23.7, 24.0, 24.2, 24.5, 24.8, 25.1, 25.4,
  // 12:00 - 17:45 (steps 48..71): thermal lag peaking 28.0 C at 14:45-15:15 then evening cooling
  25.8, 26.2, 26.5, 26.8, 27.1, 27.3, 27.5, 27.7, 27.8, 27.9, 28.0, 28.0,
  27.9, 27.7, 27.4, 27.0, 26.5, 25.9, 25.2, 24.5, 23.8, 23.1, 22.4, 21.8,
  // 18:00 - 23:45 (steps 72..95): evening cooling back toward 18.5 C
  21.3, 20.9, 20.5, 20.2, 19.9, 19.7, 19.5, 19.3, 19.2, 19.1, 19.0, 18.9,
  18.9, 18.8, 18.8, 18.7, 18.7, 18.6, 18.6, 18.6, 18.5, 18.5, 18.5, 18.5,
];

// 2. Cold Storage Warehouse (Entrepot Frigorifique)
// High sustained baseload 210-260 kW with periodic compressor/defrost surges up to 385 kW
// Clear sunny irradiance 910 W/m2, T_amb 18-32 C.
const COLD_STORAGE_LOAD_KW: readonly number[] = [
  // 00:00 - 05:45 (steps 0..23): steady cold-room holding + periodic defrost cycle at 02:30
  218, 222, 226, 220, 216, 224, 232, 225, 218, 222, 268, 276,
  252, 224, 218, 214, 220, 226, 230, 222, 218, 225, 234, 240,
  // 06:00 - 11:45 (steps 24..47): loading dock bay doors open + morning blast-chill surge (up to 378 kW)
  248, 256, 264, 278, 312, 344, 368, 376, 372, 354, 326, 294,
  262, 254, 248, 244, 250, 256, 248, 242, 236, 228, 224, 226,
  // 12:00 - 17:45 (steps 48..71): midday thermal gain + late afternoon dock & compressor surge (382 kW)
  232, 238, 246, 252, 258, 264, 272, 278, 286, 294, 306, 320,
  334, 346, 358, 372, 382, 378, 364, 346, 338, 348, 362, 374,
  // 18:00 - 23:45 (steps 72..95): evening HPT blast-chill & defrost surge (385 kW), then night hold
  382, 385, 380, 374, 366, 354, 338, 318, 296, 278, 262, 254,
  248, 242, 236, 232, 228, 224, 222, 226, 230, 224, 220, 218,
];

const COLD_STORAGE_IRRADIANCE_WM2: readonly number[] = [
  0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 8, 42, 108, 192, 286, 382, 476, 562, 642, 712,
  774, 824, 862, 888, 902, 910, 908, 900, 886, 866, 840, 808,
  772, 730, 682, 628, 570, 508, 442, 374, 304, 234, 166, 104,
  54, 18, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
];

const COLD_STORAGE_TEMP_C: readonly number[] = [
  // 00:00 - 05:45: night cooling down to 18.0 C
  19.8, 19.5, 19.3, 19.0, 18.8, 18.6, 18.5, 18.4, 18.3, 18.2, 18.1, 18.0,
  18.0, 18.0, 18.1, 18.2, 18.3, 18.4, 18.5, 18.7, 18.9, 19.1, 19.3, 19.6,
  // 06:00 - 11:45: realistic morning rise from 19.9 C to 26.8 C at noon
  19.9, 20.2, 20.6, 21.0, 21.4, 21.9, 22.4, 22.9, 23.4, 23.9, 24.4, 24.9,
  25.3, 25.7, 26.1, 26.4, 26.7, 27.0, 27.3, 27.6, 27.9, 28.2, 28.6, 29.0,
  // 12:00 - 17:45: realistic afternoon peak 32.0 C around 14:30-15:00
  29.5, 30.0, 30.5, 31.0, 31.4, 31.7, 31.9, 32.0, 32.0, 31.9, 31.7, 31.4,
  31.0, 30.5, 29.9, 29.2, 28.5, 27.8, 27.1, 26.4, 25.7, 25.0, 24.4, 23.8,
  // 18:00 - 23:45: evening cooling back to 19.8 C
  23.3, 22.9, 22.5, 22.2, 21.9, 21.6, 21.4, 21.2, 21.0, 20.8, 20.7, 20.6,
  20.5, 20.4, 20.3, 20.2, 20.1, 20.0, 20.0, 19.9, 19.9, 19.9, 19.8, 19.8,
];

// 3. Passing Clouds Day (Journee Nuageuse)
// Agro-industrial load peaking ~365 kW combined with intermittent sharp cloud drops (180-780 W/m2)
// Ambient temp 15-22 C.
const CLOUDY_DAY_LOAD_KW: readonly number[] = [
  126, 130, 134, 128, 125, 132, 136, 130, 127, 131, 135, 129,
  126, 130, 134, 128, 127, 132, 137, 132, 130, 135, 140, 146,
  162, 184, 218, 262, 318, 346, 360, 365, 362, 354, 344, 336,
  328, 322, 318, 312, 306, 298, 292, 276, 244, 230, 220, 216,
  218, 224, 230, 236, 242, 248, 254, 260, 276, 292, 308, 318,
  324, 330, 328, 322, 326, 334, 342, 348, 354, 360, 364, 365,
  362, 358, 354, 348, 342, 336, 328, 318, 298, 274, 246, 218,
  196, 178, 162, 150, 142, 136, 132, 130, 128, 132, 129, 126,
];

const CLOUDY_DAY_IRRADIANCE_WM2: readonly number[] = [
  0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 12, 54, 118, 185, 240, 210, 180, 340, 480,
  560, 620, 260, 215, 290, 580, 740, 780, 755, 690, 245, 195,
  230, 540, 760, 725, 660, 270, 210, 185, 390, 485, 410, 320,
  180, 190, 135, 78, 34, 8, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
];

const CLOUDY_DAY_TEMP_C: readonly number[] = [
  16.2, 16.0, 15.9, 15.7, 15.6, 15.5, 15.4, 15.3, 15.2, 15.2, 15.1, 15.0,
  15.0, 15.0, 15.0, 15.1, 15.1, 15.2, 15.3, 15.4, 15.5, 15.6, 15.7, 15.8,
  16.0, 16.2, 16.5, 16.8, 17.1, 17.4, 17.8, 18.1, 18.3, 18.5, 18.9, 19.3,
  19.7, 20.1, 19.9, 19.7, 20.0, 20.6, 21.2, 21.7, 22.0, 21.9, 21.4, 21.0,
  21.1, 21.5, 21.8, 21.7, 21.5, 21.0, 20.6, 20.3, 20.4, 20.3, 20.0, 19.7,
  19.3, 19.0, 18.7, 18.4, 18.2, 18.0, 17.8, 17.6, 17.5, 17.3, 17.2, 17.1,
  17.0, 16.9, 16.8, 16.7, 16.6, 16.6, 16.5, 16.5, 16.4, 16.4, 16.3, 16.3,
  16.3, 16.2, 16.2, 16.2, 16.2, 16.1, 16.1, 16.1, 16.1, 16.1, 16.0, 16.0,
];

export const PRESETS: Readonly<Record<PresetId, PresetProfile>> = {
  agadir_agro: {
    id: 'agadir_agro',
    loadKw: AGADIR_AGRO_LOAD_KW,
    irradianceWm2: AGADIR_AGRO_IRRADIANCE_WM2,
    ambientTempC: AGADIR_AGRO_TEMP_C,
  },
  cold_storage: {
    id: 'cold_storage',
    loadKw: COLD_STORAGE_LOAD_KW,
    irradianceWm2: COLD_STORAGE_IRRADIANCE_WM2,
    ambientTempC: COLD_STORAGE_TEMP_C,
  },
  cloudy_day: {
    id: 'cloudy_day',
    loadKw: CLOUDY_DAY_LOAD_KW,
    irradianceWm2: CLOUDY_DAY_IRRADIANCE_WM2,
    ambientTempC: CLOUDY_DAY_TEMP_C,
  },
};

export function getPreset(presetId: PresetId): PresetProfile {
  return PRESETS[presetId];
}
