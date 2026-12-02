// Intrinsic width / height of every portfolio image, so frames can take the
// image's own shape (no crop, no zoom) without waiting for it to load.
// Regenerate after adding or replacing an image:
//   cd public/images/andreas_grape_portfolio && sips -g pixelWidth -g pixelHeight *
const RATIOS: Record<string, number> = {
  'academic_work.jpg': 2.9630,
  'angel_advisory.jpg': 2.0000,
  'angel_house.jpg': 1.5000,
  'angel_prize.jpg': 1.5009,
  'cell_colabs.png': 1.5009,
  'cinode.png': 0.8333,
  'davos_angels.webp': 2.0000,
  'exaum.png': 1.3358,
  'husa.png': 1.5974,
  'identisure.jpg': 2.2334,
  'mingla.png': 2.1880,
  'mioo.png': 1.7768,
  'nordic_angels.jpg': 1.5004,
  'nordisia.jpg': 1.5912,
  'one_agency.png': 1.3210,
  'one_agency_group.png': 2.0000,
  'patric_blir_angel.png': 1.3773,
  'redpine_ai.png': 1.0000,
  'savr.png': 3.8600,
  'secondry.png': 2.0456,
  'smart_ports.jpg': 1.7771,
  'snoboll.jpg': 1.5257,
  'state_of_european_angels.png': 2.1863,
  'super_human_network.png': 1.9048,
};

/** Width ÷ height for an image path under /images/andreas_grape_portfolio/. */
export function imageRatio(src?: string): number {
  if (!src) return 1.6;
  return RATIOS[src.split('/').pop() ?? ''] ?? 1.6;
}
