// Gobble Dash — tuning and stage palettes. One file, one job: every number
// the game balances on lives here so the rest of the code reads plainly.
export const CONFIG = {
  width: 1280,
  height: 720,
  groundY: 620,
  gravity: 2600,
  jumpVelocity: -1020,
  // The turkey runs at a fixed screen x; the world scrolls past it.
  turkeyX: 300,
  baseSpeed: 380,
  maxSpeed: 730,
  // px/s gained per metre of distance covered.
  speedGainPerMetre: 0.55,
  // Reach this distance and the turkey is free.
  escapeDistance: 1500,
  pxPerMetre: 50,
  maxLives: 3,
  // Farmer chase: gap in px behind the turkey. Caught when it closes to this.
  farmerStartGap: 260,
  farmerCatchGap: 42,
  farmerRecoverPerSecond: 7,
  farmerClosePenalty: 95,
  knifeThrowEvery: [2.4, 4.2],
  invincibleSeconds: 1.6,
  stumbleSeconds: 0.55,
  // How far ahead of the right edge new obstacles appear.
  spawnAhead: 420,
  stages: [
    {
      name: 'FARMYARD',
      from: 0,
      skyTop: '#7ec8f7',
      skyBottom: '#fdf3c9',
      sun: '#ffdf5e',
      hills: '#8fce6e',
      hillsFar: '#a8d98a',
      ground: '#b98a4e',
      groundTop: '#d9b06a',
      accent: '#e2703a',
      prop: 'fence',
    },
    {
      name: 'BARN',
      from: 500,
      skyTop: '#c98d5f',
      skyBottom: '#f7d9a8',
      sun: '#ffd98a',
      hills: '#7a5a3a',
      hillsFar: '#96714b',
      ground: '#8a6a42',
      groundTop: '#b08d55',
      accent: '#d9a441',
      prop: 'hay',
    },
    {
      name: 'KITCHEN',
      from: 1000,
      skyTop: '#8a4a3a',
      skyBottom: '#f2b880',
      sun: '#ffe9a8',
      hills: '#5f3a2e',
      hillsFar: '#7a4a38',
      ground: '#6e4a34',
      groundTop: '#96714b',
      accent: '#e2703a',
      prop: 'oven',
    },
  ],
};

export function stageFor(distanceMetres) {
  let stage = CONFIG.stages[0];
  for (const candidate of CONFIG.stages) {
    if (distanceMetres >= candidate.from) stage = candidate;
  }
  return stage;
}
