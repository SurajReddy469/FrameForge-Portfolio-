/**
 * Single source of truth for the AURELIA villa: levels, rooms, camera shots and
 * the scroll story. The 3D model, the hotspots, the floor plan drawing and the
 * camera all read from here, so a room only has to be defined once.
 *
 * Units are metres. +x = east, +z = south (towards the pool), y = up.
 */

export type Vec3 = [number, number, number];

export const LEVEL = {
  /** top of the travertine podium = ground floor finished level */
  FL0: 0.4,
  /** first floor finished level */
  FL1: 4.0,
  /** underside of the roof slab */
  ROOF: 7.4,
} as const;

export type FloorId = "exterior" | "ground" | "first";
export type RoomId =
  | "living"
  | "kitchen"
  | "master"
  | "spa"
  | "terrace"
  | "pool"
  | "lounge";

export interface Shot {
  pos: Vec3;
  target: Vec3;
  fov: number;
}

export interface Room {
  id: RoomId;
  name: string;
  short: string;
  floor: "ground" | "first";
  interior: boolean;
  /** plan rectangle: [x0, z0, x1, z1] */
  rect: [number, number, number, number];
  /** vertical extent used for the hover highlight volume */
  y: [number, number];
  area: number;
  hotspot: Vec3;
  shot: Shot;
  blurb: string;
}

export const ROOMS: Room[] = [
  {
    id: "living",
    name: "Double-Height Living",
    short: "Living",
    floor: "ground",
    interior: true,
    rect: [-10, -5, -2, 6],
    y: [LEVEL.FL0, LEVEL.ROOF],
    area: 88,
    hotspot: [-6, 3.2, 1],
    shot: { pos: [-3.2, 2.1, -3.5], target: [-8.2, 2.7, 3.4], fov: 58 },
    blurb:
      "Seven metres of glass, a travertine hearth wall and a floating oak stair beneath a single concrete lid.",
  },
  {
    id: "kitchen",
    name: "Kitchen & Dining",
    short: "Kitchen",
    floor: "ground",
    interior: true,
    rect: [-2, -5, 6, 6],
    y: [LEVEL.FL0, LEVEL.FL1 - 0.4],
    area: 88,
    hotspot: [2, 1.8, 0],
    shot: { pos: [5.4, 1.7, 1.5], target: [0.6, 1.25, -3.2], fov: 54 },
    blurb:
      "A monolithic Calacatta island, fluted oak joinery and backlit shelving open onto the pool deck.",
  },
  {
    id: "master",
    name: "Master Suite",
    short: "Master Suite",
    floor: "first",
    interior: true,
    rect: [4, -5, 14, 3.5],
    y: [LEVEL.FL1, LEVEL.ROOF],
    area: 85,
    hotspot: [9, 5.6, -0.5],
    shot: { pos: [5.0, 5.6, 2.7], target: [10.8, 4.75, -2.2], fov: 56 },
    blurb:
      "Cantilevered eight metres over the garden, glazed on two sides, wrapped in warm oak.",
  },
  {
    id: "spa",
    name: "Spa Bathroom",
    short: "Spa Bath",
    floor: "first",
    interior: true,
    rect: [-2, -5, 4, 3.5],
    y: [LEVEL.FL1, LEVEL.ROOF],
    area: 51,
    hotspot: [1, 5.6, -0.5],
    shot: { pos: [3.5, 5.6, 3.0], target: [-0.6, 4.6, -1.4], fov: 58 },
    blurb:
      "A sculpted stone tub, rain shower and honed basalt walls filtered through oak louvres.",
  },
  {
    id: "terrace",
    name: "Private Terrace",
    short: "Terrace",
    floor: "first",
    interior: false,
    rect: [-2, 3.5, 6, 6],
    y: [LEVEL.FL1, LEVEL.FL1 + 1.2],
    area: 20,
    hotspot: [2, 5.0, 4.8],
    shot: { pos: [3.6, 5.6, 5.7], target: [-4, 4.4, 14], fov: 52 },
    blurb: "A frameless glass balustrade looking straight down the infinity edge.",
  },
  {
    id: "lounge",
    name: "Outdoor Lounge",
    short: "Lounge",
    floor: "ground",
    interior: false,
    rect: [6, -5, 14, 3.5],
    y: [LEVEL.FL0, LEVEL.FL1 - 0.4],
    area: 68,
    hotspot: [10, 1.6, 0],
    shot: { pos: [14.5, 1.7, 6.5], target: [9, 1.0, -1], fov: 52 },
    blurb: "Sheltered beneath the cantilever: a sunken sofa, fire table and garden views.",
  },
  {
    id: "pool",
    name: "Infinity Pool",
    short: "Pool",
    floor: "ground",
    interior: false,
    rect: [-8, 9, 10, 13.5],
    y: [0, 0.6],
    area: 81,
    hotspot: [1, 1.0, 11.2],
    shot: { pos: [13, 2.2, 17.5], target: [0, 0.4, 10.5], fov: 48 },
    blurb: "Eighteen metres of water that dissolves into the horizon at its southern edge.",
  },
];

