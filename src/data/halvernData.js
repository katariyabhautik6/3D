export const HERO_PHASES = [
  {
    id: 'lines',
    start: 0.0,
    end: 0.16,
    line1: 'Then the lines',
    line2: 'stood up.',
    label: '01 / Blueprint',
  },
  {
    id: 'slabs',
    start: 0.16,
    end: 0.42,
    line1: 'Honed limestone,',
    line2: 'laid slab by slab.',
    label: '02 / Structure',
  },
  {
    id: 'fins',
    start: 0.42,
    end: 0.625,
    line1: 'Bronze fins,',
    line2: 'set to the sun.',
    label: '03 / Facade',
  },
  {
    id: 'pavilions',
    start: 0.65,
    end: 0.86,
    line1: 'A garden pavilion',
    line2: 'on every roof.',
    label: '04 / Crowns',
  },
  {
    id: 'reveal',
    start: 0.86,
    end: 1.0,
    line1: 'Halvern.',
    line2: 'Two towers on the coast.',
    label: '05 / Complete',
  },
];

export const FLOOR_PLANS = [
  {
    id: 'west-three',
    levelRange: [4, 7],
    floorTag: 'Levels 04–08',
    title: 'Three bedrooms, west light',
    internalArea: '225 m²',
    terraceArea: '48 m²',
    bedrooms: '3',
    blueprintVariant: 'three-bed',
    orientation: 'W / SW',
  },
  {
    id: 'both-four',
    levelRange: [8, 12],
    floorTag: 'Levels 09–12',
    title: 'Four bedrooms, both views',
    internalArea: '288 m²',
    terraceArea: '62 m²',
    bedrooms: '4',
    blueprintVariant: 'four-bed',
    orientation: 'E + W',
  },
  {
    id: 'pergola',
    levelRange: [13, 14],
    floorTag: 'Roof Pavilion',
    title: 'Under the pergola',
    internalArea: '452 m²',
    terraceArea: '180 m²',
    bedrooms: '4',
    blueprintVariant: 'penthouse',
    orientation: '360° Sea',
  },
];

export const DAYLIGHT_PRESETS = [
  { time: 6.05, clock: '06:03', label: 'first light' },
  { time: 11.25, clock: '11:15', label: 'high sun, clear horizon' },
  { time: 15.08, clock: '15:05', label: 'golden hour' },
  { time: 19.33, clock: '19:20', label: 'blue hour, from the west' },
];

export const LOCATION_LANDMARKS = [
  {
    id: 'marina',
    name: 'Marina',
    time: '3 min walk',
    coords: { x: 645, y: 270 },
    desc: 'Deep-water berth & seaside promenade',
  },
  {
    id: 'beach',
    name: 'Beach',
    time: '1 min walk',
    coords: { x: 525, y: 345 },
    desc: 'Private limestone cove & blue-flag bay',
  },
  {
    id: 'district',
    name: 'District',
    time: '6 min drive',
    coords: { x: 430, y: 155 },
    desc: 'Old port galleries, dining & market square',
  },
  {
    id: 'airport',
    name: 'Airport',
    time: '28 min drive',
    coords: { x: 850, y: 130 },
    desc: 'Direct coastal highway access eastbound',
  },
];