export const ROOM_BY_ID = Object.fromEntries(ROOMS.map((r) => [r.id, r])) as Record<
  RoomId,
  Room
>;

export const FLOOR_SHOTS: Record<FloorId, Shot> = {
  exterior: { pos: [30, 13, 38], target: [2, 3, 3], fov: 38 },
  ground: { pos: [12, 27, 27], target: [2, 0, 2], fov: 40 },
  first: { pos: [14, 28, 25], target: [4, 4, 0], fov: 40 },
};

export interface StoryScene {
  id: string;
  index: string;
  eyebrow: string;
  title: string;
  body: string;
  shot: Shot;
  /** camera waypoints used on the way to the NEXT scene (avoids passing through slabs) */
  via?: Vec3[];
  room?: RoomId;
  align: "left" | "right" | "center";
}

export const STORY: StoryScene[] = [
  {
    id: "arrival",
    index: "01",
    eyebrow: "The Arrival",
    title: "The Private Residence",
    body: "An extraordinary way to live.",
    shot: { pos: [30, 13, 40], target: [2, 3, 3], fov: 38 },
    align: "left",
  },
  {
    id: "architecture",
    index: "02",
    eyebrow: "The Architecture",
    title: "Weight, held in suspension.",
    body: "An eight-metre concrete cantilever floats above travertine and glass — no columns, no compromise.",
    shot: { pos: [19, 2.6, 15], target: [7, 4.6, 1], fov: 40 },
    via: [
      [6, 2.4, 12],
      [-2, 2.1, 8],
    ],
    align: "right",
  },
  {
    id: "living",
    index: "03",
    eyebrow: "The Living Experience",
    title: "Seven metres of light.",
    body: "A double-height salon framed by a single sheet of glass and a hand-honed travertine hearth.",
    shot: ROOMS[0].shot,
    room: "living",
    align: "left",
  },
  {
    id: "kitchen",
    index: "04",
    eyebrow: "Culinary Art",
    title: "Marble, oak and quiet.",
    body: "A monolithic Calacatta island beneath warm, low pendants — engineered for gatherings of two or twenty.",
    shot: ROOMS[1].shot,
    via: [
      [6.5, 2.2, 7.5],
      [7.5, 5.4, 7.0],
    ],
    room: "kitchen",
    align: "right",
  },
  {
    id: "master",
    index: "05",
    eyebrow: "Private Sanctuary",
    title: "Suspended above the garden.",
    body: "The master suite occupies the cantilever itself — glazed on two sides, wrapped in warm oak.",
    shot: ROOMS[2].shot,
    room: "master",
    align: "left",
  },
  {
    id: "spa",
    index: "06",
    eyebrow: "The Retreat",
    title: "Stone, water, stillness.",
    body: "Honed basalt, a sculpted freestanding tub and rainfall filtered through oak louvres.",
    shot: ROOMS[3].shot,
    via: [
      [2, 5.3, 5.2],
      [8, 4.0, 14],
    ],
    room: "spa",
    align: "right",
  },
  {
    id: "outdoor",
    index: "07",
    eyebrow: "Outdoor Living",
    title: "Where the water ends, the view begins.",
    body: "An eighteen-metre infinity pool, a sheltered lounge and gardens of olive, cypress and feather grass.",
    shot: { pos: [16, 2.6, 19], target: [2, 0.5, 10.5], fov: 45 },
    via: [[0, 6, 26]],
    room: "pool",
    align: "left",
  },
  {
    id: "invitation",
    index: "08",
    eyebrow: "The Invitation",
    title: "Architecture beyond ordinary.",
    body: "A limited number of private viewings are offered each season.",
    shot: { pos: [-31, 6.5, 30], target: [0, 7.2, 0], fov: 38 },
    align: "center",
  },
];

export const BRAND = {
  name: "AURELIA",
  project: "The Private Residence",
  tagline: "Architecture Beyond Ordinary.",
} as const;
