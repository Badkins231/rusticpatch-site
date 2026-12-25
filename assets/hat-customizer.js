// Custom 7-panel cap builder: 3D preview (three.js) + options panel + Shopify add-to-cart.
// Everything is generated procedurally, so no 3D model files are needed.

import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/+esm';
import { OrbitControls } from 'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/controls/OrbitControls.js/+esm';
import { RoomEnvironment } from 'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/environments/RoomEnvironment.js/+esm';

const root = document.getElementById('hat-customizer');
const TAU = Math.PI * 2;
// Folder this script is served from (pictures like the starter looks live next to it).
const ASSET_BASE = new URL('./', import.meta.url).href;

// ---------------------------------------------------------------------------
// Store settings (filled in by the Shopify section through data attributes)
// ---------------------------------------------------------------------------
const SHOP = {
  variantId: root.dataset.variantId || '',
  feeVariantId: root.dataset.feeVariantId || '',
  feeUnit: parseFloat(root.dataset.feeUnit) || 1,
  basePrice: parseFloat(root.dataset.basePrice) || 36,
  currency: root.dataset.currency || 'USD',
  cartAddUrl: root.dataset.cartAddUrl || '/cart/add',
  cartUrl: root.dataset.cartUrl || '/cart',
};

// Prices checked against similar custom 7-panel caps (2026-12): one logo included, extra spots cost more.
const PRICING = { extraSpot: 8 };

// How the text or logo is made (placeholder prices: needs factory check).
const FINISHES = [
  { id: 'embroidered', name: 'Embroidered', desc: 'Sewn on with thread, the classic look', price: 0 },
  { id: 'puff', name: '3D puff', desc: 'Raised, puffy embroidery that stands out', price: 3 },
  { id: 'woven', name: 'Woven patch', desc: 'Fine woven detail on a stitched-on patch', price: 4 },
  { id: 'leather', name: 'Leather patch', desc: 'Design burned into a tan leather patch', price: 5 },
  { id: 'rubber', name: 'Rubber patch', desc: 'Soft molded PVC, raised and weatherproof', price: 6 },
];
const LEATHER = { hex: '#a97a50', burn: '#4a2a14' };

// Bulk pricing: percent off every cap once the order reaches a quantity (placeholder tiers).
// The same tiers must be set up as a quantity discount in Shopify so checkout charges them.
const BULK_TIERS = [
  { min: 12, off: 0.10 },
  { min: 24, off: 0.15 },
  { min: 48, off: 0.20 },
  { min: 96, off: 0.25 },
];
const bulkTier = (q) => [...BULK_TIERS].reverse().find((t) => q >= t.min) || null;
const nextTier = (q) => BULK_TIERS.find((t) => q < t.min) || null;
const pct = (x) => `${Math.round(x * 100)}%`;

// ---------------------------------------------------------------------------
// Catalog
// ---------------------------------------------------------------------------
const COLORS = [
  { id: 'black', name: 'Black', hex: '#1b1c1e' },
  { id: 'charcoal', name: 'Charcoal', hex: '#3b3e43' },
  { id: 'grey', name: 'Heather Grey', hex: '#9a9ea3' },
  { id: 'white', name: 'White', hex: '#f1f1ee' },
  { id: 'navy', name: 'Navy', hex: '#1d2a44' },
  { id: 'royal', name: 'Royal Blue', hex: '#2b4fb3' },
  { id: 'carolina', name: 'Carolina Blue', hex: '#7fb2de' },
  { id: 'teal', name: 'Teal', hex: '#13808a' },
  { id: 'forest', name: 'Forest Green', hex: '#24452f' },
  { id: 'olive', name: 'Olive', hex: '#5e6339' },
  { id: 'khaki', name: 'Khaki', hex: '#c4b28c' },
  { id: 'coyote', name: 'Coyote Brown', hex: '#8a6a47' },
  { id: 'orange', name: 'Blaze Orange', hex: '#e8692b' },
  { id: 'red', name: 'Red', hex: '#c0272d' },
  { id: 'maroon', name: 'Maroon', hex: '#6a1f2b' },
  { id: 'purple', name: 'Purple', hex: '#4f2d7f' },
  { id: 'pink', name: 'Pink', hex: '#e38fb0' },
  { id: 'neon', name: 'Neon Yellow', hex: '#d8f03a' },
];
const THREADS = [
  ...COLORS,
  { id: 'gold', name: 'Metallic Gold', hex: '#c9a23c' },
  { id: 'silver', name: 'Metallic Silver', hex: '#b9bcc0' },
];
// Patterned fabrics for the crown panels and brim (generic patterns, no brand names).
// hex is the overall color, used for chips, the brim edge and anywhere a single color is needed.
const PATTERNS = [
  // Camo: a base color, then layers painted on top. shapes per layer: [cells across, cells down, detail, share of the cloth].
  { id: 'camo-woodland', name: 'Woodland Camo', hex: '#6b6748', kind: 'camo', base: '#a1976f', layers: ['#566237', '#5f4a33', '#22211c'], shapes: [[6, 10, 4, 0.6], [6, 10, 4, 0.38], [8, 14, 4, 0.16]] },
  { id: 'camo-desert', name: 'Desert Camo', hex: '#b9a47c', kind: 'camo', base: '#d3c39d', layers: ['#b39a6d', '#8a6c49'], shapes: [[5, 8, 4, 0.5], [6, 10, 4, 0.3]] },
  { id: 'camo-blaze', name: 'Blaze Camo', hex: '#c95a28', kind: 'camo', base: '#e8692b', layers: ['#b8481b', '#4a3423', '#1e1a16'], shapes: [[6, 10, 4, 0.45], [6, 10, 4, 0.32], [8, 14, 4, 0.15]] },
  { id: 'camo-digital', name: 'Digital Camo', hex: '#5f6146', kind: 'camo', pixel: 8, base: '#7f7d5a', layers: ['#4b5636', '#6b5a40', '#2b2b25'], shapes: [[6, 10, 4, 0.55], [6, 10, 4, 0.35], [8, 14, 4, 0.15]] },
  // Color camo: the woodland shapes in fashion colors.
  { id: 'camo-pink', name: 'Pink Camo', hex: '#e39abb', kind: 'camo', base: '#f4c6d6', layers: ['#e58fb0', '#c9557f', '#7a2a4a'], shapes: [[6, 10, 4, 0.6], [6, 10, 4, 0.38], [8, 14, 4, 0.16]] },
  { id: 'camo-blue', name: 'Blue Camo', hex: '#5b7fae', kind: 'camo', base: '#a9c4e0', layers: ['#5f86b8', '#2d4f86', '#14223d'], shapes: [[6, 10, 4, 0.6], [6, 10, 4, 0.38], [8, 14, 4, 0.16]] },
  { id: 'camo-red', name: 'Red Camo', hex: '#a3262b', kind: 'camo', base: '#e05a5a', layers: ['#b5262b', '#6e1418', '#1c1414'], shapes: [[6, 10, 4, 0.6], [6, 10, 4, 0.38], [8, 14, 4, 0.16]] },
  { id: 'camo-snow', name: 'Snow Camo', hex: '#c9cbcc', kind: 'camo', base: '#f1f1ee', layers: ['#c9cbcc', '#8e9296', '#3c3f43'], shapes: [[6, 10, 4, 0.55], [6, 10, 4, 0.3], [8, 14, 4, 0.12]] },
  { id: 'camo-urban', name: 'Urban Gray Camo', hex: '#6b6e72', kind: 'camo', base: '#9a9c9e', layers: ['#6b6e72', '#3f4246', '#1c1d1f'], shapes: [[6, 10, 4, 0.6], [6, 10, 4, 0.38], [8, 14, 4, 0.16]] },
  // Photo-style hunting camo (original designs, no brand patterns): trees with bark, branches and leaves, or marsh grass.
  { id: 'camo-mountain', name: 'Mountain Rock Camo', hex: '#8c8b80', kind: 'mountain', colors: { rockDark: '#2c2d29', rockLight: '#b9b7ab', rockWarm: '#7a7468', rockCool: '#6b7370', lichen: '#8e9a6e', lichenCover: 0.22, crust: '#cfd0c3', grass: ['#b7b28c', '#949c6c', '#cdc6a2', '#7f8a5c'], needles: ['#5b6a49', '#76875c', '#3d4934', '#90a079'], stem: '#4a4035' } },
  // Real-photo camos: a seamless nature photo (assets/camo/photo-*.jpg, CC0, see LICENSE.txt), repeated 'repeat' times across a tile.
  { id: 'camo-timber', name: 'Timber Camo', hex: '#847668', kind: 'photo', src: 'photo-bark-brown.jpg', repeat: 1 },
  { id: 'camo-greenleaf', name: 'Green Leaf Camo', hex: '#4e5b13', kind: 'photo', src: 'photo-leaves-green.jpg', repeat: 1 },
  { id: 'camo-marsh', name: 'Marsh Grass Camo', hex: '#9a8862', kind: 'grass', colors: { base: '#9f8c63', far: ['#857350', '#b6a47a', '#6c5e43', '#958f5d'], blades: ['#c4af7d', '#8c774d', '#6b5a3a', '#a39a5c', '#d8c798', '#7a7444'], seed: '#5a3f27' } },
  { id: 'camo-dryleaf', name: 'Dry Leaf Camo', hex: '#724d34', kind: 'photo', src: 'photo-leaves-dry.jpg', repeat: 1 },
  { id: 'camo-bark-gray', name: 'Gray Bark Camo', hex: '#8f8766', kind: 'photo', src: 'photo-bark-gray.jpg', repeat: 1 },
  // Woven checks: one stripe list ("sett", widths in threads, adding up to 256 = about 14 cm) woven both ways in a twill.
  { id: 'plaid-buffalo', name: 'Buffalo Plaid', hex: '#7a1a20', kind: 'tartan', sett: [['#a8202a', 128], ['#1a1818', 128]] },
  { id: 'plaid-hunter', name: 'Hunter Plaid', hex: '#2c3d30', kind: 'tartan', sett: [['#2f4d34', 80], ['#151a17', 16], ['#1d2a44', 56], ['#151a17', 16], ['#2f4d34', 24], ['#c9a23c', 6], ['#2f4d34', 24], ['#151a17', 34]] },
  { id: 'topo', name: 'Topo Map', hex: '#5f6340', kind: 'topo', base: '#5e6339', line: '#d9cfae' },
  { id: 'southwest', name: 'Southwest Stripe', hex: '#b9895d', kind: 'southwest', colors: ['#e6dac2', '#9a5a2e', '#263d2e', '#1e1b17', '#3a8a86', '#c9a47e'] },
  { id: 'herringbone', name: 'Herringbone Tweed', hex: '#6f5a45', kind: 'herringbone', a: '#5c4936', b: '#8c7459', fleck: '#cbb99b' },
  { id: 'denim', name: 'Denim', hex: '#33486e', kind: 'denim', a: '#2c4068', b: '#d9dee6' },
];
const PATTERN_ZONES = ['front', 'sides', 'uppers', 'backPanels', 'brim', 'underbrim'];
const PATTERN_PRICE = 4; // placeholder upcharge for patterned fabric: needs factory check
// A color is a swatch id, a pattern id, or a custom '#rrggbb' picked on the color wheel.
const HEX_RE = /^#[0-9a-f]{6}$/i;
// "Your own pattern": a picture repeated across the fabric as a printed pattern (Colors → Patterns).
// Only the admin (design.html?admin) can upload one; it is saved with catalog hats, so customers see it there.
// repeat = how many copies across one tile (about 29 cm): 2 large (~14 cm each), 4 medium (~7 cm), 8 small (~3.5 cm).
// src = its path in the catalog folder once saved.
const PATTERN_UPLOAD = new URLSearchParams(location.search).has('admin');
const customPattern = { id: 'upload', name: 'Your pattern', hex: '#888888', kind: 'image', img: null, file: null, src: null, repeat: 4 };
const patternById = (id) => (id === 'upload' ? (customPattern.img ? customPattern : null) : PATTERNS.find((p) => p.id === id) || null);
const colorById = (id) => (HEX_RE.test(id)
  ? { id, name: `Custom ${id.toUpperCase()}`, hex: id }
  : THREADS.find((c) => c.id === id) || patternById(id) || COLORS[0]);

const ZONES = [
  { id: 'front', name: 'Front panel', def: 'charcoal', view: [0.35, 0.25, 1] },
  { id: 'sides', name: 'Side panels', def: 'charcoal', view: [1, 0.25, 0.35] },
  { id: 'uppers', name: 'Upper panels', def: 'charcoal', view: [0.9, 0.6, 0.45] },
  { id: 'backPanels', name: 'Back panels', def: 'charcoal', view: [0.7, 0.3, -0.8] },
  { id: 'brim', name: 'Brim (top)', def: 'charcoal', view: [0.2, 1, 1] },
  { id: 'underbrim', name: 'Under brim', def: 'charcoal', view: [0.2, -0.7, 1] },
  { id: 'button', name: 'Top button', def: 'charcoal', view: [0.1, 1, 0.3] },
  { id: 'stitching', name: 'Stitching', def: 'charcoal', view: [0.6, 0.6, 0.8] },
  { id: 'lining', name: 'Inside lining', def: 'black', view: [0.15, -0.25, -1] },
  { id: 'strap', name: 'Back strap', def: 'charcoal', view: [0.15, 0.1, -1] },
  { id: 'rope', name: 'Golf rope', def: 'white', view: [0.3, 0.6, 1] },
  { id: 'rope2', name: 'Golf rope 2nd color', def: 'navy', view: [0.3, 0.6, 1] },
  { id: 'hatband', name: 'Hat band', def: 'coyote', view: [0.8, 0.2, 1] },
];

const FABRICS = [
  // Cloth is matte with a soft sheen at the edges (rough + sheen), never a shiny plastic highlight.
  { id: 'performance', name: 'Performance poly', desc: 'Lightweight, quick-dry, moisture-wicking', price: 0, rough: 0.8, sheen: 0.7, pattern: 'fine', dens: 3.2, bump: 0.3 },
  { id: 'twill', name: 'Cotton twill', desc: 'Classic soft, structured feel', price: 0, rough: 0.92, sheen: 0.8, pattern: 'twill', dens: 3.2, bump: 0.8 },
  { id: 'ripstop', name: 'Nylon ripstop', desc: 'Tough grid weave, water resistant', price: 2, rough: 0.72, sheen: 0.55, pattern: 'ripstop', dens: 1.6, bump: 0.8 },
  { id: 'corduroy', name: 'Corduroy', desc: 'Ribbed, vintage texture', price: 3, rough: 0.92, sheen: 1, pattern: 'cord', dens: 1.6, bump: 2 },
];
const PROFILES = [
  { id: 'mid', name: 'Mid', h: 0.91 },
  { id: 'high', name: 'High', h: 1.03 },
];
const BRIMS = [
  { id: 'flat', name: 'Flat' },
  { id: 'curved', name: 'Pre-curved' },
];
// Golf rope: a twisted cord across the top of the brim, ends tucked into the brim seam (placeholder price: needs factory check).
const ROPES = [
  { id: 'none', name: 'None', desc: 'Clean brim', price: 0 },
  { id: 'rope', name: 'Golf rope', desc: 'Twisted cord across the front of the brim', price: 3 },
  { id: 'rope2', name: 'Two-color golf rope', desc: 'Strands twisted in two colors', price: 4 },
];
// Hat band: a strap round the base of the crown, from one rear seam round the front to the other,
// ends held with brass rivets. hex = the color it starts in (changeable in Colors). Placeholder prices.
const HATBANDS = [
  { id: 'none', name: 'None', desc: 'No band', price: 0 },
  { id: 'leather', name: 'Leather', desc: 'Smooth grained leather', price: 5, hex: '#6b4226' },
  { id: 'tooled', name: 'Tooled leather', desc: 'Pressed western scroll pattern', price: 7, hex: '#8a5a32' },
  { id: 'denim', name: 'Denim', desc: 'Blue jean fabric', price: 4, hex: '#3a5578' },
];
const PERFORATIONS = [
  { id: 'none', name: 'None', panels: [] },
  { id: 'back', name: 'Back panels', panels: ['BL', 'BR'] },
  { id: 'allbutfront', name: 'All but front', panels: ['SL', 'SR', 'UL', 'UR', 'BL', 'BR'] },
];
// Stitching: thread thickness, rows on each crown seam (and where the brim meets the crown), rows across the brim.
const STITCH_SIZES = [
  { id: 'fine', name: 'Fine', k: 0.7 },
  { id: 'standard', name: 'Standard', k: 1 },
  { id: 'bold', name: 'Bold', k: 1.45 },
];
const SEAM_ROWS = [
  { id: 'single', name: 'Single', n: 1 },
  { id: 'double', name: 'Double', n: 2 },
  { id: 'triple', name: 'Triple', n: 3 },
];
const BRIM_ROWS = [
  { id: '3', name: '3 rows', n: 3 },
  { id: '5', name: '5 rows', n: 5 },
  { id: '8', name: '8 rows', n: 8 },
];
// Inside the cap (placeholder prices: needs factory check).
const SWEATBANDS = [
  { id: 'cotton', name: 'Cotton sweatband', desc: 'Soft and classic', price: 0 },
  { id: 'cooling', name: 'Cooling band', desc: 'Quick-dry, moisture-wicking mesh', price: 2 },
  { id: 'padded', name: 'Padded comfort', desc: 'Foam-cushioned band for all-day wear', price: 3 },
];
const INSIDE_LABELS = [
  { id: 'brand', name: 'RusticPatch', price: 0 },
  { id: 'custom', name: 'Your text', price: 2 },
  { id: 'none', name: 'No label', price: 0 },
];
const SEAM_TAPES = [
  { id: 'plain', name: 'Plain', price: 0 },
  { id: 'printed', name: 'Printed with name', price: 2 },
];
const BRAND_NAME = 'RUSTICPATCH';
const CLOSURES = [
  { id: 'snap', name: 'Plastic snapback', desc: 'Classic adjustable snaps' },
  { id: 'buckle', name: 'Metal slide buckle', desc: 'Fabric strap, brushed metal slider' },
  { id: 'hook', name: 'Hook & loop', desc: 'Quick, fine-tuned fit' },
  { id: 'flexfit', name: 'Flex fit', desc: 'Closed stretch back, no strap. Fitted sizes', price: 0 },
];
// Adjustable closures are one size; flex fit comes in fitted sizes.
const SIZES = [
  { id: 'adult', name: 'Adult · one size' },
  { id: 'youth', name: 'Youth · one size' },
  { id: 'sm', name: 'S/M', flex: true, fits: '6¾–7¼' },
  { id: 'lxl', name: 'L/XL', flex: true, fits: '7⅛–7⅝' },
  { id: 'xxl', name: 'XL/XXL', flex: true, fits: '7½–8' },
];
const isFlex = () => state.closure === 'flexfit';
const sizesFor = () => SIZES.filter((s) => !!s.flex === isFlex());
// Keep the size valid for the closure (e.g. switching to flex fit picks L/XL).
function fixSize() {
  if (!sizesFor().some((s) => s.id === state.size)) state.size = isFlex() ? 'lxl' : 'adult';
}
// Starter designs: a quick starting point the customer then changes.
// Starter looks: complete, believable colorways, each with a patch on the front.
// Pictures are real renders of each look (assets/presets/<id>.jpg).
// Picking a look adds its front patch only if the customer hasn't already decorated the front.
const PRESETS = [
  { id: 'trailhead', name: 'Trailhead', perforation: 'allbutfront',
    colors: { front: 'forest', sides: 'forest', uppers: 'khaki', backPanels: 'khaki', brim: 'forest', underbrim: 'khaki', button: 'khaki', stitching: 'khaki', lining: 'black', strap: 'forest' },
    front: { finish: 'leather' } },
  { id: 'slate', name: 'Slate', perforation: 'back',
    colors: { front: 'charcoal', sides: 'charcoal', uppers: 'charcoal', backPanels: 'charcoal', brim: 'charcoal', underbrim: 'charcoal', button: 'charcoal', stitching: 'charcoal', lining: 'black', strap: 'charcoal' },
    front: { finish: 'rubber', patch: 'black', thread: 'grey' } },
  { id: 'field', name: 'Field Olive', perforation: 'back',
    colors: { front: 'olive', sides: 'olive', uppers: 'olive', backPanels: 'olive', brim: 'olive', underbrim: 'olive', button: 'olive', stitching: 'olive', lining: 'black', strap: 'olive' },
    front: { finish: 'leather' } },
  { id: 'harbor', name: 'Harbor', perforation: 'allbutfront',
    colors: { front: 'navy', sides: 'navy', uppers: 'navy', backPanels: 'navy', brim: 'navy', underbrim: 'navy', button: 'navy', stitching: 'navy', lining: 'navy', strap: 'navy' },
    front: { finish: 'woven', patch: 'white', thread: 'navy' } },
  { id: 'desert', name: 'Desert', perforation: 'back',
    colors: { front: 'khaki', sides: 'coyote', uppers: 'coyote', backPanels: 'coyote', brim: 'coyote', underbrim: 'khaki', button: 'coyote', stitching: 'coyote', lining: 'black', strap: 'coyote' },
    front: { finish: 'embroidered', thread: 'coyote' } },
  { id: 'midnight', name: 'Midnight', perforation: 'allbutfront',
    colors: { front: 'black', sides: 'black', uppers: 'black', backPanels: 'black', brim: 'black', underbrim: 'black', button: 'black', stitching: 'black', lining: 'black', strap: 'black' },
    front: { finish: 'embroidered', thread: 'grey' } },
];
const PRESET_FRONT = { text: 'RUSTIC\nPATCH', font: 'block', size: 0.72, patch: 'black', thread: 'white' };

// Team orders: how many caps in total.
const validSizeQty = () => sizesFor().map((s) => [s.id, state.sizeQty[s.id] || 0]);
const totalQty = () => (state.multi ? validSizeQty().reduce((n, [, q]) => n + q, 0) : state.qty);

// Flex fit has no strap, so its color choice is hidden.
const activeZones = () => ZONES.filter((z) => (z.id !== 'strap' || !isFlex()) && (z.id !== 'rope' || state.rope !== 'none') && (z.id !== 'rope2' || state.rope === 'rope2') && (z.id !== 'hatband' || state.hatband !== 'none'));
const FONTS = [
  { id: 'block', name: 'Block', family: 'Bebas Neue', weight: 400 },
  { id: 'athletic', name: 'Athletic', family: 'Graduate', weight: 400 },
  { id: 'modern', name: 'Modern', family: 'Montserrat', weight: 800 },
  { id: 'script', name: 'Script', family: 'Pacifico', weight: 400 },
  { id: 'classic', name: 'Classic', family: 'Playfair Display', weight: 700 },
];
const LOCS = [
  { id: 'front', name: 'Front', c: 0, span: 1.0, yc: 0.42, boxW: 0.8, boxH: 0.4, view: [0, 0.25, 1] },
  { id: 'left', name: 'Left side', c: Math.PI / 2, span: 0.75, yc: 0.36, boxW: 0.8, boxH: 0.42, view: [1, 0.2, 0.1] },
  { id: 'right', name: 'Right side', c: -Math.PI / 2, span: 0.75, yc: 0.36, boxW: 0.8, boxH: 0.42, view: [-1, 0.2, 0.1] },
  { id: 'back', name: 'Back', c: Math.PI, span: 0.55, yc: 0.66, boxW: 0.8, boxH: 0.3, view: [0, 0.4, -1] },
];
const VIEWS = {
  front: [0, 0.25, 1],
  side: [1, 0.2, 0],
  back: [0, 0.3, -1],
  top: [0, 1, 0.35],
  inside: [0.05, -0.75, -0.62],
};
const SNAPSHOT_VIEW = [0.75, 0.35, 1];

// ---------------------------------------------------------------------------
// State
// ---------------------------------------------------------------------------
const state = {
  rightsOk: false, // customer ticked "I own this logo" (needed before adding an uploaded logo to the cart)
  tab: 'style',
  zone: 'front',
  loc: 'front',
  qty: 1,
  fabric: 'performance',
  profile: 'high',
  brim: 'flat',
  perforation: 'back',
  closure: 'snap',
  stitchSize: 'standard',
  seamRows: 'double',
  brimRows: '5',
  sweatband: 'cotton',
  insideLabel: 'brand',
  seamTape: 'plain',
  rope: 'none',
  hatband: 'none',
  insideText: '', // the customer's own inside label text
  inside: false, // Personalize tab is showing the Inside options
  size: 'adult',
  multi: false, // team order: several sizes of the same design
  sizeQty: {}, // size id -> how many, when multi
  colors: Object.fromEntries(ZONES.map((z) => [z.id, z.def])),
  deco: Object.fromEntries(
    LOCS.map((l) => [l.id, { type: 'none', finish: 'embroidered', patch: 'black', text: '', font: 'block', thread: 'white', size: 0.85, offX: 0, offY: 0, logoFile: null, logoImg: null, logoURL: null, origFile: null, origImg: null, origURL: null, logoSrc: null }]),
  ),
};

const findById = (list, id) => list.find((x) => x.id === id);
const money = (n) => new Intl.NumberFormat(undefined, { style: 'currency', currency: SHOP.currency }).format(n);
const esc = (s) => String(s).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);

// ---------------------------------------------------------------------------
// Markup
// ---------------------------------------------------------------------------
root.classList.add('hc');
root.innerHTML = `
  <div class="hc-stage" data-ref="stage">
    <canvas class="hc-canvas" data-ref="canvas" aria-label="3D preview of your cap"></canvas>
    <div class="hc-views" role="group" aria-label="Camera views">
      ${Object.keys(VIEWS).map((v) => `<button type="button" data-action="view" data-view="${v}">${v[0].toUpperCase() + v.slice(1)}</button>`).join('')}
    </div>
    <p class="hc-hint">Drag to rotate · Scroll to zoom · Click any part of the cap to change it</p>
    <div class="hc-loading" data-ref="loading">Loading 3D preview…</div>
  </div>
  <aside class="hc-panel">
    <header class="hc-head">
      <p class="hc-eyebrow">Build your own</p>
      <h1 class="hc-title">Custom 7-Panel Performance Cap</h1>
    </header>
    <nav class="hc-tabs" role="tablist">
      ${[['style', 'Style & fit'], ['colors', 'Colors'], ['personalize', 'Personalize'], ['review', 'Review']]
        .map(([id, label]) => `<button type="button" role="tab" data-action="tab" data-tab="${id}">${label}</button>`).join('')}
    </nav>
    <div class="hc-body" data-ref="body"></div>
    <footer class="hc-foot">
      <p class="hc-nudge" data-ref="nudge" aria-live="polite"></p>
      <div class="hc-total">
        <strong data-ref="total"></strong>
        <small data-ref="each"></small>
      </div>
      <div class="hc-qty" aria-label="Quantity">
        <button type="button" data-action="qty" data-delta="-1" aria-label="Decrease quantity">−</button>
        <input type="number" min="1" max="999" value="1" data-input="qty" aria-label="Quantity">
        <button type="button" data-action="qty" data-delta="1" aria-label="Increase quantity">+</button>
      </div>
      <label class="hc-rights" data-ref="rights" hidden><input type="checkbox" data-input="rights"><span>I own this logo or have permission to use it. I’m responsible for any copyright or trademark issues. RusticPatch may refuse designs that use other brands’ logos.</span></label>
      <button type="button" class="hc-cta" data-action="add-to-cart">Add to cart</button>
    </footer>
  </aside>
  <dialog class="hc-modal" data-ref="modal"></dialog>
`;
const ref = (name) => root.querySelector(`[data-ref="${name}"]`);

// ---------------------------------------------------------------------------
// Three.js scene
// ---------------------------------------------------------------------------
const canvas = ref('canvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.toneMapping = THREE.NeutralToneMapping;
// A touch under 1 so white and light caps keep their soft shading instead of looking flat and blown out.
renderer.toneMappingExposure = 0.86;
renderer.shadowMap.enabled = true;
// Soft-edged shadows like studio light (VSM blurs them). The hat doesn't move, so the shadows are only
// redrawn when it's rebuilt (buildHat sets needsUpdate), not every frame: easier on slower computers.
renderer.shadowMap.type = THREE.VSMShadowMap;
renderer.shadowMap.autoUpdate = false;

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.55;

const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
camera.position.set(3.6, 1.9, 4.7);
const controls = new OrbitControls(camera, canvas);
controls.target.set(0, 0.4, 0.3);
controls.enableDamping = true;
controls.enablePan = false;
controls.minDistance = 3.4;
controls.maxDistance = 9;
controls.maxPolarAngle = Math.PI * 0.86;

// Studio lighting like a product photo: a big soft key light from the upper left,
// a gentle fill from the camera side, and a rim light behind to separate the cap from the background.
const fill = new THREE.DirectionalLight(0xfff8f0, 0.45);
fill.position.set(3, 1.5, 5);
scene.add(fill);
const sun = new THREE.DirectionalLight(0xffffff, 1.8);
sun.position.set(-2.2, 5, 3.2);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = sun.shadow.camera.bottom = -3;
sun.shadow.camera.right = sun.shadow.camera.top = 3;
sun.shadow.radius = 7;
sun.shadow.blurSamples = 12;
sun.shadow.bias = -0.0005;
sun.shadow.normalBias = 0.01;
scene.add(sun);
const rim = new THREE.DirectionalLight(0xf2f5ff, 1.1);
rim.position.set(1.5, 3, -5);
scene.add(rim);
// A little light from below so the inside of the cap isn't a dark hole when you look in.
const under = new THREE.DirectionalLight(0xfffaf2, 0.45);
under.position.set(0.5, -4, -1.5);
scene.add(under);
scene.add(new THREE.HemisphereLight(0xffffff, 0x8a8278, 0.18));

// Soft contact shadow, as if the cap sits on a table (drawn, so it stays soft and never looks like a hard cut-out).
const groundTex = (() => {
  const S = 256, c = document.createElement('canvas');
  c.width = c.height = S;
  const g = c.getContext('2d');
  const soft = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  soft.addColorStop(0, 'rgba(0,0,0,0.5)');
  soft.addColorStop(0.4, 'rgba(0,0,0,0.3)');
  soft.addColorStop(0.75, 'rgba(0,0,0,0.08)');
  soft.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = soft;
  g.fillRect(0, 0, S, S);
  return new THREE.CanvasTexture(c);
})();
const ground = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: groundTex, transparent: true, depthWrite: false }));
ground.rotation.x = -Math.PI / 2;
ground.scale.set(3, 3.5, 1);
ground.position.set(0, -0.05, 0.25);
ground.renderOrder = -1;
ground.raycast = () => {};
scene.add(ground);

const maxAniso = renderer.capabilities.getMaxAnisotropy();

// ---------------------------------------------------------------------------
// Cap geometry
// ---------------------------------------------------------------------------
// The crown is one surface parameterised by azimuth phi (0 = front, +x = wearer's
// left) and t (0 = bottom edge, 1 = top button; t is distance along the crown
// from bottom to top). Panels are regions of that surface bounded by seam
// curves, so seams can run diagonally.
//
// Shape (measured from the reference photos): a tall, structured crown about
// 0.7x as high as it is wide. The front is flat, leans back slightly and
// narrows a little toward the top; the back falls from the button to the strap
// in one big round curve.
const RX = 0.86, RZ = 0.86; // half-width (side to side) and half-length (front to back): equal, so the head opening is round
const RZ_BACK = 0.86; // the back half reaches further back than the front half reaches forward
const SHEAR = 0.04; // how much the top slopes down toward the back
const LEAN = 0.08; // how far the front face leans back at the top (nearly upright)
const FRONT_DROP = 0; // how much shorter the front is than the top/back (back stays as is)
const TAPER = 0.04; // how much narrower the crown is at the top than the bottom
const ARCH_HALF = 0.46, ARCH_T = 0.17; // back opening: half-width (radians) and height (t)
const BRIM_HALF = 1.35, BRIM_LEN = 0.52; // brim ends beside the temples; length past the crown front

// 7-panel layout (matches the reference cap):
//  - F: the flat front face, between vertical seams at the two front corners,
//    topped by a gentle arch seam about 85% of the way up.
//  - SL/SR: solid side panels from the front corner back to the perforated panels.
//  - UL/UR: upper panels above the arch, which continues as a diagonal down each
//    side; they meet at a center seam over the top.
//  - BL/BR: perforated rear panels behind a vertical seam, meeting at the center back.
const FRONT_SEAM = 0.95; // |phi| of the vertical seams at the front corners
const SIDE_SEAM = 1.38; // |phi| of the vertical seam in front of the rear panels (just before mid-length)
// Height of the arch/diagonal seam, as a fraction of crown height, at |phi| = a
// (measured from the straight-on reference photo): a big rounded arch, ~78% at
// the center front curving down to ~57% at the front corners, then continuing
// down the side to ~47% at the rear-panel seam.
const archHeight = (a) => a < FRONT_SEAM
  ? 0.55 + 0.2 * Math.pow(1 - (a / FRONT_SEAM) ** 2, 0.6)
  : 0.55 - 0.1 * Math.min(1, (a - FRONT_SEAM) / (SIDE_SEAM - FRONT_SEAM));
const PANEL_IDS = ['F', 'SL', 'SR', 'UL', 'UR', 'BL', 'BR'];
const PANEL_ZONE = { F: 'front', SL: 'sides', SR: 'sides', UL: 'uppers', UR: 'uppers', BL: 'backPanels', BR: 'backPanels' };
const CROWN_ZONES = ['front', 'sides', 'uppers', 'backPanels'];

const angDist = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
const range = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
const spow = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e);
const frontness = (phi) => (1 + Math.cos(phi)) / 2; // 1 at the front, 0 at the back

function panelAt(phi, t) {
  const a = angDist(phi, 0);
  const side = Math.sin(phi) >= 0 ? 'L' : 'R';
  if (a > SIDE_SEAM) return 'B' + side;
  if (heightFrac(phi, t) > archHeight(a)) return 'U' + side;
  return a > FRONT_SEAM ? 'S' + side : 'F';
}

// Lowest t at a given azimuth: raises the bottom edge to cut the rounded-rectangle opening at the back.
function tMin(phi) {
  if (isFlex()) return 0; // closed back
  const d = angDist(phi, Math.PI);
  return d < ARCH_HALF ? ARCH_T * Math.pow(1 - (d / ARCH_HALF) ** 4, 0.25) : 0;
}

// Bottom-edge outline (the head opening): a circle.
function baseXZ(phi) {
  const c = Math.cos(phi);
  return [RX * Math.sin(phi), (c >= 0 ? RZ : RZ_BACK) * c];
}
// Side profile exponent: squared-off at the front, a plain round curve at the back.
const M_MIN = 2.2, M_SPAN = 1.1, M_LEVELS = 13, PROF_N = 256;
// Squared-off at the front (tight front-top corner seen from the side), broad
// rounded corners at the sides (seen from the front), round at the back.
const profileM = (phi) => M_MIN + M_SPAN * frontness(phi);

// For each profile shape, a table mapping t (even distance along the crown)
// to the profile angle, so seams, holes and decals are spaced evenly.
let H = 1.15;
let thetaTables = [], meridLens = [];
function buildThetaTables() {
  thetaTables = [];
  meridLens = [];
  const N = PROF_N * 8;
  for (let k = 0; k < M_LEVELS; k++) {
    const e = 2 / (M_MIN + (M_SPAN * k) / (M_LEVELS - 1));
    const th = new Float64Array(N + 1), cum = new Float64Array(N + 1);
    let pr = 1.05, py = 0;
    for (let i = 0; i <= N; i++) {
      const theta = (Math.PI / 2) * (1 - i / N);
      const r = 1.05 * Math.pow(Math.sin(theta), e), y = H * Math.pow(Math.cos(theta), e);
      th[i] = theta;
      if (i) cum[i] = cum[i - 1] + Math.hypot(r - pr, y - py);
      pr = r; py = y;
    }
    const L = cum[N], table = new Float64Array(PROF_N + 1);
    let i = 0;
    for (let j = 0; j <= PROF_N; j++) {
      const target = (L * j) / PROF_N;
      while (i < N - 1 && cum[i + 1] < target) i++;
      const f = (target - cum[i]) / Math.max(1e-9, cum[i + 1] - cum[i]);
      table[j] = th[i] + (th[i + 1] - th[i]) * Math.min(1, Math.max(0, f));
    }
    thetaTables.push(table);
    meridLens.push(L);
  }
}
function levelOf(phi) {
  const p = ((profileM(phi) - M_MIN) / M_SPAN) * (M_LEVELS - 1);
  const k0 = Math.min(M_LEVELS - 2, Math.floor(p));
  return [k0, p - k0];
}
function thetaAt(phi, t) {
  const [k0, w] = levelOf(phi);
  const x = Math.min(1, Math.max(0, t)) * PROF_N;
  const j = Math.min(PROF_N - 1, Math.floor(x)), f = x - j;
  const a = thetaTables[k0], b = thetaTables[k0 + 1];
  const ta = a[j] + (a[j + 1] - a[j]) * f, tb = b[j] + (b[j + 1] - b[j]) * f;
  return ta + (tb - ta) * w;
}
// Length of the crown from bottom edge to button along this azimuth.
function meridLen(phi) {
  const [k0, w] = levelOf(phi);
  return meridLens[k0] + (meridLens[k0 + 1] - meridLens[k0]) * w;
}
// How far in the crown has curved at this point (1 = full width at the bottom edge).
// (Clamped: a fractional power of a tiny negative rounding error would be NaN.)
function crownS(phi, t) {
  return Math.pow(Math.max(0, Math.sin(thetaAt(phi, t))), 2 / profileM(phi));
}
// Height of this point as a fraction of the crown height (0 = bottom edge, 1 = top).
function heightFrac(phi, t) {
  return Math.pow(Math.max(0, Math.cos(thetaAt(phi, t))), 2 / profileM(phi));
}
// Inverse of heightFrac along one azimuth: the t at which the crown reaches height fraction f.
function tAtHeight(phi, f) {
  let lo = 0, hi = 1;
  for (let i = 0; i < 30; i++) {
    const mid = (lo + hi) / 2;
    if (heightFrac(phi, mid) < f) lo = mid; else hi = mid;
  }
  return (lo + hi) / 2;
}
function crownPoint(phi, t, out, scale = 1) {
  const theta = thetaAt(phi, t), e = 2 / profileM(phi);
  const s = Math.pow(Math.max(0, Math.sin(theta)), e), h = Math.pow(Math.max(0, Math.cos(theta)), e);
  const [bx, bz] = baseXZ(phi);
  const x = bx * s * (1 - TAPER * h);
  const z = bz * s - LEAN * h * s * frontness(phi);
  const drop = FRONT_DROP * h * Math.pow(Math.max(0, z) / RZ, 1.5); // lowers only the front half
  return out.set(x * scale, (H * h + SHEAR * z * h - drop) * scale, z * scale);
}
H = findById(PROFILES, state.profile).h;
buildThetaTables();
// Brim: inner edge follows the crown from |phi| = BRIM_HALF (beside the
// temples) round the front. Outer edge is a broad "D" (a half superellipse):
// full width right from the ends, with a gently rounded front edge.
// v = 0 at the crown, 1 at the outer edge.
function brimPoint(phi, v, out, yOff = 0) {
  // Inner edge starts just inside the crown so there is no visible gap at the join.
  const [bx, bz] = baseXZ(phi);
  const ix = bx * 0.99, iz = bz * 0.99;
  const [ex, ez] = baseXZ(BRIM_HALF); // where the brim meets the crown at each end
  const halfW = ex * 0.99, z0 = ez * 0.99;
  const tipZ = RZ * 0.99 + BRIM_LEN;
  const th = (phi / BRIM_HALF) * (Math.PI / 2);
  const e = 2 / 3; // superellipse: squarer than a half circle
  const ox = halfW * spow(Math.sin(th), e);
  const oz = z0 + (tipZ - z0) * Math.pow(Math.max(0, Math.cos(th)), e);
  const x = ix + (ox - ix) * v;
  const z = iz + (oz - iz) * v;
  // Flat brims stay level; pre-curved brims bend down toward the sides.
  const reach = Math.max(0, z - z0) / (tipZ - z0);
  const y = state.brim === 'curved'
    ? -v * (0.05 + 0.3 * x * x) * (0.4 + 0.6 * reach)
    : -0.015 * v;
  // The inner edge tucks up under the crown, so there is no see-through slit between the crown and the brim.
  const tuck = 0.009 * Math.max(0, 1 - v / 0.04);
  return out.set(x, y + yOff - 0.005 + tuck, z);
}

// Builds an indexed grid. fn(u, v, outVec) fills the position and returns [uvU, uvV].
function gridGeometry(nu, nv, fn, flip = false) {
  const pos = [], uv = [], idx = [];
  const p = new THREE.Vector3();
  for (let j = 0; j <= nv; j++) {
    for (let i = 0; i <= nu; i++) {
      const r = fn(i / nu, j / nv, p);
      pos.push(p.x, p.y, p.z);
      uv.push(r[0], r[1]);
    }
  }
  const row = nu + 1;
  for (let j = 0; j < nv; j++) {
    for (let i = 0; i < nu; i++) {
      const a = j * row + i, b = a + 1, c = a + row, d = c + 1;
      if (flip) idx.push(a, d, b, a, c, d);
      else idx.push(a, b, d, a, d, c);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

// Whole crown; uv = (phi mapped to 0..1, t).
function crownGeometry(scale = 1) {
  return gridGeometry(240, 90, (u, v, p) => {
    const phi = -Math.PI + TAU * u;
    const tm = tMin(phi);
    const t = tm + (1 - tm) * v;
    crownPoint(phi, t, p, scale);
    return [u, t];
  });
}

// Offsets for the stitch rows along one seam: single, double or triple top-stitching.
function rowOffsets(gap) {
  const n = findById(SEAM_ROWS, state.seamRows).n;
  return n === 1 ? [0] : n === 2 ? [-gap, gap] : [-gap * 1.7, 0, gap * 1.7];
}

// Seam lines as [phi, t] polylines (each drawn as one to three top-stitch rows).
function seamPaths() {
  const paths = [];
  for (const sg of [1, -1]) {
    for (const off of rowOffsets(0.018)) {
      paths.push(range(0, 0.975, 50).map((t) => [sg * (SIDE_SEAM + off), t])); // seam in front of the rear panel
      const top = tAtHeight(sg * FRONT_SEAM, archHeight(FRONT_SEAM));
      paths.push(range(0, top, 30).map((t) => [sg * (FRONT_SEAM + off), t])); // front corner seam
    }
    for (const off of rowOffsets(0.01)) {
      paths.push(range(0, SIDE_SEAM, 60).map((a) => [sg * a, tAtHeight(sg * a, archHeight(a)) + off])); // front panel's top seam
    }
  }
  // Center seams: a fixed sideways offset (third value, in world units) keeps the
  // stitch rows parallel instead of pinching together at the button.
  for (const off of rowOffsets(0.014)) {
    paths.push(range(tAtHeight(0, archHeight(0)) + 0.01, 0.96, 30).map((t) => [0, t, off])); // center seam over the top
    paths.push(range(tMin(Math.PI) + 0.005, 0.96, 40).map((t) => [Math.PI, t, off])); // center back seam
  }
  // Where the brim meets the crown: rows running just above the brim, across the front.
  rowOffsets(0.014).forEach((_, i) => {
    paths.push(range(-BRIM_HALF * 0.97, BRIM_HALF * 0.97, 80).map((a) => [a, 0.03 + i * 0.028]));
  });
  return paths;
}

// Thread tube with a dashed alpha map so it reads as stitching. Thicker thread has longer stitches.
// Real-world sizes: 1 unit is about 10.7 cm, so a stitch is about 3 mm long and the thread under 1 mm thick.
function stitchGeometry(points, radius = 0.0034) {
  const size = findById(STITCH_SIZES, state.stitchSize).k;
  radius *= size;
  const curve = new THREE.CatmullRomCurve3(points);
  const segs = Math.max(48, Math.ceil(curve.getLength() / 0.0035)), RS = 6;
  const g = new THREE.TubeGeometry(curve, segs, radius, RS, false);
  const k = curve.getLength() / (0.027 * (0.6 + 0.4 * size));
  const uv = g.attributes.uv, pos = g.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * k);
  // Each stitch is a little plump thread, pinched thin where it dives into the fabric at both ends
  // (the visible part of each dash runs from 1/16 to 15/16 of a stitch, see dashTex).
  const c = new THREE.Vector3(), v = new THREE.Vector3();
  for (let i = 0; i <= segs; i++) {
    const phase = ((i / segs) * k) % 1, s = Math.min(1, Math.max(0, (phase - 0.0625) / 0.875));
    const f = 0.45 + 0.55 * Math.pow(Math.sin(Math.PI * s), 0.6);
    c.set(0, 0, 0);
    for (let j = 0; j < RS; j++) c.add(v.fromBufferAttribute(pos, i * (RS + 1) + j));
    c.divideScalar(RS);
    for (let j = 0; j <= RS; j++) {
      const n = i * (RS + 1) + j;
      v.fromBufferAttribute(pos, n).sub(c).multiplyScalar(f).add(c);
      pos.setXYZ(n, v.x, v.y, v.z);
    }
  }
  g.computeVertexNormals();
  return g;
}

// ---------------------------------------------------------------------------
// Textures
// ---------------------------------------------------------------------------
function canvasEl(w, h = w) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function fabricCanvas(pattern) {
  const S = 256, c = canvasEl(S), g = c.getContext('2d');
  g.fillStyle = '#808080';
  g.fillRect(0, 0, S, S);
  if (pattern === 'fine' || pattern === 'ripstop') {
    for (let y = 0; y < S; y += 4) {
      for (let x = 0; x < S; x += 4) {
        g.fillStyle = ((x + y) / 4) % 2 === 0 ? '#9c9c9c' : '#646464';
        g.fillRect(x, y, 4, 4);
      }
    }
    if (pattern === 'ripstop') {
      g.fillStyle = '#d0d0d0';
      for (let k = 0; k < S; k += 32) {
        g.fillRect(k, 0, 3, S);
        g.fillRect(0, k, S, 3);
      }
    }
  } else if (pattern === 'twill') {
    for (let k = -S; k < S * 2; k += 8) {
      g.strokeStyle = '#b4b4b4';
      g.lineWidth = 3;
      g.beginPath(); g.moveTo(k, 0); g.lineTo(k + S, S); g.stroke();
      g.strokeStyle = '#545454';
      g.lineWidth = 2;
      g.beginPath(); g.moveTo(k + 4, 0); g.lineTo(k + 4 + S, S); g.stroke();
    }
  } else if (pattern === 'cord') {
    for (let x = 0; x < S; x += 16) {
      const grad = g.createLinearGradient(x, 0, x + 16, 0);
      grad.addColorStop(0, '#2c2c2c');
      grad.addColorStop(0.5, '#d4d4d4');
      grad.addColorStop(1, '#2c2c2c');
      g.fillStyle = grad;
      g.fillRect(x, 0, 16, S);
    }
  }
  return c;
}

// One crown texture and one brim texture per fabric (different UV scales).
const fabricTex = {}, fabricImg = {}, fabricRough = {};
for (const f of FABRICS) {
  const img = (fabricImg[f.id] = fabricCanvas(f.pattern));
  const make = (ru, rv) => {
    const t = new THREE.CanvasTexture(img);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(ru, rv);
    t.anisotropy = maxAniso;
    return t;
  };
  fabricTex[f.id] = { crown: make(6.7 * f.dens, 1.7 * f.dens), brim: make(2.7 * f.dens, 0.78 * f.dens) };
  // Shine that follows the weave: raised threads (light in the bump map) are slightly glossier than the gaps.
  const rc = canvasEl(256), rg = rc.getContext('2d');
  rg.drawImage(img, 0, 0);
  const rd = rg.getImageData(0, 0, 256, 256);
  for (let i = 0; i < rd.data.length; i += 4) rd.data[i] = rd.data[i + 1] = rd.data[i + 2] = Math.max(0, Math.min(255, 232 - (rd.data[i] - 128) * 0.45));
  rg.putImageData(rd, 0, 0);
  const makeR = (ru, rv) => { const t = make(ru, rv); t.image = rc; return t; };
  fabricRough[f.id] = { crown: makeR(6.7 * f.dens, 1.7 * f.dens), brim: makeR(2.7 * f.dens, 0.78 * f.dens) };
}

// Panel colors are painted into a texture over the crown's (phi, t) uv space.
const COLOR_W = 2048, COLOR_H = 1024;
const colorCanvas = canvasEl(COLOR_W, COLOR_H);
const colorCtx = colorCanvas.getContext('2d');
const colorTex = new THREE.CanvasTexture(colorCanvas);
colorTex.colorSpace = THREE.SRGBColorSpace;
colorTex.anisotropy = maxAniso;
// Which panel each texel belongs to. Depends on crown height, so it is rebuilt when that changes.
const panelMap = new Uint8Array(COLOR_W * COLOR_H);
function rebuildPanelMap() {
  for (let x = 0; x < COLOR_W; x++) {
    const phi = -Math.PI + TAU * ((x + 0.5) / COLOR_W);
    const a = angDist(phi, 0), side = Math.sin(phi) >= 0 ? 'L' : 'R';
    const below = PANEL_IDS.indexOf(a > SIDE_SEAM ? 'B' + side : a > FRONT_SEAM ? 'S' + side : 'F');
    const above = PANEL_IDS.indexOf(a > SIDE_SEAM ? 'B' + side : 'U' + side);
    const tSeam = a > SIDE_SEAM ? 2 : tAtHeight(phi, archHeight(a));
    for (let y = 0; y < COLOR_H; y++) {
      panelMap[y * COLOR_W + x] = 1 - (y + 0.5) / COLOR_H > tSeam ? above : below;
    }
  }
  rebuildPanelShade();
}

// Real-cap shading baked into the panel colors: seams sink in (the fabric folds under the
// stitching), a crease where the crown meets the brim, and a slight unevenness in the dye.
const panelShade = new Float32Array(COLOR_W * COLOR_H);
const dyeNoise = (() => {
  // Two layers of smooth random noise (wraps around the cap), fixed seed so it never changes.
  let seed = 12345;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const layer = (gw, gh) => {
    const g = Float32Array.from({ length: gw * gh }, () => rnd() * 2 - 1);
    return (x, y) => {
      const fx = (x / COLOR_W) * gw, fy = (y / COLOR_H) * (gh - 1);
      const x0 = Math.floor(fx) % gw, x1 = (x0 + 1) % gw, y0 = Math.min(gh - 2, Math.floor(fy));
      const sx = fx - Math.floor(fx), sy = fy - y0;
      const ux = sx * sx * (3 - 2 * sx), uy = sy * sy * (3 - 2 * sy);
      const a = g[y0 * gw + x0] + (g[y0 * gw + x1] - g[y0 * gw + x0]) * ux;
      const b = g[(y0 + 1) * gw + x0] + (g[(y0 + 1) * gw + x1] - g[(y0 + 1) * gw + x0]) * ux;
      return a + (b - a) * uy;
    };
  };
  const big = layer(24, 10), small = layer(160, 70);
  const out = new Float32Array(COLOR_W * COLOR_H);
  for (let y = 0; y < COLOR_H; y++) for (let x = 0; x < COLOR_W; x++) out[y * COLOR_W + x] = big(x, y) * 0.03 + small(x, y) * 0.012;
  return out;
})();
function rebuildPanelShade() {
  const W = COLOR_W, Hc = COLOR_H, N = W * Hc, INF = 1e9;
  const d = new Float32Array(N).fill(INF);
  // Seam texels: any neighbor (wrapping around the back) is a different panel.
  for (let y = 0; y < Hc; y++) {
    for (let x = 0; x < W; x++) {
      const i = y * W + x, p = panelMap[i];
      if (panelMap[y * W + (x + 1) % W] !== p || panelMap[y * W + (x + W - 1) % W] !== p
        || (y > 0 && panelMap[i - W] !== p) || (y < Hc - 1 && panelMap[i + W] !== p)) d[i] = 0;
    }
  }
  // Distance to the nearest seam (two-pass chamfer). A step across is wider than a step up.
  const sx = 1.7, sd = Math.hypot(1.7, 1);
  for (let y = 0; y < Hc; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x;
    if (x > 0) d[i] = Math.min(d[i], d[i - 1] + sx);
    if (y > 0) {
      d[i] = Math.min(d[i], d[i - W] + 1);
      if (x > 0) d[i] = Math.min(d[i], d[i - W - 1] + sd);
      if (x < W - 1) d[i] = Math.min(d[i], d[i - W + 1] + sd);
    }
  }
  for (let y = Hc - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--) {
    const i = y * W + x;
    if (x < W - 1) d[i] = Math.min(d[i], d[i + 1] + sx);
    if (y < Hc - 1) {
      d[i] = Math.min(d[i], d[i + W] + 1);
      if (x < W - 1) d[i] = Math.min(d[i], d[i + W + 1] + sd);
      if (x > 0) d[i] = Math.min(d[i], d[i + W - 1] + sd);
    }
  }
  const hImg = seamHeightCtx.createImageData(W, Hc), tImg = tapeMaskCtx.createImageData(W, Hc);
  for (let x = 0; x < W; x++) {
    const tm = tMin(-Math.PI + TAU * ((x + 0.5) / W));
    for (let y = 0; y < Hc; y++) {
      const i = y * W + x, t = 1 - (y + 0.5) / Hc;
      const dist = d[i] * 0.0015; // texels to cap units
      const crease = Math.exp(-Math.max(0, t - tm) / 0.018);
      let k = 1 - 0.32 * Math.exp(-((dist / 0.0045) ** 2)) - 0.07 * Math.exp(-dist / 0.022);
      k *= 1 - 0.22 * crease; // crease along the bottom edge / brim join
      k *= 1 - 0.12 * Math.max(0, (t - 0.94) / 0.06); // gathered fabric under the button
      panelShade[i] = k * (1 + dyeNoise[i]);
      // Relief: the folded seam allowance makes a raised band between the stitch rows,
      // with a dip right at the seam and where the thread pulls the fabric down.
      const band = 1 / (1 + Math.exp((dist - 0.014) / 0.0025));
      let hgt = 0.55 + 0.22 * band - 0.4 * Math.exp(-((dist / 0.0025) ** 2)) - 0.18 * Math.exp(-(((dist - 0.0165) / 0.003) ** 2));
      hgt -= 0.3 * crease;
      const v = Math.max(0, Math.min(255, Math.round(hgt * 255)));
      hImg.data[i * 4] = hImg.data[i * 4 + 1] = hImg.data[i * 4 + 2] = v;
      hImg.data[i * 4 + 3] = 255;
      // Inside, a strip of tape covers each seam (about 2.9 cm wide).
      tImg.data[i * 4] = tImg.data[i * 4 + 1] = tImg.data[i * 4 + 2] = 255;
      tImg.data[i * 4 + 3] = dist < 0.0135 ? 255 : dist < 0.0145 ? 120 : 0;
    }
  }
  seamHeightCtx.putImageData(hImg, 0, 0);
  tapeMaskCtx.putImageData(tImg, 0, 0);
  buildCrownBump();
}

// Shading around the perforation holes (set by applyPerforation, null when there are none).
let perfRing = null;
// Smooth random grain for the cloth (fixed seed, so it never changes).
const grainCanvas = (() => {
  const S = 256, c = canvasEl(S), g = c.getContext('2d'), img = g.createImageData(S, S);
  let seed = 777;
  for (let i = 0; i < S * S; i++) {
    seed = (seed * 16807) % 2147483647;
    const v = 128 + ((seed / 2147483647) - 0.5) * 120;
    img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = v;
    img.data[i * 4 + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  return c;
})();

// Crown bump map: the seam relief plus the fabric's weave, in one big texture.
const seamHeightCanvas = canvasEl(COLOR_W, COLOR_H), seamHeightCtx = seamHeightCanvas.getContext('2d');
const tapeMaskCanvas = canvasEl(COLOR_W, COLOR_H), tapeMaskCtx = tapeMaskCanvas.getContext('2d');
const crownBumpCanvas = canvasEl(4096, 2048), crownBumpCtx = crownBumpCanvas.getContext('2d');
const crownBumpTex = new THREE.CanvasTexture(crownBumpCanvas);
crownBumpTex.anisotropy = maxAniso;
function buildCrownBump() {
  const f = findById(FABRICS, state.fabric), g = crownBumpCtx, W = 4096, Hc = 2048;
  g.globalAlpha = 1;
  g.imageSmoothingEnabled = true;
  g.drawImage(seamHeightCanvas, 0, 0, W, Hc);
  // Same weave scale as before: 6.7 x 1.7 tiles per fabric density.
  const pat = g.createPattern(fabricImg[f.id], 'repeat');
  pat.setTransform(new DOMMatrix().scale(W / (6.7 * f.dens) / 256, Hc / (1.7 * f.dens) / 256));
  g.globalAlpha = Math.min(0.5, 0.18 * f.bump + 0.12);
  g.fillStyle = pat;
  g.fillRect(0, 0, W, Hc);
  // A soft, uneven grain big enough to see, so the cloth isn't perfectly smooth like plastic.
  const grain = g.createPattern(grainCanvas, 'repeat');
  grain.setTransform(new DOMMatrix().scale(4, 4));
  g.globalAlpha = 0.16;
  g.fillStyle = grain;
  g.fillRect(0, 0, W, Hc);
  g.globalAlpha = 1;
  crownBumpTex.needsUpdate = true;
}
rebuildPanelMap();
const colorImage = colorCtx.createImageData(COLOR_W, COLOR_H);

// One seamless 512px tile per pattern, drawn once with a fixed seed. Each tile pixel is about 0.55 mm of fabric,
// so a tile is about 28 cm: big enough that the repeat isn't obvious on the cap.
const PAT_S = 512;
const PAT_PX_MM = 0.566; // exactly 2 crown pixels, so the pattern meets itself where the crown texture wraps
const PATTERN_DETAIL = 1;
const patternTiles = {};

// Real photos for the photo camos (assets/camo): sheets of photographed leaves with each leaf's spot on the sheet
// [x, y, w, h], plus a forest floor and two barks. All CC0 from ambientCG (free to use, also on products for sale;
// see assets/camo/LICENSE.txt). Loaded only when a photo camo is first drawn.
const CAMO_PHOTO = {
  sheets: {
    'leaves-beech': [[24, 4, 128, 164], [368, 4, 120, 164], [368, 172, 116, 168], [24, 176, 120, 160], [196, 180, 120, 160], [24, 344, 120, 164], [196, 344, 120, 164], [364, 344, 120, 164]],
    'leaves-dry': [[8, 24, 120, 72], [264, 28, 116, 80], [388, 28, 116, 76], [132, 32, 124, 72], [8, 152, 120, 72], [260, 284, 124, 68], [128, 288, 128, 64], [12, 292, 112, 60], [392, 292, 108, 60], [144, 416, 100, 60], [264, 416, 120, 60], [8, 420, 112, 60], [388, 420, 120, 60]],
    'leaves-long': [[52, 16, 96, 220], [208, 20, 96, 220], [380, 24, 84, 208], [364, 268, 100, 220], [32, 272, 100, 224], [212, 276, 92, 220]],
    'leaves-maple': [[20, 20, 136, 132], [180, 24, 152, 136], [360, 24, 136, 124], [356, 176, 148, 160], [180, 180, 156, 152], [36, 188, 116, 140], [8, 348, 156, 160], [212, 364, 116, 120], [388, 376, 100, 100]],
  },
  files: ['leaves-beech.png', 'leaves-dry.png', 'leaves-long.png', 'leaves-maple.png', 'floor-dry.jpg', 'bark-grey.jpg', 'bark-moss.jpg'],
  img: {},
  shades: {},
  ready: false,
  loading: null,
};
function loadCamoPhotos() {
  if (CAMO_PHOTO.loading) return CAMO_PHOTO.loading;
  CAMO_PHOTO.loading = Promise.all(CAMO_PHOTO.files.map((f) => new Promise((resolve, reject) => {
    const im = new Image();
    im.onload = () => resolve([f.split('.')[0], im]);
    im.onerror = reject;
    im.src = `${ASSET_BASE}camo/${f}`;
  }))).then((list) => {
    for (const [k, im] of list) CAMO_PHOTO.img[k] = im;
    CAMO_PHOTO.ready = true;
    // Redraw the photo camos with the real photos.
    for (const p of PATTERNS) if (p.photo) resetPattern(p.id);
    applyColors();
    render();
  }, () => { /* photos missing: keep the drawn leaves */ });
  return CAMO_PHOTO.loading;
}
// The photo of a 'photo' pattern, or null while it loads (it loads the first time it's asked for).
const photoImgs = {};
function photoPattern(p) {
  const im = photoImgs[p.src];
  if (im) return im.complete && im.naturalWidth ? im : null;
  const n = (photoImgs[p.src] = new Image());
  n.onload = () => { resetPattern(p.id); applyColors(); render(); };
  n.src = `${ASSET_BASE}camo/${p.src}`;
  return null;
}
// A leaf sheet in one of three lightings (0 = as photographed, 1 and 2 = in deeper shade), so leaves vary like in a photo.
function camoSheetShade(name, level) {
  const key = `${name}-${level}`;
  if (!CAMO_PHOTO.shades[key]) {
    const im = CAMO_PHOTO.img[name], c = canvasEl(im.naturalWidth, im.naturalHeight), x = c.getContext('2d');
    x.drawImage(im, 0, 0);
    if (level) {
      x.globalCompositeOperation = 'source-atop';
      x.fillStyle = `rgba(15,12,6,${level * 0.22})`;
      x.fillRect(0, 0, c.width, c.height);
    }
    CAMO_PHOTO.shades[key] = c;
  }
  return CAMO_PHOTO.shades[key];
}

// Smooth random "cloud" noise that repeats exactly every tile. cx, cy = cells across and down
// (fewer = bigger shapes; cx < cy stretches shapes sideways). Each extra octave adds finer, ragged detail.
function noiseField(rnd, cx, cy, octaves, gain = 0.5) {
  const N = PAT_S, out = new Float32Array(N * N);
  let amp = 1, total = 0;
  for (let o = 0; o < octaves; o++) {
    const gx = cx << o, gy = cy << o, lat = new Float32Array(gx * gy);
    for (let i = 0; i < lat.length; i++) lat[i] = rnd();
    for (let y = 0; y < N; y++) {
      const fy = (y / N) * gy, y0 = Math.floor(fy), ty = fy - y0, sy = ty * ty * (3 - 2 * ty);
      const r0 = (y0 % gy) * gx, r1 = ((y0 + 1) % gy) * gx;
      for (let x = 0; x < N; x++) {
        const fx = (x / N) * gx, x0 = Math.floor(fx), tx = fx - x0, sx = tx * tx * (3 - 2 * tx);
        const c0 = x0 % gx, c1 = (x0 + 1) % gx;
        const a = lat[r0 + c0] + (lat[r0 + c1] - lat[r0 + c0]) * sx;
        const b = lat[r1 + c0] + (lat[r1 + c1] - lat[r1 + c0]) * sx;
        out[y * N + x] += amp * (a + (b - a) * sy);
      }
    }
    total += amp;
    amp *= gain;
  }
  for (let i = 0; i < out.length; i++) out[i] /= total;
  return out;
}
// The noise value above which the given share of the tile lies (so each camo color covers a set amount).
function coverLevel(field, cover) {
  const s = [];
  for (let i = 0; i < field.length; i += 61) s.push(field[i]);
  s.sort((a, b) => a - b);
  return s[Math.min(s.length - 1, Math.floor((1 - cover) * s.length))];
}

function patternTile(p) {
  if (patternTiles[p.id]) return patternTiles[p.id];
  // NP = the tile's real pixel size. PATTERN_DETAIL 2 would draw at twice the detail (0.28 mm pixels), but that was
  // too slow on an older laptop (2026-12-12), so it's 1; drawing still works in 512-unit tile space (N).
  const N = PAT_S, NP = PAT_S * PATTERN_DETAIL, c = canvasEl(NP), g = c.getContext('2d');
  if (NP !== N) g.scale(NP / N, NP / N);
  // putImageData ignores the scale, so a 512 image goes through a small canvas and is drawn scaled up.
  const putTile = (im) => { const t = canvasEl(N); t.getContext('2d').putImageData(im, 0, 0); g.drawImage(t, 0, 0, N, N); };
  let seed = 4242 + p.id.length * 97;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const hexRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const col = new Float32Array(NP * NP * 3); // working colors, 0-255
  const set = (i, cc) => { col[i * 3] = cc[0]; col[i * 3 + 1] = cc[1]; col[i * 3 + 2] = cc[2]; };
  const blend = (i, cc, t) => { for (let k = 0; k < 3; k++) col[i * 3 + k] += (cc[k] - col[i * 3 + k]) * t; };
  // How strongly to show the cloth: printed patterns get a light weave, woven ones carry their own.
  let weave = 0.45;

  if (p.kind === 'image') {
    // The picture, repeated in a grid like a printed pattern fabric.
    // Photos fill each square; logos with a see-through background are shown whole, with a little space round them.
    const n = p.repeat, s = N / n, iw = p.img.naturalWidth, ih = p.img.naturalHeight;
    const k = hasTransparency(p.img) ? Math.min(s / iw, s / ih) * 0.88 : Math.max(s / iw, s / ih);
    g.fillStyle = '#fff';
    g.fillRect(0, 0, N, N);
    g.imageSmoothingQuality = 'high';
    for (let yi = 0; yi < n; yi++) for (let xi = 0; xi < n; xi++) {
      g.save();
      g.beginPath();
      g.rect(xi * s, yi * s, s, s);
      g.clip();
      g.drawImage(p.img, xi * s + (s - iw * k) / 2, yi * s + (s - ih * k) / 2, iw * k, ih * k);
      g.restore();
    }
    const d = g.getImageData(0, 0, N, N).data;
    for (let i = 0; i < N * N; i++) set(i, [d[i * 4], d[i * 4 + 1], d[i * 4 + 2]]);
    weave = 0.3;
  } else if (p.kind === 'photo') {
    // A real seamless nature photo, repeated. Until it has loaded, the tile is its plain overall color
    // (and isn't kept), then the hat is redrawn with the photo.
    const im = photoPattern(p);
    if (!im) {
      const t = canvasEl(N), x = t.getContext('2d');
      x.fillStyle = p.hex;
      x.fillRect(0, 0, N, N);
      return t;
    }
    const s = N / p.repeat;
    g.imageSmoothingQuality = 'high';
    for (let yi = 0; yi < p.repeat; yi++) for (let xi = 0; xi < p.repeat; xi++) g.drawImage(im, xi * s, yi * s, s, s);
    const d = g.getImageData(0, 0, N, N).data;
    for (let i = 0; i < N * N; i++) set(i, [d[i * 4], d[i * 4 + 1], d[i * 4 + 2]]);
    weave = 0.35;
  } else if (p.kind === 'camo') {
    // Printed camo: each color is a layer of large, ragged, sideways-stretched shapes that overlap the one below,
    // so almost no plain background is left, like real woodland and desert prints.
    const base = hexRgb(p.base);
    for (let i = 0; i < N * N; i++) set(i, base);
    p.layers.forEach((hex, li) => {
      const [cx, cy, oct, cover] = p.shapes[li];
      const f = noiseField(rnd, cx, cy, oct, 0.55), lv = coverLevel(f, cover), cc = hexRgb(hex), e = 0.006;
      if (p.pixel) {
        // Digital camo: the same shapes, but built from square blocks with hard edges.
        const b = p.pixel;
        for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
          const j = (Math.floor(y / b) * b + (b >> 1)) * N + Math.floor(x / b) * b + (b >> 1);
          if (f[j] > lv) set(y * N + x, cc);
        }
        return;
      }
      for (let i = 0; i < N * N; i++) {
        const t = (f[i] - lv + e) / (2 * e); // a soft one-pixel edge, like ink on cloth
        if (t > 0) blend(i, cc, Math.min(1, t));
      }
    });
  } else if (p.kind === 'tree' || p.kind === 'grass' || p.kind === 'mountain' || p.kind === 'branch') {
    // Photo-style hunting camo, painted in layers like the real thing: a soft out-of-focus forest at the back,
    // sharp bark, branches and leaves (or grass blades) on top, each casting a small shadow for depth.
    // Every piece is placed first, then drawn 9 times shifted by a tile, so the tile repeats with no seam.
    const C = p.colors, pick = (a) => a[Math.floor(rnd() * a.length)], R = (a, b) => a + rnd() * (b - a);
    // Pieces that know their size (f.x, f.y, f.r) are only drawn where a copy reaches into the tile.
    const wrapDraw = (ctx, size, ops) => {
      for (const ox of [-size, 0, size]) for (const oy of [-size, 0, size]) {
        ctx.save();
        ctx.translate(ox, oy);
        for (const f of ops) {
          if (f.r && (f.x + ox + f.r < 0 || f.x + ox - f.r > size || f.y + oy + f.r < 0 || f.y + oy - f.r > size)) continue;
          f(ctx);
        }
        ctx.restore();
      }
    };
    // Depth like a photo: a layer drawn at a fraction k of full size and scaled up comes out soft (out of focus).
    // Pieces cast no shadows of their own (blurring each one is very slow); instead the finished layer casts one
    // soft shadow onto what's below, drawn for the 9 tile copies so it wraps at the edges. wash then dims everything
    // so far, pushing it back behind the next, nearer layer.
    let LK = NP / N; // the scale of the layer being drawn
    const drawLayer = (k, lops, wash = 0, shade = 0.45) => {
      const cv = canvasEl(Math.round(NP * k)), cx = cv.getContext('2d');
      cx.scale(k * NP / N, k * NP / N);
      LK = k * NP / N;
      wrapDraw(cx, N, lops);
      LK = NP / N;
      g.imageSmoothingEnabled = true;
      // The shadow: the layer's outline, nudged down-right, drawn tiny and stretched back up (stretching blurs it).
      const SH = N / 4, sh = canvasEl(SH), sx = sh.getContext('2d');
      for (const ox of [-SH, 0, SH]) for (const oy of [-SH, 0, SH]) sx.drawImage(cv, ox + 0.9, oy + 1.2, SH, SH);
      sx.globalCompositeOperation = 'source-in';
      sx.fillStyle = `rgba(0,0,0,${shade})`;
      sx.fillRect(0, 0, SH, SH);
      g.drawImage(sh, 0, 0, N, N);
      g.drawImage(cv, 0, 0, N, N);
      if (wash) { g.fillStyle = `rgba(22,18,12,${wash})`; g.fillRect(0, 0, N, N); }
    };
    const depthLayer = (k, build, wash = 0) => {
      const start = ops.length;
      build();
      drawLayer(k, ops.splice(start), wash);
    };
    if (p.kind === 'mountain') {
      // 1. Mountain rock: a bumpy surface lit from the top left (so it has real 3D relief), in warm and cool greys,
      // with dark cracks, granite speckle and pale lichen patches.
      const H = noiseField(rnd, 4, 4, 6, 0.52), tone = noiseField(rnd, 3, 3, 3, 0.5), crack = noiseField(rnd, 5, 5, 4, 0.5), deep = noiseField(rnd, 3, 4, 4, 0.5);
      const lich = noiseField(rnd, 9, 9, 5, 0.6), lichLv = coverLevel(lich, p.colors.lichenCover), crustLv = coverLevel(lich, 0.9), crust = hexRgb(C.crust);
      const dark = hexRgb(C.rockDark), light = hexRgb(C.rockLight), warm = hexRgb(C.rockWarm), cool = hexRgb(C.rockCool), lichen = hexRgb(C.lichen);
      const img = g.createImageData(N, N);
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const i = y * N + x;
        const gx = H[y * N + ((x + 1) % N)] - H[y * N + ((x + N - 1) % N)], gy = H[((y + 1) % N) * N + x] - H[((y + N - 1) % N) * N + x];
        const lit = Math.max(0, Math.min(1, 0.5 - (gx + gy) * 22 + (H[i] - 0.5) * 0.9)) * (deep[i] < 0.42 ? 0.45 + (deep[i] - 0.3) * 2 : 1); // big shadowed hollows
        const tc = warm.map((v, ch) => v + (cool[ch] - v) * tone[i]);
        let c = lit < 0.5 ? dark.map((v, ch) => v + (tc[ch] - v) * lit * 2) : tc.map((v, ch) => v + (light[ch] - v) * (lit - 0.5) * 2);
        if (Math.abs(crack[i] - 0.5) < 0.008) c = c.map((v, ch) => v * 0.35 + dark[ch] * 0.2); // cracks
        const r = rnd();
        if (r < 0.06) c = c.map((v) => v * 0.7); else if (r > 0.96) c = c.map((v) => Math.min(255, v * 1.18)); // granite speckle
        if (lich[i] > lichLv && rnd() < 0.85) c = c.map((v, ch) => v + (lichen[ch] - v) * 0.55);
        else if (lich[i] < crustLv && rnd() < 0.7) c = c.map((v, ch) => v + (crust[ch] - v) * 0.6); // pale lichen crust
        img.data[i * 4] = c[0];
        img.data[i * 4 + 1] = c[1];
        img.data[i * 4 + 2] = c[2];
        img.data[i * 4 + 3] = 255;
      }
      putTile(img);
    } else {
    // 1. Far background: soft light-and-shadow made from smooth noise (darkest to lightest of the far colors),
    // then far trunks or grass drawn small and scaled up so they come out out-of-focus.
    const lum = (c) => c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11;
    const farC = C.far.map(hexRgb).sort((a, b) => lum(a) - lum(b));
    const bgN = p.kind === 'branch' ? noiseField(rnd, 5, 5, 6, 0.6) : noiseField(rnd, 4, p.kind === 'tree' ? 3 : 6, 4, 0.5), bgImg = g.createImageData(N, N);
    for (let i = 0; i < N * N; i++) {
      const t = Math.max(0, Math.min(0.999, (bgN[i] - 0.3) / 0.4)) * (farC.length - 1), k0 = Math.floor(t), f = t - k0;
      for (let ch = 0; ch < 3; ch++) bgImg.data[i * 4 + ch] = farC[k0][ch] + (farC[k0 + 1][ch] - farC[k0][ch]) * f;
      bgImg.data[i * 4 + 3] = 255;
    }
    putTile(bgImg);
    const S4 = N / 4, far = canvasEl(S4), fg = far.getContext('2d'), farOps = [];
    if (p.kind === 'tree') {
      for (let k = 0; k < 5; k++) {
        const x = R(0, S4), w = R(4, 11), c = pick(C.far);
        farOps.push((ctx) => { ctx.fillStyle = c; ctx.fillRect(x, 0, w, S4); });
      }
    } else if (p.kind === 'grass') {
      for (let k = 0; k < 140; k++) {
        const x = R(0, S4), y = R(0, S4), h = R(10, 30), bend = R(-6, 6), c = pick(C.far);
        farOps.push((ctx) => { ctx.strokeStyle = c; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x, y - h / 2, x + bend, y - h); ctx.stroke(); });
      }
    }
    wrapDraw(fg, S4, farOps);
    g.imageSmoothingEnabled = true;
    g.drawImage(far, 0, 0, N, N);
    }

    const ops = [];
    const shadow = (ctx, on) => {
      ctx.shadowColor = 'transparent'; // shadows are cast per layer (drawLayer), not per piece
      ctx.shadowBlur = on ? 5 * LK : 0;
      ctx.shadowOffsetX = on ? 2.5 * LK : 0;
      ctx.shadowOffsetY = on ? 3 * LK : 0;
    };
    const rgbStr = (cc, a = 1) => `rgba(${cc[0] | 0},${cc[1] | 0},${cc[2] | 0},${a})`;
    const mixC = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
    // A leaf, drawn like a real one: an oak (rounded lobes), beech (fine teeth) or willow (long and narrow) outline
    // on a slightly bent midrib, with a stem; its color fades from the stem to a drier tip, the edges are darker,
    // one half is folded away from the light, and it has a midrib, side veins, a few blemishes and a soft shadow.
    const leaf = (x, y, ang, len, c) => {
      const type = rnd(), oak = type < 0.35, narrow = type > 0.82;
      const W = len * (oak ? R(0.3, 0.4) : narrow ? R(0.12, 0.18) : R(0.22, 0.32));
      const bend = R(-0.1, 0.1) * len, asym = R(0.85, 1.15), lobes = 3 + Math.floor(rnd() * 3), teeth = oak || narrow ? 0 : R(0.025, 0.05);
      const n = 40, top = [], bot = [], mid = [];
      for (let k = 0; k <= n; k++) {
        const t = k / n, X = -len / 2 + len * t, cy = bend * Math.sin(Math.PI * t);
        const env = W * Math.pow(Math.sin(Math.PI * Math.min(1, t * 1.04)), narrow ? 0.9 : 0.7) * (1 - 0.25 * t);
        let wt = env, wb = env;
        if (oak) {
          wt *= 0.55 + 0.45 * Math.pow(Math.abs(Math.sin(Math.PI * t * lobes)), 0.5);
          wb *= 0.55 + 0.45 * Math.pow(Math.abs(Math.sin(Math.PI * (t * lobes + 0.5))), 0.5);
        }
        if (teeth) { const s = k % 2 ? 1 + teeth : 1 - teeth; wt *= s; wb *= s; }
        top.push([X, cy - wt * asym]);
        bot.push([X, cy + wb / asym]);
        mid.push([X, cy]);
      }
      const shade = R(0.82, 1.1), base = hexRgb(c).map((v) => v * shade);
      const tip = mixC(base, rnd() < 0.55 ? [196, 162, 98] : base.map((v) => v * 0.55), R(0.2, 0.55));
      const edge = mixC(base, [62, 40, 22], R(0.35, 0.6)), fold = rnd() < 0.5 ? top : bot, foldDark = R(0.06, 0.3);
      const spots = Array.from({ length: Math.floor(R(0, 4)) }, () => [R(-0.35, 0.35) * len, R(-0.4, 0.4) * W, R(0.03, 0.08) * len, R(0.1, 0.3)]);
      const veins = narrow ? 0 : Math.max(4, Math.min(8, Math.round(len / 9))), pet = len * R(0.1, 0.2), petA = R(-0.4, 0.4);
      const op = (ctx) => {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(ang);
        const path = new Path2D();
        top.forEach(([px, py], k) => (k ? path.lineTo(px, py) : path.moveTo(px, py)));
        for (let k = bot.length - 1; k >= 0; k--) path.lineTo(bot[k][0], bot[k][1]);
        path.closePath();
        ctx.lineCap = 'round';
        ctx.strokeStyle = rgbStr(edge);
        ctx.lineWidth = Math.max(1, len * 0.03);
        ctx.beginPath();
        ctx.moveTo(-len / 2 + 1, 0);
        ctx.lineTo(-len / 2 - pet, Math.sin(petA) * pet);
        ctx.stroke();
        // Soft shadow on whatever is underneath (sized for the layer, since shadows ignore scaling).
        ctx.shadowColor = 'transparent';
        ctx.shadowBlur = len * 0.14 * LK;
        ctx.shadowOffsetX = len * 0.05 * LK;
        ctx.shadowOffsetY = len * 0.08 * LK;
        const lg = ctx.createLinearGradient(-len / 2, 0, len / 2, 0);
        lg.addColorStop(0, rgbStr(base));
        lg.addColorStop(0.55, rgbStr(mixC(base, tip, 0.35)));
        lg.addColorStop(1, rgbStr(tip));
        ctx.fillStyle = lg;
        ctx.fill(path);
        shadow(ctx, false);
        ctx.save();
        ctx.clip(path);
        // The folded half turned away from the light.
        ctx.beginPath();
        mid.forEach(([px, py], k) => (k ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
        for (let k = fold.length - 1; k >= 0; k--) ctx.lineTo(fold[k][0], fold[k][1]);
        ctx.fillStyle = `rgba(0,0,0,${foldDark})`;
        ctx.fill();
        // Darker, drier edges.
        ctx.strokeStyle = rgbStr(edge, 0.4);
        ctx.lineWidth = W * 0.45;
        ctx.stroke(path);
        for (const [sx, sy, sr, sa] of spots) {
          ctx.fillStyle = rgbStr(edge, sa);
          ctx.beginPath();
          ctx.ellipse(sx, sy, sr, sr * 0.7, 0, 0, TAU);
          ctx.fill();
        }
        // Side veins running forward from the midrib to the edge, each with a light line beside it.
        for (let v = 1; v <= veins; v++) {
          const k0 = Math.round(n * (0.1 + (0.78 * v) / (veins + 1))), k1 = Math.min(n, k0 + 5);
          for (const [dy, col] of [[0, 'rgba(0,0,0,0.2)'], [-0.7, 'rgba(255,248,220,0.14)']]) {
            ctx.strokeStyle = col;
            ctx.lineWidth = Math.max(0.6, len * 0.011);
            ctx.beginPath();
            for (const side of [top, bot]) {
              ctx.moveTo(mid[k0][0], mid[k0][1] + dy);
              ctx.quadraticCurveTo(mid[k1][0], mid[k1][1] + dy, side[k1][0] * 0.98, side[k1][1] * 0.92 + dy);
            }
            ctx.stroke();
          }
        }
        // Midrib: a pale raised line with a dark groove beside it.
        for (const [dy, col, w] of [[0.8, 'rgba(0,0,0,0.25)', 0.018], [0, rgbStr(mixC(base, [235, 222, 180], 0.25), 0.45), 0.016]]) {
          ctx.strokeStyle = col;
          ctx.lineWidth = Math.max(0.8, len * w);
          ctx.beginPath();
          mid.slice(0, n - 3).forEach(([px, py], k) => (k ? ctx.lineTo(px, py + dy) : ctx.moveTo(px, py + dy)));
          ctx.stroke();
        }
        ctx.restore();
        ctx.strokeStyle = 'rgba(0,0,0,0.3)';
        ctx.lineWidth = 0.6;
        ctx.stroke(path);
        ctx.restore();
      };
      Object.assign(op, { x, y, r: len * 0.75 });
      ops.push(op);
    };
    if (p.kind === 'tree') {
      // Real photographed leaves, bark and forest floor once they've loaded (see loadCamoPhotos);
      // until then the drawn leaves stand in, and the tile is redrawn when the photos arrive.
      const ph = p.photo && CAMO_PHOTO.ready ? p.photo : null;
      if (p.photo && !CAMO_PHOTO.ready) loadCamoPhotos();
      const dens = ph?.density ?? 1;
      const sheetPick = ph ? ph.leaves.flatMap(([name, w]) => Array(w).fill(name)) : [];
      const tLeaf = (x, y, ang, len, c) => {
        if (!ph) return p.photo ? undefined : leaf(x, y, ang, len, c);
        const name = pick(sheetPick), rects = CAMO_PHOTO.sheets[name], rc = rects[Math.floor(rnd() * rects.length)];
        const img = camoSheetShade(name, Math.floor(rnd() * 3)), flip = rnd() < 0.5 ? -1 : 1, L = len * 1.3;
        const s = L / Math.max(rc[2], rc[3]), w = rc[2] * s, h = rc[3] * s;
        const op = (ctx) => {
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(ang);
          ctx.scale(flip, 1);
          ctx.shadowColor = 'transparent';
          ctx.shadowBlur = L * 0.12 * LK;
          ctx.shadowOffsetX = L * 0.05 * LK;
          ctx.shadowOffsetY = L * 0.08 * LK;
          ctx.drawImage(img, rc[0], rc[1], rc[2], rc[3], -w / 2, -h / 2, w, h);
          ctx.restore();
        };
        Object.assign(op, { x, y, r: L * 0.75 });
        ops.push(op);
      };
      // Bark: the bark photo (scaled to about real size) or the drawn bark.
      const barkFill = (ctx) => {
        if (!ph) return ctx.createPattern(bark, 'repeat');
        const pat = ctx.createPattern(CAMO_PHOTO.img[ph.bark], 'repeat');
        pat.setTransform(new DOMMatrix().scale(0.45));
        return pat;
      };
      // Forest floor photo behind everything, a little soft and dark, like the shaded ground in a photo.
      if (ph?.floor) {
        const fl = canvasEl(N / 2);
        fl.getContext('2d').drawImage(CAMO_PHOTO.img[ph.floor], 0, 0, N / 2, N / 2);
        g.drawImage(fl, 0, 0, N, N);
        g.fillStyle = 'rgba(20,16,10,0.25)';
        g.fillRect(0, 0, N, N);
      }
      // 2. Two sharp tree trunks. The bark is long, uneven ridges and deep furrows (noise stretched up and down),
      // the trunk edges wander a little, and the trunk is lit on one side and rounds into shadow on the other.
      const barkN = noiseField(rnd, 36, 3, 4, 0.6), dk = hexRgb(C.barkDark), md = hexRgb(C.bark), lt = hexRgb(C.barkLight);
      const bark = canvasEl(N), bImg = bark.getContext('2d').createImageData(N, N);
      for (let i = 0; i < N * N; i++) {
        const v = barkN[i], a = v < 0.42 ? 0 : v < 0.5 ? (v - 0.42) / 0.08 : 1, b = Math.max(0, Math.min(1, (v - 0.5) / 0.22));
        for (let ch = 0; ch < 3; ch++) bImg.data[i * 4 + ch] = a < 1 ? dk[ch] + (md[ch] - dk[ch]) * a : md[ch] + (lt[ch] - md[ch]) * b;
        bImg.data[i * 4 + 3] = 255;
      }
      bark.getContext('2d').putImageData(bImg, 0, 0);
      const trunks = () => { for (let t = 0; t < 2; t++) {
        const x = R(0, N), w = R(90, 150), edgeL = [], edgeR = [];
        for (let y = 0; y <= N; y += 16) {
          const wob = Math.sin((y / N) * TAU * 2 + t * 3) * 4; // repeats every tile, so the trunk joins up
          edgeL.push([x + wob + R(-1.5, 1.5), y]);
          edgeR.push([x + w + wob * 0.7 + R(-1.5, 1.5), y]);
        }
        edgeL[edgeL.length - 1][0] = edgeL[0][0];
        edgeR[edgeR.length - 1][0] = edgeR[0][0];
        ops.push((ctx) => {
          ctx.beginPath();
          edgeL.forEach(([ex, ey], k) => (k ? ctx.lineTo(ex, ey) : ctx.moveTo(ex, ey)));
          for (let k = edgeR.length - 1; k >= 0; k--) ctx.lineTo(edgeR[k][0], edgeR[k][1]);
          ctx.closePath();
          shadow(ctx, true);
          ctx.shadowBlur = 10;
          ctx.shadowOffsetX = 6;
          ctx.fillStyle = barkFill(ctx);
          ctx.fill();
          shadow(ctx, false);
          const gr = ctx.createLinearGradient(x, 0, x + w, 0);
          gr.addColorStop(0, 'rgba(255,255,255,0.12)');
          gr.addColorStop(0.3, 'rgba(255,255,255,0.05)');
          gr.addColorStop(0.7, 'rgba(0,0,0,0.12)');
          gr.addColorStop(1, 'rgba(0,0,0,0.45)');
          ctx.fillStyle = gr;
          ctx.fill();
        });
      } };
      // 3. Branches that fork, with leaves along them and at the tips.
      const branch = (x, y, ang, len, wid, depth) => {
        const x2 = x + Math.cos(ang) * len, y2 = y + Math.sin(ang) * len, bend = R(-0.25, 0.25) * len, c = C.branch;
        const mx = (x + x2) / 2 - Math.sin(ang) * bend, my = (y + y2) / 2 + Math.cos(ang) * bend;
        ops.push((ctx) => {
          shadow(ctx, true);
          ctx.strokeStyle = c;
          ctx.lineCap = 'round';
          ctx.lineWidth = wid;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.quadraticCurveTo(mx, my, x2, y2);
          ctx.stroke();
          shadow(ctx, false);
        });
        if (depth === 0) {
          for (let k = 0; k < 3; k++) tLeaf(x2 + R(-10, 10), y2 + R(-10, 10), ang + R(-1.2, 1.2), R(34, 62), pick(C.leaves));
          return;
        }
        for (let k = 0; k < 2; k++) branch(x2, y2, ang + (k ? 1 : -1) * R(0.3, 0.8), len * R(0.55, 0.75), wid * 0.62, depth - 1);
        if (rnd() < 0.6) tLeaf(mx, my, ang + R(-1.5, 1.5), R(30, 55), pick(C.leaves));
      };
      // Far back: many small, blurry leaves and twigs, then dimmed.
      depthLayer(0.25, () => {
        for (let b = 0; b < 6; b++) branch(R(0, N), R(0, N), R(-Math.PI, Math.PI), R(40, 80), R(4, 7), 1);
        for (let k = 0; k < 320 * dens; k++) tLeaf(R(0, N), R(0, N), R(0, TAU), R(22, 46), pick(C.leaves));
      }, 0.26);
      // The tree trunks, behind the nearer leaves.
      depthLayer(1, trunks, 0.05);
      // Middle: slightly soft branches and leaves.
      depthLayer(0.5, () => {
        for (let b = 0; b < 3; b++) branch(R(0, N), R(0, N), R(-Math.PI, Math.PI), R(60, 100), R(5, 9), 2);
        for (let k = 0; k < 150 * dens; k++) tLeaf(R(0, N), R(0, N), R(0, TAU), R(26, 56), pick(C.leaves));
      }, 0.1);
      // Front: sharp forked branches and loose leaves.
      for (let b = 0; b < 4; b++) branch(R(0, N), R(0, N), R(-Math.PI, Math.PI), R(70, 120), R(6, 11), 3);
      for (let k = 0; k < 60 * dens; k++) tLeaf(R(0, N), R(0, N), R(0, TAU), R(30, 68), pick(C.leaves));
    } else if (p.kind === 'mountain') {
      // 2. Clumps of dry mountain grass fanning out from a point.
      const grassClump = () => {
        const x = R(0, N), y = R(0, N), blades = [];
        for (let b = 0; b < 14; b++) blades.push([R(-1.1, 1.1) - Math.PI / 2, R(30, 80), R(-12, 12), pick(C.grass), R(1, 2.2)]);
        ops.push((ctx) => {
          shadow(ctx, true);
          ctx.lineCap = 'round';
          for (const [a, len, bend, c, lw] of blades) {
            ctx.strokeStyle = c;
            ctx.lineWidth = lw;
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.quadraticCurveTo(x + Math.cos(a) * len * 0.5 + bend, y + Math.sin(a) * len * 0.5, x + Math.cos(a) * len + bend * 1.5, y + Math.sin(a) * len);
            ctx.stroke();
          }
          shadow(ctx, false);
        });
      };
      // 3. Pine and fir twigs: a thin stem with short needles on both sides, a few side shoots.
      const twig = (x, y, ang, len, depth) => {
        const c = pick(C.needles), stemC = C.stem, needles = [];
        for (let s = 4; s < len; s += 3.2) needles.push([s, R(0.7, 1.1), R(7, 15) * (1 - (s / len) * 0.4)]);
        const shoots = depth ? Array.from({ length: 2 + Math.floor(rnd() * 2) }, () => [R(0.25, 0.75), rnd() < 0.5 ? -1 : 1]) : [];
        ops.push((ctx) => {
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(ang);
          shadow(ctx, true);
          ctx.lineCap = 'round';
          ctx.strokeStyle = stemC;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(len, 0);
          ctx.stroke();
          ctx.strokeStyle = c;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          for (const [s, a, nl] of needles) {
            ctx.moveTo(s, 0);
            ctx.lineTo(s + Math.cos(a) * nl, -Math.sin(a) * nl);
            ctx.moveTo(s, 0);
            ctx.lineTo(s + Math.cos(a) * nl, Math.sin(a) * nl);
          }
          ctx.stroke();
          shadow(ctx, false);
          ctx.restore();
        });
        for (const [f, side] of shoots) twig(x + Math.cos(ang) * len * f, y + Math.sin(ang) * len * f, ang + side * R(0.5, 0.9), len * R(0.35, 0.55), depth - 1);
      };
      // Depth, like a photo: plants further back are drawn small and scaled up so they come out of focus.
      const start = ops.length;
      for (let k = 0; k < 18; k++) grassClump();
      for (let k = 0; k < 18; k++) twig(R(0, N), R(0, N), R(0, TAU), R(70, 150), 1);
      const backOps = ops.splice(start), back = canvasEl(N / 4), bctx = back.getContext('2d');
      bctx.scale(0.25, 0.25);
      wrapDraw(bctx, N, backOps);
      g.globalAlpha = 0.85;
      g.drawImage(back, 0, 0, N, N);
      g.globalAlpha = 1;
      // Sharp plants in front.
      for (let k = 0; k < 14; k++) grassClump();
      for (let k = 0; k < 14; k++) twig(R(0, N), R(0, N), R(0, TAU), R(70, 150), 1);
      // 4. A few small sage leaves.
      for (let k = 0; k < 24; k++) leaf(R(0, N), R(0, N), R(0, TAU), R(14, 28), pick(C.needles));
    } else if (p.kind === 'branch') {
      // 2. Bare branches: each one a crooked line that thins toward its tip and forks into thinner twigs.
      // Drawn as a dark edge, then the bark color, then a thin lit ridge, so each branch looks round.
      // Three depths: blurry dark branches far back, then nearer, sharper and lighter ones on top.
      const twig = (x, y, ang, len, wid, depth, cols) => {
        const n = Math.max(3, Math.round(len / 10)), pts = [[x, y]], dirs = [];
        let a = ang, px = x, py = y;
        for (let s = 0; s < n; s++) {
          a += R(-0.5, 0.5);
          px += (Math.cos(a) * len) / n;
          py += (Math.sin(a) * len) / n;
          pts.push([px, py]);
          dirs.push(a);
        }
        const c = pick(cols), dark = rgbStr(mixC(hexRgb(c), [0, 0, 0], 0.55)), lite = rgbStr(mixC(hexRgb(c), [255, 255, 255], 0.3), 0.5);
        const op = (ctx) => {
          ctx.lineCap = 'round';
          for (const [col, wk, off] of [[dark, 1, 0], [c, 0.72, 0], [lite, 0.25, -0.3]]) {
            ctx.strokeStyle = col;
            for (let s = 0; s < n; s++) {
              const w = wid * (1 - (0.6 * s) / n) * wk + (wk === 1 ? 0.8 : 0), d = off * w;
              ctx.lineWidth = Math.max(0.5, w);
              ctx.beginPath();
              ctx.moveTo(pts[s][0] + d, pts[s][1] + d);
              ctx.lineTo(pts[s + 1][0] + d, pts[s + 1][1] + d);
              ctx.stroke();
            }
          }
        };
        Object.assign(op, { x: (x + px) / 2, y: (y + py) / 2, r: len * 0.7 + wid });
        ops.push(op);
        if (depth > 0) {
          for (let k = 1 + Math.floor(rnd() * 2); k > 0; k--) {
            const s = Math.floor(R(0.3, 0.95) * n);
            twig(pts[s][0], pts[s][1], dirs[s] + (rnd() < 0.5 ? -1 : 1) * R(0.4, 1.1), len * R(0.45, 0.7), wid * 0.55, depth - 1, cols);
          }
        }
      };
      depthLayer(0.25, () => { for (let k = 0; k < 20; k++) twig(R(0, N), R(0, N), R(0, TAU), R(140, 280), R(7, 13), 2, C.twigDark); }, 0.18);
      depthLayer(0.5, () => { for (let k = 0; k < 12; k++) twig(R(0, N), R(0, N), R(0, TAU), R(130, 240), R(5, 10), 2, [...C.twigDark, C.twigLight[2]]); }, 0.06);
      for (let k = 0; k < 9; k++) twig(R(0, N), R(0, N), R(0, TAU), R(140, 260), R(6, 12), 3, C.twigLight);
    } else {
      // 2. Marsh: tall grass blades that taper to a point, leaning and curving, with a few cattail heads.
      // Each blade is darker at the base (shaded by the others) and paler toward the dry tip, with a fold line
      // down the middle that catches the light on one side. Blades come in three depths: blurry far back, soft, sharp.
      const blade = (hMin, hMax) => {
        const x = R(0, N), y = R(0, N), h = R(hMin, hMax), lean = R(-45, 45), w = R(3, 7), on = rnd() < 0.5;
        const c = hexRgb(pick(C.blades)).map((v) => v * R(0.85, 1.1)), foot = c.map((v) => v * 0.55), tipC = mixC(c, [226, 212, 170], R(0.15, 0.4));
        const op = (ctx) => {
          const path = new Path2D();
          path.moveTo(x - w / 2, y);
          path.quadraticCurveTo(x - w / 2 + lean * 0.2, y - h * 0.6, x + lean, y - h);
          path.quadraticCurveTo(x + w / 2 + lean * 0.2, y - h * 0.6, x + w / 2, y);
          shadow(ctx, on);
          const lg = ctx.createLinearGradient(x, y, x + lean, y - h);
          lg.addColorStop(0, rgbStr(foot));
          lg.addColorStop(0.35, rgbStr(c));
          lg.addColorStop(1, rgbStr(tipC));
          ctx.fillStyle = lg;
          ctx.fill(path);
          shadow(ctx, false);
          ctx.strokeStyle = 'rgba(255,250,225,0.22)';
          ctx.lineWidth = Math.max(0.6, w * 0.18);
          ctx.beginPath();
          ctx.moveTo(x - w * 0.15, y);
          ctx.quadraticCurveTo(x - w * 0.15 + lean * 0.2, y - h * 0.6, x + lean, y - h);
          ctx.stroke();
        };
        Object.assign(op, { x: x + lean / 2, y: y - h / 2, r: h * 0.6 + Math.abs(lean) });
        ops.push(op);
      };
      depthLayer(0.25, () => { for (let k = 0; k < 320; k++) blade(60, 160); }, 0.2);
      depthLayer(0.5, () => { for (let k = 0; k < 220; k++) blade(80, 200); }, 0.08);
      for (let k = 0; k < 170; k++) blade(90, 220);
      for (let k = 0; k < 6; k++) {
        const x = R(0, N), y = R(0, N), h = R(40, 60);
        ops.push((ctx) => {
          shadow(ctx, true);
          ctx.strokeStyle = C.blades[1];
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(x, y + 120);
          ctx.lineTo(x, y - h);
          ctx.stroke();
          ctx.fillStyle = C.seed;
          ctx.beginPath();
          ctx.ellipse(x, y, 7, h / 2, 0, 0, TAU);
          ctx.fill();
          shadow(ctx, false);
        });
      }
    }
    drawLayer(1, ops.splice(0));
    const d = g.getImageData(0, 0, NP, NP).data;
    for (let i = 0; i < NP * NP; i++) set(i, [d[i * 4], d[i * 4 + 1], d[i * 4 + 2]]);
    weave = 0.3;
  } else if (p.kind === 'tartan') {
    // Woven check: expand the sett into a yarn color per thread, then a 2-over-2 twill shows the warp (up-down yarn)
    // or the weft (side-to-side yarn) on alternating diagonals, so mixed squares get the real striped look.
    const row = [];
    for (const [hex, w] of p.sett) for (let k = 0; k < w; k++) row.push(hexRgb(hex));
    // Each yarn is dyed slightly differently.
    const yarnX = Array.from({ length: N }, () => 0.94 + rnd() * 0.1), yarnY = Array.from({ length: N }, () => 0.94 + rnd() * 0.1);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const warp = ((x + y) >> 1) & 1, cc = warp ? row[x % row.length] : row[y % row.length], k = warp ? yarnX[x] : yarnY[y];
      set(y * N + x, [cc[0] * k, cc[1] * k, cc[2] * k]);
    }
    weave = 0.3;
  } else if (p.kind === 'topo') {
    // Contour lines over a smooth landscape, with every fifth line bolder, like a real topographic map.
    const base = hexRgb(p.base), line = hexRgb(p.line), h = noiseField(rnd, 2, 2, 4, 0.45), LV = 28;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const i = y * N + x, v = h[i] * LV;
      const gx = (h[y * N + ((x + 1) % N)] - h[y * N + ((x + N - 1) % N)]) * LV / 2;
      const gy = (h[((y + 1) % N) * N + x] - h[((y + N - 1) % N) * N + x]) * LV / 2;
      const f = v - Math.floor(v), d = Math.min(f, 1 - f) / Math.max(1e-4, Math.hypot(gx, gy)); // pixels to the nearest line
      const index = Math.round(v) % 5 === 0, w = index ? 1.1 : 0.55;
      set(i, base);
      blend(i, line, Math.max(0, Math.min(1, w + 0.5 - d)) * (index ? 0.95 : 0.75));
    }
  } else if (p.kind === 'herringbone') {
    // Tweed: columns of diagonal twill that flip direction each column, woven from flecked (heathered) wool.
    const a = hexRgb(p.a), b = hexRgb(p.b), fleckL = hexRgb(p.fleck), fleckD = a.map((v) => v * 0.6);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const column = x >> 4, d = column % 2 ? x : -x;
      const i = y * N + x, r = rnd();
      set(i, ((y + d + 1024) & 3) < 2 ? a : b);
      if (r < 0.07) blend(i, fleckL, 0.55); else if (r > 0.95) blend(i, fleckD, 0.6);
    }
    weave = 0.25;
  } else if (p.kind === 'denim') {
    // 3-over-1 twill: indigo up-down yarns with uneven (slubby) dye in long streaks, white side-to-side yarn peeking through.
    const a = hexRgb(p.a), white = hexRgb(p.b), slub = noiseField(rnd, 128, 6, 2, 0.5), fade = noiseField(rnd, 3, 2, 3, 0.5);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const i = y * N + x, k = 0.8 + (slub[i] - 0.5) * 0.3 + (fade[i] - 0.5) * 0.4;
      set(i, a.map((v) => v * k));
      if (((x + y) & 3) === 0) blend(i, white, 0.38);
    }
    weave = 0.25;
  } else if (p.kind === 'southwest') {
    // Woven blanket stripes: solid bands, rows of stepped diamonds and zigzags (all repeat inside the tile).
    const C = p.colors.map(hexRgb), [cream, saddle, forest, ink, teal, tan] = C;
    const rowAt = (y) => {
      const v = y % 256;
      if (v < 40) return ['band', cream];
      if (v < 48) return ['band', ink];
      if (v < 92) return ['diamond', v - 48];
      if (v < 100) return ['band', ink];
      if (v < 124) return ['band', saddle];
      if (v < 130) return ['band', tan];
      if (v < 160) return ['zig', v - 130];
      if (v < 166) return ['band', tan];
      if (v < 200) return ['band', forest];
      if (v < 206) return ['band', cream];
      return ['band', teal];
    };
    for (let y = 0; y < N; y++) {
      const [kind, val] = rowAt(y);
      for (let x = 0; x < N; x++) {
        let cc = val;
        if (kind === 'diamond') {
          const dx = Math.abs((x % 64) - 32), dy = Math.abs(val - 22), s = Math.floor((dx + dy * 1.45) / 4) * 4;
          cc = s < 14 ? saddle : s < 26 ? cream : s < 34 ? teal : cream;
        } else if (kind === 'zig') {
          const z = Math.abs(((x + val * 2) % 32) - 16);
          cc = z < 5 ? cream : ink;
        }
        set(y * N + x, cc);
      }
    }
  }

  // Cloth finish for every pattern: a fine twill, yarns that differ a little, uneven dye or print,
  // and a touch of grain, so it reads as fabric and not a flat picture.
  const mottle = noiseField(rnd, 3, 3, 4, 0.55);
  const rowK = Array.from({ length: NP }, () => 1 + (rnd() - 0.5) * 0.05 * weave);
  const colK = Array.from({ length: NP }, () => 1 + (rnd() - 0.5) * 0.05 * weave);
  const img = g.createImageData(NP, NP), px = img.data;
  for (let y = 0; y < NP; y++) for (let x = 0; x < NP; x++) {
    const i = y * NP + x, m = mottle[((y * N / NP) | 0) * N + ((x * N / NP) | 0)];
    const k = (((x + y) & 3) < 2 ? 1 - 0.045 * weave : 1 + 0.03 * weave) * rowK[y] * colK[x]
      * (1 + (m - 0.5) * 0.16) * (1 + (rnd() - 0.5) * 0.06);
    px[i * 4] = col[i * 3] * k;
    px[i * 4 + 1] = col[i * 3 + 1] * k;
    px[i * 4 + 2] = col[i * 3 + 2] * k;
    px[i * 4 + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  patternTiles[p.id] = c;
  return c;
}
// Forget a pattern's drawn tile, swatch and brim picture so they are redrawn (used when "Your pattern" changes).
function resetPattern(id) {
  delete patternTiles[id];
  delete patternPixels[id];
  delete patternSwatchUrl[id];
  if (brimPatternTex[id]) { brimPatternTex[id].dispose(); delete brimPatternTex[id]; }
}

// Turns a picture into "Your pattern". A new upload goes on the part being colored;
// a saved catalog pattern (quiet, with its src) just loads.
async function loadPatternPicture(file, { quiet = false, src = null } = {}) {
  if (!file) return;
  if (!file.type.startsWith('image/')) return showMessage('That file isn’t an image', 'Please upload a PNG or JPG picture.');
  if (file.size > 15 * 1024 * 1024) return showMessage('That file is too large', 'Please upload a picture under 15 MB.');
  const url = URL.createObjectURL(file), img = new Image();
  try {
    await new Promise((resolve, reject) => { img.onload = resolve; img.onerror = reject; img.src = url; });
    await img.decode().catch(() => {});
    if (!img.naturalWidth) throw new Error('empty image');
  } catch {
    URL.revokeObjectURL(url);
    if (quiet) return;
    return showMessage('We couldn’t read that picture', 'Try saving it as a PNG or JPG and uploading again.');
  }
  Object.assign(customPattern, { img, file, src });
  resetPattern('upload');
  // Its overall color (for the brim edge and color chips) is the average of the picture.
  const d = patternData(customPattern);
  let r = 0, gg = 0, b = 0;
  for (let i = 0; i < d.length; i += 64) { r += d[i]; gg += d[i + 1]; b += d[i + 2]; }
  const n = d.length / 64;
  customPattern.hex = '#' + [r, gg, b].map((v) => Math.round(v / n).toString(16).padStart(2, '0')).join('');
  if (!quiet && PATTERN_ZONES.includes(state.zone)) state.colors[state.zone] = 'upload';
  applyColors();
  render();
}

const patternPixels = {};
const patternData = (p) => patternPixels[p.id] || (patternPixels[p.id] = (() => { const t = patternTile(p); return t.getContext('2d').getImageData(0, 0, t.width, t.width).data; })());
const patternRes = (p) => patternTile(p).width / PAT_S; // 1 for normal patterns, 2 for the high-detail ones
const patternSwatchUrl = {};
// Swatch pictures. The built-in patterns use ready-made pictures (assets/patterns/<id>.jpg), so the Colors tab
// never has to draw 14 patterns at once; a pattern is only drawn when it goes on the hat. If a pattern's look
// changes, remake its picture (see the notes). "Your pattern" (admin upload) is drawn here, since it's already loaded.
function makeSwatch(p) {
  const c = canvasEl(96), f = patternRes(p);
  c.getContext('2d').drawImage(patternTile(p), 0, 0, 320 * f, 320 * f, 0, 0, 96, 96);
  return (patternSwatchUrl[p.id] = c.toDataURL('image/jpeg', 0.85));
}
const patternSwatch = (p) => (p.id === 'upload' ? patternSwatchUrl[p.id] || makeSwatch(p) : `${ASSET_BASE}patterns/${p.id}.jpg`);
// Inline style for a swatch or chip: a flat color, or a small picture of the pattern.
const swatchStyle = (c) => (c.kind ? `--sw:${c.hex};background:${c.hex} url(${patternSwatch(c)}) center/cover` : `--sw:${c.hex}`);
function paintPanels(highlightZone = null) {
  // The texture is sRGB, so write the swatch's sRGB values as-is (not three.js's linear values).
  const rgb = PANEL_IDS.map((id) => {
    const zone = PANEL_ZONE[id];
    const n = parseInt(colorById(state.colors[zone]).hex.slice(1), 16);
    const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    return zone === highlightZone ? c.map((v) => v + (255 - v) * 0.35) : c;
  });
  // Patterned panels read their color from the pattern tile instead (null = plain color).
  const pats = PANEL_IDS.map((id) => {
    const p = patternById(state.colors[PANEL_ZONE[id]]);
    return p ? { data: patternData(p), f: patternRes(p), lift: PANEL_ZONE[id] === highlightZone ? 0.35 : 0 } : null;
  });
  const d = colorImage.data;
  for (let i = 0; i < panelMap.length; i++) {
    const k = panelShade[i], pt = pats[panelMap[i]];
    if (pt) {
      // Crown texture: 2048 px around the cap (~58 cm), 1024 px up (~20 cm). Scale to the pattern's real size, unstretched.
      const x = i % COLOR_W, y = (i / COLOR_W) | 0;
      const S = PAT_S * pt.f, j = ((((y * 0.195 * pt.f / PAT_PX_MM) | 0) & (S - 1)) * S + (((x * pt.f) >> 1) & (S - 1))) * 4, l = pt.lift;
      d[i * 4] = (pt.data[j] + (255 - pt.data[j]) * l) * k;
      d[i * 4 + 1] = (pt.data[j + 1] + (255 - pt.data[j + 1]) * l) * k;
      d[i * 4 + 2] = (pt.data[j + 2] + (255 - pt.data[j + 2]) * l) * k;
    } else {
      const c = rgb[panelMap[i]];
      d[i * 4] = c[0] * k;
      d[i * 4 + 1] = c[1] * k;
      d[i * 4 + 2] = c[2] * k;
    }
    d[i * 4 + 3] = 255;
  }
  colorCtx.putImageData(colorImage, 0, 0);
  if (perfRing) {
    colorCtx.globalCompositeOperation = 'multiply';
    colorCtx.drawImage(perfRing, 0, 0, COLOR_W, COLOR_H);
    colorCtx.globalCompositeOperation = 'source-over';
  }
  colorTex.needsUpdate = true;
}

// Laser-cut perforation holes for a set of panels. Rows are spaced by real
// distance on the crown so the holes stay round and evenly spaced.
const perfTex = {};
function perforationTexture(option) {
  if (perfTex[option.id]) return perfTex[option.id];
  const W = 4096, Hc = 2048, c = canvasEl(W, Hc), g = c.getContext('2d');
  g.fillStyle = '#fff';
  g.fillRect(0, 0, W, Hc);
  g.fillStyle = '#000';
  // A soft shadow ring round each hole: the cut edge and the fabric dipping into it.
  const ring = canvasEl(W, Hc), rg = ring.getContext('2d');
  rg.fillStyle = '#fff';
  rg.fillRect(0, 0, W, Hc);
  const halo = rg.createRadialGradient(0, 0, 0.95, 0, 0, 1.4);
  halo.addColorStop(0, '#8c8c8c');
  halo.addColorStop(0.4, '#d2d2d2');
  halo.addColorStop(1, '#ffffff');
  const MERID = meridLen(Math.PI);
  const spacing = 0.07, r = 0.0135, margin = 0.035;
  // Real surface width per radian of phi at this spot (the crown curves unevenly,
  // so measure it instead of assuming a circle).
  const pa = new THREE.Vector3(), pb = new THREE.Vector3();
  const widthPerRad = (phi, t) => Math.max(0.02, crownPoint(phi + 1e-3, t, pa).distanceTo(crownPoint(phi - 1e-3, t, pb)) / 2e-3);
  let row = 0;
  for (let t = 0.04; t <= 0.93; t += spacing / MERID, row++) {
    let phi = -Math.PI + (row % 2) * 0.5 * spacing / widthPerRad(-Math.PI, t);
    while (phi < Math.PI) {
      const w = widthPerRad(phi, t);
      const dphi = margin / w, dt = margin / MERID;
      const p = panelAt(phi, t);
      const inside = option.panels.includes(p)
        && panelAt(phi - dphi, t) === p && panelAt(phi + dphi, t) === p
        && panelAt(phi, t - dt) === p && panelAt(phi, t + dt) === p
        && t > tMin(phi) + 0.035 && angDist(phi, Math.PI) > 0.03;
      if (inside) {
        const cx = ((phi + Math.PI) / TAU) * W, cy = (1 - t) * Hc, rx = (r / w / TAU) * W, ry = (r / MERID) * Hc;
        g.beginPath();
        g.ellipse(cx, cy, rx, ry, 0, 0, TAU);
        g.fill();
        rg.setTransform(rx, 0, 0, ry, cx, cy);
        rg.fillStyle = halo;
        rg.fillRect(-1.5, -1.5, 3, 3);
      }
      phi += spacing / w;
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = maxAniso;
  tex.userData.ring = ring;
  return (perfTex[option.id] = tex);
}

// Each stitch: a short thread with a small gap, darker where it dips into the fabric at both ends.
const dashTex = (() => {
  const c = canvasEl(64, 4), g = c.getContext('2d');
  g.fillStyle = '#000';
  g.fillRect(0, 0, 64, 4);
  g.fillStyle = '#fff';
  g.fillRect(4, 0, 56, 4);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping;
  return t;
})();
const stitchShadeTex = (() => {
  const c = canvasEl(64, 8), g = c.getContext('2d');
  const grad = g.createLinearGradient(4, 0, 60, 0);
  grad.addColorStop(0, '#5a5a5a');
  grad.addColorStop(0.25, '#e2e2e2');
  grad.addColorStop(0.5, '#efefef');
  grad.addColorStop(0.75, '#e2e2e2');
  grad.addColorStop(1, '#5a5a5a');
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 8);
  // Thread is twisted from fine plies: faint diagonal grooves wind round each stitch.
  g.fillStyle = 'rgba(0,0,0,0.16)';
  for (let x = -8; x < 72; x += 6) for (let y = 0; y < 8; y++) g.fillRect(x + y * 0.75, y, 2, 1);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  return t;
})();

// ---------------------------------------------------------------------------
// Materials (persist across geometry rebuilds)
// ---------------------------------------------------------------------------
// Low specular so the cloth never shines like plastic; the sheen gives the soft glow real fabric has at its edges.
const fabricMaterial = (side = THREE.FrontSide) =>
  new THREE.MeshPhysicalMaterial({ side, specularIntensity: 0.3, sheenRoughness: 0.5, sheenColor: new THREE.Color(0x8a8a8a) });

const mats = {
  crown: fabricMaterial(),
  brim: fabricMaterial(),
  underbrim: fabricMaterial(THREE.BackSide),
  rim: fabricMaterial(THREE.DoubleSide),
  button: fabricMaterial(),
  // Double-sided so the lining shows through the perforations, like a real cap.
  lining: new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.95 }),
  strap: new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.75 }),
  stitch: new THREE.MeshStandardMaterial({ roughness: 0.85, map: stitchShadeTex, alphaMap: dashTex, alphaTest: 0.5 }),
  metal: new THREE.MeshStandardMaterial({ color: 0xb4b8be, metalness: 1, roughness: 0.32 }),
  rope: new THREE.MeshStandardMaterial({ roughness: 0.9 }),
  rope2: new THREE.MeshStandardMaterial({ roughness: 0.9 }),
  hatband: new THREE.MeshStandardMaterial({ roughness: 0.6 }),
  brass: new THREE.MeshStandardMaterial({ color: 0xb08d57, metalness: 1, roughness: 0.35 }),
};

// Hat band surfaces, drawn once each: a light texture tinted by the band color, also used as its bump map.
// One tile is as long as the band is tall, so it repeats along the band.
const hatbandTex = {};
function hatbandTexture(kind) {
  if (hatbandTex[kind]) return hatbandTex[kind];
  const S = 256, c = canvasEl(S), g = c.getContext('2d');
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  if (kind === 'denim') {
    // Blue-jean twill: diagonal ribs of dyed warp with pale weft showing between, plus slubby yarn.
    const img = g.createImageData(S, S);
    const slub = Array.from({ length: S }, () => 0.9 + rnd() * 0.2);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const rib = ((x + y) % 6) < 4 ? 1 : 0.62;
      let v = 205 * rib * slub[y] + rnd() * 30;
      if (rnd() < 0.04) v = 255; // white weft flecks
      const i = (y * S + x) * 4;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = Math.min(255, v);
      img.data[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
  } else {
    // Leather: fine pebbled grain with soft dye variation.
    g.fillStyle = '#e6e6e6';
    g.fillRect(0, 0, S, S);
    for (let k = 0; k < 2600; k++) {
      const x = rnd() * S, y = rnd() * S, r = 1 + rnd() * 2.5, v = 170 + rnd() * 85;
      g.fillStyle = `rgb(${v},${v},${v})`;
      for (const dx of [-S, 0, S]) { g.beginPath(); g.arc(x + dx, y, r, 0, TAU); g.fill(); }
    }
    if (kind === 'tooled') {
      // Western tooling: pressed borders top and bottom, and a running scroll of spirals and leaves between them.
      const line = (w, col, draw) => { g.lineWidth = w; g.strokeStyle = col; for (const dx of [-S, 0, S]) { g.save(); g.translate(dx, 0); draw(); g.restore(); } };
      for (const y of [22, S - 22]) line(5, '#555', () => { g.beginPath(); g.moveTo(0, y); g.lineTo(S, y); g.stroke(); });
      // Tiny pressed dots along each border.
      g.fillStyle = '#6a6a6a';
      for (let x = 6; x < S; x += 12) for (const y of [10, S - 10]) { g.beginPath(); g.arc(x, y, 3, 0, TAU); g.fill(); }
      const scroll = (cx, cy, flip) => {
        g.beginPath();
        for (let a = 0; a < TAU * 1.6; a += 0.08) {
          const r = 46 - a * 7.5;
          const px = cx + Math.cos(a * flip) * r, py = cy + Math.sin(a * flip) * r;
          if (a === 0) g.moveTo(px, py); else g.lineTo(px, py);
        }
        g.stroke();
      };
      const leaf = (x, y, a) => {
        g.save(); g.translate(x, y); g.rotate(a);
        g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(14, -12, 32, 0); g.quadraticCurveTo(14, 12, 0, 0); g.stroke();
        g.beginPath(); g.moveTo(3, 0); g.lineTo(28, 0); g.stroke();
        g.restore();
      };
      line(4, '#4a4a4a', () => {
        scroll(S * 0.25, S / 2, 1);
        scroll(S * 0.75, S / 2, -1);
        // The vine joining the scrolls, so they read as one continuous pattern.
        g.beginPath(); g.moveTo(S * 0.25 + 46, S / 2); g.bezierCurveTo(S * 0.45, S / 2 - 60, S * 0.55, S / 2 + 60, S * 0.75 - 46, S / 2); g.stroke();
        g.beginPath(); g.moveTo(S * 0.75 + 46, S / 2); g.bezierCurveTo(S * 0.95, S / 2 + 60, S * 1.05, S / 2 - 60, S * 1.25 - 46, S / 2); g.stroke();
        leaf(S * 0.44, S / 2 - 34, -0.6);
        leaf(S * 0.56, S / 2 + 34, 2.5);
        leaf(S * 0.94, S / 2 + 34, 0.6);
        leaf(S * 1.06 - S, S / 2 - 34, -2.5);
      });
      // A light edge beside each cut, where the pressed leather rises.
      g.globalCompositeOperation = 'lighter';
      g.globalAlpha = 0.25;
      g.translate(-2, -2);
      line(2, '#888', () => { scroll(S * 0.25, S / 2, 1); scroll(S * 0.75, S / 2, -1); });
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.globalAlpha = 1;
      g.globalCompositeOperation = 'source-over';
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return (hatbandTex[kind] = t);
}

// Golf rope twist: light and dark diagonal bands that wrap round the cord.
mats.rope.map = (() => {
  const S = 64, c = document.createElement('canvas');
  c.width = c.height = S;
  const g = c.getContext('2d'), img = g.createImageData(S, S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const f = ((x + y) % 32) / 32; // twisted fiber bands within a strand
    const v = 255 * (0.62 + 0.38 * Math.pow(Math.sin(Math.PI * f), 0.6));
    const i = (y * S + x) * 4;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(260, 1); // fine fibers along each strand
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
})();
mats.rope2.map = mats.rope.map; // the second color of a two-color rope uses the same twist

function zoneMaterials(zone) {
  switch (zone) {
    case 'brim': return [mats.brim, mats.rim];
    case 'underbrim': return [mats.underbrim];
    case 'button': return [mats.button];
    case 'stitching': return [mats.stitch];
    case 'lining': return [mats.lining];
    case 'strap': return [mats.strap];
    case 'rope': return [mats.rope];
    case 'rope2': return [mats.rope2];
    case 'hatband': return [mats.hatband];
    default: return []; // crown panels are colored through the panel texture
  }
}

mats.crown.map = colorTex;
// Real cloth glows in its own color at the edges (not grey), so the crown's sheen follows the panel colors.
mats.crown.sheenColorMap = colorTex;
mats.crown.sheenColor.setScalar(0.8);

// Brim shading: a crease where it is sewn to the crown, a slightly rolled outer edge, and faint dye variation.
const brimShadeTex = (() => {
  const W = 512, Hb = 128, c = canvasEl(W, Hb), g = c.getContext('2d');
  const img = g.createImageData(W, Hb);
  let seed = 99;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const wob = Array.from({ length: 12 }, () => rnd() * 2 - 1);
  for (let y = 0; y < Hb; y++) {
    const v = 1 - (y + 0.5) / Hb; // 0 at the crown, 1 at the outer edge
    for (let x = 0; x < W; x++) {
      const u = x / W, f = u * 11, i0 = Math.floor(f), s = f - i0;
      const n = wob[i0] + (wob[i0 + 1] - wob[i0]) * s * s * (3 - 2 * s);
      let k = (1 - 0.3 * Math.exp(-v / 0.05)) * (1 - 0.14 * Math.exp(-(1 - v) / 0.025)) * (1 + n * 0.025);
      k = Math.round(255 * Math.min(1, k));
      const i = (y * W + x) * 4;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = k;
      img.data[i + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
})();
mats.brim.map = brimShadeTex;
mats.underbrim.map = brimShadeTex;

// Brim texture for a patterned fabric: the pattern with the same brim shading multiplied in.
const brimPatternTex = {};
function brimPattern(p) {
  if (brimPatternTex[p.id]) return brimPatternTex[p.id];
  // The brim is about 27 cm along and 7.5 cm deep: 1024 x 256 px keeps the pattern the same size as on the crown.
  const c = canvasEl(1024, 256), g = c.getContext('2d');
  const fill = g.createPattern(patternTile(p), 'repeat');
  fill.setTransform(new DOMMatrix().scale(PAT_PX_MM / 0.27 / patternRes(p))); // brim pixels are about 0.27 mm
  g.fillStyle = fill;
  g.fillRect(0, 0, 1024, 256);
  g.globalCompositeOperation = 'multiply';
  g.drawImage(brimShadeTex.image, 0, 0, 1024, 256);
  g.globalCompositeOperation = 'source-over';
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = maxAniso;
  return (brimPatternTex[p.id] = t);
}

// ---------------------------------------------------------------------------
// Inside the cap: lining with seam tape, a sweatband and a woven label
// ---------------------------------------------------------------------------
// The lining is painted in its real colors (lining color, tape in the stitching color, optional printed name).
const LIN_W = 4096, LIN_H = 2048;
const liningCanvas = canvasEl(LIN_W, LIN_H), liningCtx = liningCanvas.getContext('2d');
const liningTex = new THREE.CanvasTexture(liningCanvas);
liningTex.colorSpace = THREE.SRGBColorSpace;
liningTex.anisotropy = maxAniso;
mats.lining.map = liningTex;
const tapeTint = canvasEl(COLOR_W, COLOR_H), tapeTintCtx = tapeTint.getContext('2d');

// Center lines of the seams, as [phi, t] polylines, for the printed tape text.
function tapePaths() {
  const P = [];
  for (const sg of [1, -1]) {
    P.push(range(0.04, 0.93, 40).map((t) => [sg * SIDE_SEAM, t]));
    P.push(range(0.04, tAtHeight(sg * FRONT_SEAM, archHeight(FRONT_SEAM)) - 0.02, 20).map((t) => [sg * FRONT_SEAM, t]));
    P.push(range(0.08, SIDE_SEAM - 0.06, 40).map((a) => [sg * a, tAtHeight(sg * a, archHeight(a))]));
  }
  P.push(range(tAtHeight(0, archHeight(0)) + 0.03, 0.92, 20).map((t) => [0, t]));
  P.push(range(tMin(Math.PI) + 0.03, 0.92, 30).map((t) => [Math.PI - 1e-4, t]));
  return P;
}

const isDark = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return (0.3 * (n >> 16) + 0.59 * ((n >> 8) & 255) + 0.11 * (n & 255)) / 255 < 0.5;
};

function paintLining() {
  const g = liningCtx, lin = colorById(state.colors.lining).hex, tape = colorById(state.colors.stitching).hex;
  g.globalCompositeOperation = 'source-over';
  g.fillStyle = lin;
  g.fillRect(0, 0, LIN_W, LIN_H);
  // Tape strips over every seam.
  const t = tapeTintCtx;
  t.globalCompositeOperation = 'source-over';
  t.clearRect(0, 0, COLOR_W, COLOR_H);
  t.drawImage(tapeMaskCanvas, 0, 0);
  t.globalCompositeOperation = 'source-in';
  t.fillStyle = tape;
  t.fillRect(0, 0, COLOR_W, COLOR_H);
  g.drawImage(tapeTint, 0, 0, LIN_W, LIN_H);
  if (state.seamTape === 'printed') {
    // The name repeats along each tape. Seen from inside, so it is drawn mirrored to read the right way round.
    // Texture pixels are not square on the cap (one across is ~1.3 mm, one up ~0.73 mm), so scale to match.
    const ux = 5.4 / LIN_W, uy = 1.5 / LIN_H, k = 1000;
    g.fillStyle = isDark(tape) ? 'rgba(255,255,255,0.8)' : 'rgba(0,0,0,0.7)';
    g.font = `600 ${0.0125 * k}px Barlow, "Arial Narrow", Arial, sans-serif`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    const text = insideName();
    const gap = g.measureText(text).width / k + 0.04; // name length on the cap plus a small space
    for (const path of tapePaths()) {
      const pts = path.map(([phi, tt]) => [((phi + Math.PI) / TAU) * LIN_W, (1 - tt) * LIN_H]);
      let next = 0.05, walked = 0;
      for (let i = 1; i < pts.length; i++) {
        const dxu = (pts[i][0] - pts[i - 1][0]) * ux, dyu = (pts[i][1] - pts[i - 1][1]) * uy;
        const len = Math.hypot(dxu, dyu);
        walked += len;
        if (walked < next) continue;
        next += gap;
        let ang = Math.atan2(dyu, -dxu);
        if (ang > Math.PI / 2) ang -= Math.PI;
        if (ang < -Math.PI / 2) ang += Math.PI;
        for (const shift of [0, -LIN_W, LIN_W]) {
          g.save();
          g.translate(pts[i][0] + shift, pts[i][1]);
          g.scale(-1 / (ux * k), 1 / (uy * k));
          g.rotate(ang);
          g.fillText(text, 0, 0);
          g.restore();
        }
      }
    }
  }
  liningTex.needsUpdate = true;
}

// Woven label sewn inside the front: the stitched-ridge mark and the name.
const labelCanvas = canvasEl(640, 200), labelCtx = labelCanvas.getContext('2d');
const labelTex = new THREE.CanvasTexture(labelCanvas);
labelTex.colorSpace = THREE.SRGBColorSpace;
labelTex.anisotropy = maxAniso;
// No depth nudge here: the label already sits just inside the lining, and a nudge made it show through the front of the cap.
mats.label = new THREE.MeshStandardMaterial({ map: labelTex, side: THREE.DoubleSide, roughness: 0.75 });
function paintLabel() {
  const g = labelCtx, W = 640, Hl = 200;
  g.fillStyle = '#1e1b17';
  g.fillRect(0, 0, W, Hl);
  // Fine woven texture.
  g.globalAlpha = 0.08;
  g.fillStyle = '#fff';
  for (let y = 0; y < Hl; y += 3) g.fillRect(0, y, W, 1);
  g.globalAlpha = 1;
  const name = insideName();
  const custom = state.insideLabel === 'custom';
  let x0 = 34;
  if (!custom) {
    // The stitched-ridge mark (same drawing as assets/brand/rp-ridge-mark.svg, scaled down).
    g.save();
    g.translate(34, 42);
    g.scale(1.1, 1.1);
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.strokeStyle = '#f1ebe0';
    g.lineWidth = 7;
    g.beginPath(); g.roundRect(16, 8, 108, 84, 16); g.stroke();
    g.globalCompositeOperation = 'destination-out';
    g.lineWidth = 20;
    g.beginPath(); g.moveTo(4, 74); g.lineTo(46, 36); g.lineTo(62, 54); g.lineTo(82, 24); g.lineTo(136, 74); g.stroke();
    g.globalCompositeOperation = 'source-over';
    g.strokeStyle = '#c9a47e';
    g.lineWidth = 7;
    g.setLineDash([10, 7]);
    g.beginPath(); g.moveTo(6, 72); g.lineTo(46, 36); g.lineTo(62, 54); g.lineTo(82, 24); g.lineTo(134, 72); g.stroke();
    g.restore();
    x0 = 210;
  }
  g.fillStyle = '#f1ebe0';
  g.textBaseline = 'middle';
  g.textAlign = custom ? 'center' : 'left';
  let px = 64;
  g.font = `700 ${px}px "Barlow Condensed", "Arial Narrow", Arial, sans-serif`;
  const room = custom ? W - 68 : W - x0 - 30;
  const w = g.measureText(name).width;
  if (w > room) { px *= room / w; g.font = `700 ${px}px "Barlow Condensed", "Arial Narrow", Arial, sans-serif`; }
  g.fillText(name, custom ? W / 2 : x0, Hl / 2 + (custom ? 0 : -8));
  if (!custom) {
    g.font = '600 20px Barlow, Arial, sans-serif';
    g.fillStyle = '#a8a091';
    g.fillText('D E S I G N S', x0 + 2, Hl / 2 + 40);
  }
  // Sewn ends.
  g.strokeStyle = 'rgba(255,255,255,0.35)';
  g.lineWidth = 3;
  g.setLineDash([8, 6]);
  for (const x of [12, W - 12]) { g.beginPath(); g.moveTo(x, 10); g.lineTo(x, Hl - 10); g.stroke(); }
  g.setLineDash([]);
  labelTex.needsUpdate = true;
}

// Sweatband surface patterns: cotton twill, a cooling mesh, or a quilted padded band.
const sweatTex = {};
for (const s of SWEATBANDS) {
  const c = canvasEl(128, 64), g = c.getContext('2d');
  g.fillStyle = '#fff';
  g.fillRect(0, 0, 128, 64);
  if (s.id === 'cotton') {
    g.strokeStyle = 'rgba(0,0,0,0.12)';
    g.lineWidth = 2;
    for (let x = -64; x < 192; x += 6) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 32, 64); g.stroke(); }
  } else if (s.id === 'cooling') {
    g.fillStyle = 'rgba(0,0,0,0.45)';
    for (let y = 4; y < 64; y += 8) for (let x = (y / 8) % 2 ? 8 : 4; x < 128; x += 8) { g.beginPath(); g.arc(x, y, 2.2, 0, TAU); g.fill(); }
  } else {
    const grad = g.createLinearGradient(0, 0, 0, 64);
    grad.addColorStop(0, 'rgba(0,0,0,0.25)');
    grad.addColorStop(0.15, 'rgba(0,0,0,0)');
    grad.addColorStop(0.85, 'rgba(0,0,0,0)');
    grad.addColorStop(1, 'rgba(0,0,0,0.25)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 128, 64);
    g.fillStyle = 'rgba(0,0,0,0.25)';
    for (let x = 0; x < 128; x += 32) g.fillRect(x, 0, 2, 64);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = maxAniso;
  sweatTex[s.id] = t;
}
mats.sweat = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.9 });

// Repaints everything inside that depends on colors or the label text.
function paintInside() {
  paintLining();
  paintLabel();
  mats.sweat.color.set(colorById(state.colors.lining).hex).multiplyScalar(1.15);
}

function applyColors() {
  for (const z of ZONES) {
    const hex = colorById(state.colors[z.id]).hex;
    for (const m of zoneMaterials(z.id)) m.color.set(hex);
    if (z.id === 'brim' || z.id === 'underbrim') {
      // A patterned brim carries its colors in the texture, so the material itself is white (the edge keeps the overall color).
      const p = patternById(state.colors[z.id]);
      mats[z.id].map = p ? brimPattern(p) : brimShadeTex;
      if (p) mats[z.id].color.set(0xffffff);
    }
  }
  // The cloth's soft edge glow is a lighter shade of its own color, like real fabric (a patterned part uses white).
  const white = new THREE.Color(1, 1, 1);
  for (const m of [mats.brim, mats.underbrim, mats.rim, mats.button]) m.sheenColor.copy(m.color).lerp(white, 0.3).multiplyScalar(0.8);
  // The lining texture is painted in its real colors (with the seam tape), so its material stays white.
  mats.lining.color.set(0xffffff);
  paintPanels();
  paintInside();
}

function applyFabric() {
  const f = findById(FABRICS, state.fabric);
  const crownMats = [mats.crown, mats.button];
  const brimMats = [mats.brim, mats.underbrim, mats.rim];
  for (const m of [...crownMats, ...brimMats]) {
    m.roughness = f.rough;
    m.sheen = f.sheen;
    m.bumpScale = f.bump;
    m.bumpMap = crownMats.includes(m) ? fabricTex[f.id].crown : fabricTex[f.id].brim;
    m.roughnessMap = crownMats.includes(m) ? fabricRough[f.id].crown : fabricRough[f.id].brim;
    m.needsUpdate = true;
  }
  // The crown's bump map also carries the seam relief.
  buildCrownBump();
  mats.crown.bumpMap = crownBumpTex;
  mats.crown.bumpScale = 3;
}

function applyPerforation() {
  const option = findById(PERFORATIONS, state.perforation);
  const on = option.panels.length > 0;
  mats.crown.alphaMap = on ? perforationTexture(option) : null;
  mats.crown.alphaTest = on ? 0.5 : 0;
  mats.crown.needsUpdate = true;
  perfRing = on ? mats.crown.alphaMap.userData.ring : null;
  paintPanels();
  buildCrownBump();
}

// ---------------------------------------------------------------------------
// Decoration decals (text / logo) projected onto the crown
// ---------------------------------------------------------------------------
const DECAL_PX = 1024;
// The decal texture covers more of the crown than the artwork needs, so the artwork can be moved around.
const DECAL_ROOM = 1.6;
const decals = {};
for (const loc of LOCS) {
  const c = canvasEl(DECAL_PX);
  const off = canvasEl(DECAL_PX);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  // Height map: raised patch edges, thread and engraving catch the light like the real thing.
  const hc = canvasEl(DECAL_PX);
  const htex = new THREE.CanvasTexture(hc);
  htex.anisotropy = maxAniso;
  const mat = new THREE.MeshStandardMaterial({
    map: tex, bumpMap: htex, bumpScale: 1, transparent: true, depthWrite: false, roughness: 0.7,
    polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
  });
  decals[loc.id] = { canvas: c, ctx: c.getContext('2d'), off, octx: off.getContext('2d'), hcanvas: hc, hctx: hc.getContext('2d'), htex, tex, mat, mesh: null, visible: false };
}

// Planar projection from the location's direction, limited to the facing half of the crown.
function decalGeometry(loc) {
  const rv = new THREE.Vector3(Math.cos(loc.c), 0, -Math.sin(loc.c));
  const yc = loc.yc * H;
  return gridGeometry(60, 44, (u, v, p) => {
    const phi = loc.c - 1.15 + 2.3 * u;
    const tm = tMin(phi);
    const t = tm + (1 - tm) * v;
    crownPoint(phi, t, p, 1.009);
    return [p.dot(rv) / (loc.span * DECAL_ROOM) + 0.5, (p.y - yc) / (loc.span * DECAL_ROOM) + 0.5];
  });
}

const decalJobs = {};
function drawDecal(id) {
  // Coalesce rapid typing into one redraw per frame.
  if (decalJobs[id]) return;
  decalJobs[id] = requestAnimationFrame(async () => {
    decalJobs[id] = 0;
    await paintDecal(id);
  });
}

// Tints the band along one edge of the artwork (dy < 0: top edges, dy > 0: bottom edges).
// Draws the shape of src (its opaque parts) in one flat color, optionally softened.
const maskCanvas = canvasEl(DECAL_PX), maskCtx = maskCanvas.getContext('2d');
function silhouette(dst, src, color, { alpha = 1, blur = 0 } = {}) {
  const m = maskCtx, S = DECAL_PX;
  m.globalCompositeOperation = 'source-over';
  m.clearRect(0, 0, S, S);
  m.drawImage(src, 0, 0);
  m.globalCompositeOperation = 'source-in';
  m.fillStyle = color;
  m.fillRect(0, 0, S, S);
  m.globalCompositeOperation = 'source-over';
  dst.save();
  dst.globalAlpha = alpha;
  if (blur) dst.filter = `blur(${blur}px)`;
  dst.drawImage(maskCanvas, 0, 0);
  dst.restore();
}

const bandCanvas = canvasEl(DECAL_PX), bandCtx = bandCanvas.getContext('2d');
function edgeBand(o, dy, color) {
  const S = DECAL_PX, b = bandCtx;
  b.clearRect(0, 0, S, S);
  b.globalCompositeOperation = 'source-over';
  b.drawImage(o.canvas, 0, 0);
  b.globalCompositeOperation = 'destination-out';
  b.drawImage(o.canvas, 0, -dy);
  b.globalCompositeOperation = 'source-in';
  b.fillStyle = color;
  b.fillRect(0, 0, S, S);
  b.globalCompositeOperation = 'source-over';
  o.save();
  o.filter = 'blur(2px)';
  o.globalCompositeOperation = 'source-atop';
  o.drawImage(bandCanvas, 0, 0);
  o.restore();
}

async function paintDecal(id) {
  const loc = findById(LOCS, id), st = state.deco[id], d = decals[id];
  const S = DECAL_PX, o = d.octx, g = d.ctx;
  let font = null;
  if (st.type === 'text') {
    font = findById(FONTS, st.font);
    try { await document.fonts.load(`${font.weight} 64px "${font.family}"`); } catch { /* fall back to sans-serif */ }
  }
  o.clearRect(0, 0, S, S);
  g.clearRect(0, 0, S, S);
  const boxW = (S * loc.boxW * st.size) / DECAL_ROOM, boxH = (S * loc.boxH * st.size) / DECAL_ROOM;
  // Position sliders (-1..1) move the artwork within the room left around it.
  const cx = S / 2 + st.offX * Math.max(0, S / 2 - boxW / 2), cy = S / 2 - st.offY * Math.max(0, S / 2 - boxH * 0.7);
  let drew = false, stitchAlpha = 0.15, aw = 0, ah = 0, pcx = cx, pcy = cy;
  const fin = st.finish;

  if (st.type === 'text' && st.text.trim()) {
    const lines = st.text.split('\n').map((s) => s.trim()).filter(Boolean).slice(0, 2);
    let px = boxH / lines.length / 1.1;
    const setFont = () => { o.font = `${font.weight} ${px}px "${font.family}", sans-serif`; };
    setFont();
    const widest = Math.max(...lines.map((l) => o.measureText(l).width));
    if (widest > boxW) { px *= boxW / widest; setFont(); }
    o.fillStyle = fin === 'leather' ? LEATHER.burn : colorById(st.thread).hex;
    o.textAlign = 'center';
    o.textBaseline = 'middle';
    const lh = px * 1.1;
    lines.forEach((l, i) => o.fillText(l, cx, cy + (i - (lines.length - 1) / 2) * lh));
    aw = Math.min(boxW, widest * (px / (boxH / lines.length / 1.1)));
    ah = lh * lines.length;
    drew = true;
  } else if (st.type === 'logo' && st.logoImg) {
    const im = st.logoImg;
    const iw = im.naturalWidth || 512, ih = im.naturalHeight || 512;
    const k = Math.min(boxW / iw, (boxH * 1.4) / ih);
    const dw = iw * k, dh = ih * k;
    o.drawImage(im, cx - dw / 2, cy - dh / 2, dw, dh);
    aw = dw;
    ah = dh;
    drew = true;
    stitchAlpha = 0.07;
    // Measure the visible part of the logo (ignoring empty space in the file) so patches fit it snugly.
    // For leather, burn each pixel by how dark it is, so white parts stay leather and detail is kept.
    const x0 = Math.max(0, Math.floor(cx - dw / 2)), y0 = Math.max(0, Math.floor(cy - dh / 2));
    const rw = Math.min(S - x0, Math.ceil(dw) + 1), rh = Math.min(S - y0, Math.ceil(dh) + 1);
    const img = o.getImageData(x0, y0, rw, rh), px = img.data;
    let minX = rw, minY = rh, maxX = -1, maxY = -1;
    const [br, bg, bb] = [1, 3, 5].map((i) => parseInt(LEATHER.burn.slice(i, i + 2), 16));
    for (let y = 0; y < rh; y++) {
      for (let x = 0; x < rw; x++) {
        const i = (y * rw + x) * 4, a = px[i + 3];
        if (a > 24) {
          if (x < minX) minX = x; if (x > maxX) maxX = x;
          if (y < minY) minY = y; if (y > maxY) maxY = y;
        }
        if (fin === 'leather' && a) {
          const lum = (0.3 * px[i] + 0.59 * px[i + 1] + 0.11 * px[i + 2]) / 255;
          px[i] = br; px[i + 1] = bg; px[i + 2] = bb;
          px[i + 3] = a * Math.min(1, 1.15 - lum);
        }
      }
    }
    if (fin === 'leather') o.putImageData(img, x0, y0);
    if (maxX >= 0) {
      aw = maxX - minX + 1;
      ah = maxY - minY + 1;
      pcx = x0 + (minX + maxX + 1) / 2;
      pcy = y0 + (minY + maxY + 1) / 2;
    }
  }

  // Thread texture clipped to the artwork: diagonal satin lines, bolder for puff, a fine weave for woven.
  const texture = (gap, width, alpha, cross) => {
    o.save();
    o.globalCompositeOperation = 'source-atop';
    o.lineWidth = width;
    let k = 0;
    for (let x = -S; x < S * 2; x += gap, k++) {
      o.strokeStyle = k % 2 ? `rgba(255,255,255,${alpha})` : `rgba(0,0,0,${alpha})`;
      o.beginPath(); o.moveTo(x, 0); o.lineTo(x + S * 0.55, S); o.stroke();
      if (cross) { o.beginPath(); o.moveTo(x, S); o.lineTo(x + S * 0.55, 0); o.stroke(); }
    }
    o.restore();
  };
  // Same speckle every redraw, so it doesn't flicker while sliders move.
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const h = d.hctx;
  h.fillStyle = '#000';
  h.fillRect(0, 0, S, S);
  let bump = 1, rough = 0.7;

  // Patch shape around the visible part of the artwork.
  const pad = Math.min(aw, ah) * 0.2 + 10;
  const pw = Math.min(S, aw + pad * 2), ph = Math.min(S, ah + pad * 2), px0 = pcx - pw / 2, py0 = pcy - ph / 2, pmin = Math.min(pw, ph);
  const patchPath = (ctx, r, inset = 0) => {
    ctx.beginPath();
    ctx.roundRect(px0 + inset, py0 + inset, pw - inset * 2, ph - inset * 2, Math.max(1, r - inset));
  };
  // The patch sits on the fabric: a soft, tight contact shadow just around its edge.
  const contact = (r) => {
    g.save();
    g.filter = 'blur(4px)';
    g.fillStyle = 'rgba(0,0,0,0.5)';
    patchPath(g, r, -1.5);
    g.fill();
    g.restore();
  };

  if (drew) {
    if (fin === 'leather') {
      const r = pmin * 0.1;
      contact(r);
      // Thickness: the cut side of the leather shows just below the top face.
      const th = Math.max(2, pmin * 0.012);
      g.save();
      g.fillStyle = '#5c361a';
      g.translate(0, th);
      patchPath(g, r);
      g.fill();
      g.restore();
      g.save();
      patchPath(g, r);
      g.clip();
      g.fillStyle = LEATHER.hex;
      g.fillRect(px0, py0, pw, ph);
      // Natural leather: gently uneven tanning, then a very fine grain.
      for (let i = 0; i < 30; i++) {
        const bx = px0 + rnd() * pw, by = py0 + rnd() * ph, br = (0.15 + rnd() * 0.35) * Math.max(pw, ph);
        const gr = g.createRadialGradient(bx, by, 0, bx, by, br);
        gr.addColorStop(0, rnd() < 0.6 ? 'rgba(90,45,15,0.08)' : 'rgba(255,225,180,0.06)');
        gr.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = gr;
        g.fillRect(px0, py0, pw, ph);
      }
      for (let i = 0; i < 6000; i++) {
        g.fillStyle = rnd() < 0.65 ? `rgba(70,35,12,${0.03 + rnd() * 0.05})` : `rgba(255,232,200,${0.02 + rnd() * 0.04})`;
        g.fillRect(px0 + rnd() * pw, py0 + rnd() * ph, 1.2, 1.2);
      }
      // Burnished edge: a thin darker line where the leather was cut and pressed.
      g.filter = 'blur(1.5px)';
      g.strokeStyle = 'rgba(70,35,12,0.7)';
      g.lineWidth = Math.max(3, pmin * 0.025);
      patchPath(g, r);
      g.stroke();
      g.restore();
      // Laser burn: a faint scorched halo, then the crisp burned design.
      silhouette(g, d.off, '#3a1d0a', { alpha: 0.4, blur: 2.5 });
      g.drawImage(d.off, 0, 0);
      // Height: a thick patch with rounded cut edges; the design is burned in below the surface.
      h.save();
      h.filter = `blur(${Math.max(1.5, pmin * 0.007)}px)`;
      h.fillStyle = '#fff';
      patchPath(h, r, 3);
      h.fill();
      h.restore();
      silhouette(h, d.off, '#000', { alpha: 0.6, blur: 1 });
      h.save();
      patchPath(h, r);
      h.clip();
      for (let i = 0; i < 6000; i++) {
        h.fillStyle = `rgba(0,0,0,${0.04 + rnd() * 0.06})`;
        h.fillRect(px0 + rnd() * pw, py0 + rnd() * ph, 1.5, 1.5);
      }
      h.restore();
      bump = 1.4;
      rough = 0.6;
    } else if (fin === 'rubber') {
      // Molded PVC: smooth patch, thick rounded edge, a raised rim and a raised design with a soft sheen.
      const r = pmin * 0.18, pc = colorById(st.patch).hex, th = Math.max(2, pmin * 0.016);
      const e = Math.max(2, Math.min(5, ah * 0.018));
      edgeBand(o, -e, 'rgba(255,255,255,0.35)');
      edgeBand(o, e, 'rgba(0,0,0,0.35)');
      contact(r);
      g.save();
      g.translate(0, th);
      patchPath(g, r);
      g.fillStyle = pc;
      g.fill();
      g.fillStyle = 'rgba(0,0,0,0.4)';
      g.fill();
      g.restore();
      g.save();
      patchPath(g, r);
      g.fillStyle = pc;
      g.fill();
      g.clip();
      const sh = g.createLinearGradient(0, py0, 0, py0 + ph);
      sh.addColorStop(0, 'rgba(255,255,255,0.16)');
      sh.addColorStop(0.5, 'rgba(255,255,255,0)');
      sh.addColorStop(1, 'rgba(0,0,0,0.12)');
      g.fillStyle = sh;
      g.fillRect(px0, py0, pw, ph);
      const rimW = Math.max(4, pmin * 0.03);
      g.lineWidth = rimW;
      g.strokeStyle = 'rgba(255,255,255,0.14)';
      patchPath(g, r, rimW * 1.6);
      g.stroke();
      g.restore();
      g.drawImage(d.off, 0, 0);
      // Height: rounded molded edge, a raised rim, and the design raised above the face.
      h.save();
      h.filter = `blur(${Math.max(2, pmin * 0.018)}px)`;
      h.fillStyle = '#888';
      patchPath(h, r, 2);
      h.fill();
      h.restore();
      h.save();
      h.filter = 'blur(1.5px)';
      h.lineWidth = rimW;
      h.strokeStyle = '#ccc';
      patchPath(h, r, rimW * 1.6);
      h.stroke();
      h.restore();
      silhouette(h, d.off, '#fff', { blur: 2 });
      bump = 2.2;
      rough = 0.38;
    } else if (fin === 'woven') {
      const r = pmin * 0.14, pc = colorById(st.patch).hex;
      texture(2, 1, 0.09, true);
      contact(r);
      g.save();
      g.fillStyle = pc;
      patchPath(g, r);
      g.fill();
      g.clip();
      // Fine woven texture across the whole patch.
      g.lineWidth = 1;
      for (let k = 0; k < S; k += 3) {
        g.strokeStyle = 'rgba(0,0,0,0.07)';
        g.beginPath(); g.moveTo(k, 0); g.lineTo(k, S); g.stroke();
        g.strokeStyle = 'rgba(255,255,255,0.05)';
        g.beginPath(); g.moveTo(0, k); g.lineTo(S, k); g.stroke();
      }
      g.restore();
      g.drawImage(d.off, 0, 0);
      // Merrowed edge: thread wrapped tightly around the border, slightly darker or lighter than the patch.
      const bw = Math.max(7, pmin * 0.06);
      const lum = (0.3 * parseInt(pc.slice(1, 3), 16) + 0.59 * parseInt(pc.slice(3, 5), 16) + 0.11 * parseInt(pc.slice(5, 7), 16)) / 255;
      g.save();
      g.lineWidth = bw;
      g.strokeStyle = pc;
      patchPath(g, r, bw / 2);
      g.stroke();
      g.strokeStyle = lum < 0.4 ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.14)';
      g.stroke();
      g.setLineDash([1.6, 1.6]);
      g.strokeStyle = 'rgba(0,0,0,0.3)';
      g.stroke();
      g.restore();
      // Height: a thin patch, the art slightly raised, and a thick rolled border.
      h.save();
      h.fillStyle = '#666';
      patchPath(h, r, 1);
      h.fill();
      h.restore();
      silhouette(h, d.off, '#999');
      h.save();
      h.filter = 'blur(2.5px)';
      h.lineWidth = bw;
      h.strokeStyle = '#fff';
      patchPath(h, r, bw / 2);
      h.stroke();
      h.restore();
      h.save();
      h.lineWidth = bw;
      h.setLineDash([1.6, 1.6]);
      h.strokeStyle = 'rgba(0,0,0,0.4)';
      patchPath(h, r, bw / 2);
      h.stroke();
      h.restore();
      bump = 1.8;
      rough = 0.78;
    } else {
      const puff = fin === 'puff';
      texture(puff ? 8 : 5, puff ? 3 : 2, puff ? stitchAlpha * 1.6 : stitchAlpha);
      if (puff) {
        // Rounded foam edges: lit along the top of each stroke, shaded along the bottom.
        // Edge size follows the artwork, so small logo details don't get smeared.
        const e = Math.max(2, Math.min(6, ah * 0.02));
        edgeBand(o, -e, 'rgba(255,255,255,0.35)');
        edgeBand(o, e * 1.2, 'rgba(0,0,0,0.4)');
      }
      // A small, tight shadow: thread sits on the fabric, it doesn't float above it.
      g.save();
      g.shadowColor = 'rgba(0,0,0,0.45)';
      g.shadowBlur = puff ? 6 : 2.5;
      g.shadowOffsetY = puff ? 3 : 1;
      g.drawImage(d.off, 0, 0);
      g.restore();
      // Height: raised thread with satin ridges; puff is domed.
      silhouette(h, d.off, '#fff', { blur: puff ? 3 : 0.8 });
      h.save();
      h.globalCompositeOperation = 'source-atop';
      h.lineWidth = puff ? 3 : 2;
      h.strokeStyle = 'rgba(0,0,0,0.35)';
      for (let x = -S; x < S * 2; x += puff ? 8 : 5) { h.beginPath(); h.moveTo(x, 0); h.lineTo(x + S * 0.55, S); h.stroke(); }
      h.restore();
      bump = puff ? 3 : 1.5;
      rough = 0.42;
    }
  }
  d.mat.bumpScale = bump;
  d.mat.roughness = rough;
  d.htex.needsUpdate = true;
  d.tex.needsUpdate = true;
  d.visible = drew;
  if (d.mesh) d.mesh.visible = drew;
}

// ---------------------------------------------------------------------------
// Build / rebuild the cap
// ---------------------------------------------------------------------------
let hat = null;

const RECEIVE_SHADOW = new Set(['crown', 'brim', 'underbrim', 'button', 'strap', 'rope', 'rope2', 'hatband']);
function addMesh(group, geo, mat, zone, { shadow = true } = {}) {
  const m = new THREE.Mesh(geo, mat);
  m.userData.zone = zone;
  m.castShadow = shadow;
  // Outside parts take shadows (e.g. the brim shades the front of the crown, as in a real photo). The inside
  // doesn't, or the crown would put the whole lining in deep shadow and you couldn't see it.
  m.receiveShadow = shadow && RECEIVE_SHADOW.has(zone);
  group.add(m);
  return m;
}

let builtFlex = false;
function buildHat() {
  if (hat) {
    scene.remove(hat);
    hat.traverse((o) => o.geometry && o.geometry.dispose());
  }
  const newH = findById(PROFILES, state.profile).h;
  if (newH !== H || isFlex() !== builtFlex) {
    // Crown height or back opening changed: re-measure the crown and redraw the perforations.
    H = newH;
    builtFlex = isFlex();
    buildThetaTables();
    for (const k of Object.keys(perfTex)) { perfTex[k].dispose(); delete perfTex[k]; }
    applyPerforation();
    rebuildPanelMap();
    paintPanels();
  }
  hat = new THREE.Group();
  const v = new THREE.Vector3();

  // Crown (all 7 panels, colored by texture) + lining
  addMesh(hat, crownGeometry(), mats.crown, 'crown');
  addMesh(hat, crownGeometry(0.985), mats.lining, 'lining', { shadow: false });

  // Double top-stitching along every seam
  for (const path of seamPaths()) {
    const pts = path.map(([phi, t, xOff = 0]) => {
      const p = crownPoint(phi, t, new THREE.Vector3(), 1.0025); // thread sits down in the fabric
      p.x += xOff;
      return p;
    });
    addMesh(hat, stitchGeometry(pts), mats.stitch, 'stitching', { shadow: false });
  }

  // Top button
  const btn = addMesh(hat, new THREE.SphereGeometry(0.075, 24, 12), mats.button, 'button');
  btn.scale.set(1, 0.4, 1);
  btn.position.set(0, H + 0.004, 0);

  // Brim: top, underside, outer edge, stitch rows
  const brimFn = (yOff) => (u, vv, pt) => { brimPoint(-BRIM_HALF + 2 * BRIM_HALF * u, vv, pt, yOff); return [u, vv]; };
  addMesh(hat, gridGeometry(80, 16, brimFn(0), true), mats.brim, 'brim');
  addMesh(hat, gridGeometry(80, 16, brimFn(-0.024), true), mats.underbrim, 'underbrim');
  // Outer edge: the fabric wraps round the stiff insert, so it is a soft half-round, not a sharp cut.
  const BT = 0.024, edgeA = new THREE.Vector3(), edgeB = new THREE.Vector3();
  addMesh(hat, gridGeometry(80, 8, (u, vv, pt) => {
    const phi = -BRIM_HALF + 2 * BRIM_HALF * u;
    brimPoint(phi, 1, edgeA);
    brimPoint(phi, 0.98, edgeB);
    const ox = edgeA.x - edgeB.x, oz = edgeA.z - edgeB.z, len = Math.hypot(ox, oz) || 1;
    const a = Math.PI / 2 - Math.PI * vv; // from the top, round the outside, to the underside
    brimPoint(phi, 1, pt, -BT / 2 + (BT / 2) * Math.sin(a));
    pt.x += (ox / len) * (BT / 2) * Math.cos(a);
    pt.z += (oz / len) * (BT / 2) * Math.cos(a);
    return [u, vv];
  }), mats.rim, 'brim');
  // Inner edge: close the brim where it meets the crown, so you can't see light through it from below.
  addMesh(hat, gridGeometry(80, 1, (u, vv, pt) => {
    brimPoint(-BRIM_HALF + 2 * BRIM_HALF * u, 0, pt, vv ? -BT : 0);
    return [u, vv];
  }), mats.rim, 'brim');
  const brimRows = findById(BRIM_ROWS, state.brimRows).n;
  for (const rv of range(0.2, 0.84, brimRows - 1)) {
    const pts = [];
    for (let k = 0; k <= 80; k++) pts.push(brimPoint(-BRIM_HALF * 0.94 + 2 * BRIM_HALF * 0.94 * (k / 80), rv, new THREE.Vector3(), 0.0018));
    addMesh(hat, stitchGeometry(pts, 0.0028), mats.stitch, 'stitching', { shadow: false });
  }

  if (state.rope !== 'none') addRope();
  if (state.hatband !== 'none') addHatband();

  addInside();

  // The contact shadow sits just under the brim (a pre-curved brim reaches lower at the sides).
  ground.position.y = state.brim === 'curved' ? -0.17 : -0.05;

  // Back strap and closure (flex fit has neither)
  if (!isFlex()) addStrap(v);

  // Decal overlays
  for (const loc of LOCS) {
    const d = decals[loc.id];
    d.mesh = new THREE.Mesh(decalGeometry(loc), d.mat);
    d.mesh.renderOrder = 2;
    d.mesh.visible = d.visible;
    d.mesh.raycast = () => {};
    hat.add(d.mesh);
  }

  scene.add(hat);
  renderer.shadowMap.needsUpdate = true;
}

// Golf rope: runs across the brim a little in front of the crown seam, and its ends dive into the seam.
// It is three strands twisted round each other, like real rope.
function addRope() {
  const R = 0.02, pts = [];
  for (let k = 0; k <= 60; k++) {
    const s = k / 60, phi = -BRIM_HALF * 0.9 + 2 * BRIM_HALF * 0.9 * s;
    const out = Math.min(1, Math.sin(Math.PI * s) * 4); // 0 at the ends (tucked in), 1 across the front
    pts.push(brimPoint(phi, 0.1 * out, new THREE.Vector3(), R * out - 0.004));
  }
  const center = new THREE.CatmullRomCurve3(pts);
  // One full twist about every 3 rope widths; each strand sits round the middle and turns along the rope.
  const turns = Math.round(center.getLength() / (R * 6)), samples = turns * 24;
  const frames = center.computeFrenetFrames(samples, false);
  for (let strand = 0; strand < 3; strand++) {
    const sp = [];
    for (let k = 0; k <= samples; k++) {
      const s = k / samples, a = s * turns * TAU + (strand * TAU) / 3;
      const p = center.getPointAt(s);
      p.addScaledVector(frames.normals[k], Math.cos(a) * R * 0.5).addScaledVector(frames.binormals[k], Math.sin(a) * R * 0.5);
      sp.push(p);
    }
    addMesh(hat, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(sp), samples * 2, R * 0.55, 10), ...(state.rope === 'rope2' && strand === 1 ? [mats.rope2, 'rope2'] : [mats.rope, 'rope']));
  }
}

// Hat band: a strap about 1.6 cm tall sitting on the crown just above the brim, running from one
// rear-panel seam round the front to the other. Stitched along both edges; a brass rivet holds each end.
function addHatband() {
  const kind = state.hatband, F0 = 0.025, F1 = 0.185, END = SIDE_SEAM - 0.02, OUT = 1.012;
  const m = mats.hatband, tex = hatbandTexture(kind === 'denim' ? 'denim' : kind === 'tooled' ? 'tooled' : 'leather');
  // Band length (at mid height) over its height, so one texture tile is square.
  const a = new THREE.Vector3(), b = new THREE.Vector3();
  let len = 0;
  for (let k = 0; k < 80; k++) {
    crownPoint(-END + (2 * END * k) / 80, tAtHeight(-END + (2 * END * k) / 80, 0.1), a);
    crownPoint(-END + (2 * END * (k + 1)) / 80, tAtHeight(-END + (2 * END * (k + 1)) / 80, 0.1), b);
    len += a.distanceTo(b);
  }
  tex.repeat.set(Math.round(len / ((F1 - F0) * H)), 1);
  m.map = tex;
  m.bumpMap = tex;
  m.bumpScale = { leather: 0.6, tooled: 2, denim: 0.8 }[kind];
  m.roughness = kind === 'denim' ? 0.92 : 0.55;
  m.needsUpdate = true;
  const at = (phi, f, p, scale) => crownPoint(phi, tAtHeight(phi, f), p, scale);
  // Face of the band, then its top and bottom edges (the strap's thickness).
  addMesh(hat, gridGeometry(160, 6, (u, v, p) => { at(-END + 2 * END * u, F0 + (F1 - F0) * v, p, OUT); return [u, v]; }), m, 'hatband');
  for (const f of [F0, F1]) {
    addMesh(hat, gridGeometry(160, 1, (u, v, p) => { at(-END + 2 * END * u, f, p, v ? OUT : 1.0); return [u, f === F1 ? 0.99 : 0.01]; }), m, 'hatband', { shadow: false });
  }
  // Square ends.
  for (const s of [-1, 1]) {
    addMesh(hat, gridGeometry(1, 6, (u, v, p) => { at(s * END, F0 + (F1 - F0) * v, p, u ? OUT : 1.0); return [0, v]; }), m, 'hatband', { shadow: false });
  }
  // Stitch rows just inside each edge.
  for (const f of [F0 + 0.022, F1 - 0.022]) {
    const pts = [];
    for (let k = 0; k <= 120; k++) pts.push(at(-END * 0.985 + 2 * END * 0.985 * (k / 120), f, new THREE.Vector3(), OUT + 0.0015));
    addMesh(hat, stitchGeometry(pts, 0.003), mats.stitch, 'stitching', { shadow: false });
  }
  // A brass rivet at each end, facing out from the crown.
  const up = new THREE.Vector3(0, 1, 0);
  for (const s of [-1, 1]) {
    const phi = s * (END - 0.05), f = (F0 + F1) / 2;
    const p = at(phi, f, new THREE.Vector3(), OUT), n = at(phi, f, new THREE.Vector3(), OUT + 0.1).sub(p).normalize();
    const r = addMesh(hat, new THREE.SphereGeometry(0.016, 20, 10, 0, TAU, 0, Math.PI / 2), mats.brass, 'hatband', { shadow: false });
    r.scale.set(1, 0.5, 1);
    r.position.copy(p);
    r.quaternion.setFromUnitVectors(up, n);
  }
}

// Sweatband around the inside of the bottom edge, and the woven label just above it at the front.
const BAND_T = 0.075; // band height (about 1.2 cm up the crown)
function addInside() {
  const padded = state.sweatband === 'padded';
  const inner = padded ? 0.952 : 0.972, outer = 1.003; // the bottom edge closes the gap up to the outer fabric
  mats.sweat.map = sweatTex[state.sweatband];
  mats.sweat.needsUpdate = true;
  const band = (scale, t0, t1) => (u, v, p) => {
    const phi = -Math.PI + TAU * u, tm = tMin(phi);
    crownPoint(phi, tm + t0 + (t1 - t0) * v, p, scale);
    return [u * 36, v];
  };
  // Inner face, plus thin bottom and top edges so it has thickness.
  addMesh(hat, gridGeometry(220, 6, band(inner, 0.002, BAND_T)), mats.sweat, 'lining', { shadow: false });
  for (const tt of [0.002, BAND_T]) {
    addMesh(hat, gridGeometry(220, 1, (u, v, p) => {
      const phi = -Math.PI + TAU * u;
      crownPoint(phi, tMin(phi) + tt, p, inner + (outer - inner) * v);
      return [u * 36, v * 0.2];
    }), mats.sweat, 'lining', { shadow: false });
  }
  if (state.insideLabel !== 'none') {
    // Centered at the front, facing in; u runs right-to-left round the cap so it reads correctly from inside.
    const span = 0.5, t0 = BAND_T + 0.035, t1 = t0 + 0.105;
    addMesh(hat, gridGeometry(24, 4, (u, v, p) => {
      const phi = span / 2 - span * u;
      crownPoint(phi, tMin(phi) + t0 + (t1 - t0) * v, p, 0.979);
      return [u, v];
    }), mats.label, 'lining', { shadow: false });
  }
}

function addStrap(v) {
  const w = ARCH_HALF * 1.1;
  addMesh(hat, gridGeometry(40, 1, (u, vv, pt) => {
    const phi = Math.PI - w + 2 * w * u;
    const [bx, bz] = baseXZ(phi);
    pt.set(bx * 1.014, vv * 0.085, bz * 1.014);
    return [u, vv];
  }), mats.strap, 'strap');
  const onRing = (mesh, phi, y, scale) => {
    const [bx, bz] = baseXZ(phi);
    mesh.position.set(bx * scale, y, bz * scale);
    mesh.lookAt(v.copy(mesh.position).multiply(new THREE.Vector3(2, 1, 2)));
    hat.add(mesh);
    return mesh;
  };
  const hw = (geo, mat) => { const m = new THREE.Mesh(geo, mat); m.userData.zone = 'strap'; m.castShadow = true; return m; };
  if (state.closure === 'buckle') {
    onRing(hw(new THREE.BoxGeometry(0.16, 0.06, 0.008), mats.strap), Math.PI + 0.26, 0.038, 1.026);
    onRing(hw(new THREE.BoxGeometry(0.11, 0.09, 0.018), mats.metal), Math.PI + 0.1, 0.038, 1.032);
  } else if (state.closure === 'snap') {
    onRing(hw(new THREE.BoxGeometry(0.42, 0.06, 0.008), mats.strap), Math.PI, 0.038, 1.024);
    const stud = new THREE.CylinderGeometry(0.014, 0.014, 0.02, 16).rotateX(Math.PI / 2);
    for (let k = 0; k < 6; k++) onRing(hw(stud, mats.strap), Math.PI - 0.17 + k * 0.068, 0.038, 1.034);
  } else {
    onRing(hw(new THREE.BoxGeometry(0.28, 0.068, 0.012), mats.strap), Math.PI - 0.05, 0.038, 1.026);
  }
}

// ---------------------------------------------------------------------------
// Camera moves, picking, highlight
// ---------------------------------------------------------------------------
let camGoal = null;
function focus(dir) {
  const dist = camera.position.distanceTo(controls.target);
  camGoal = new THREE.Spherical().setFromVector3(new THREE.Vector3(...dir).normalize().multiplyScalar(dist));
}
controls.addEventListener('start', () => { camGoal = null; });

let flash = { mats: [], t: 0 };
let panelFlashTimer = 0;
function flashZone(zone) {
  for (const m of flash.mats) m.emissive && m.emissive.setScalar(0);
  flash = { mats: zoneMaterials(zone), t: 1 };
  if (CROWN_ZONES.includes(zone)) {
    // Crown panels share one material, so briefly repaint the chosen panels lighter.
    clearTimeout(panelFlashTimer);
    paintPanels(zone);
    panelFlashTimer = setTimeout(() => paintPanels(), 350);
  }
}

const raycaster = new THREE.Raycaster();
let downAt = null;
canvas.addEventListener('pointerdown', (e) => { downAt = [e.clientX, e.clientY]; });
canvas.addEventListener('pointerup', (e) => {
  if (!downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 5) return;
  const r = canvas.getBoundingClientRect();
  raycaster.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), camera);
  const hit = raycaster.intersectObject(hat, true).find((h) => h.object.userData.zone);
  if (!hit) return;
  let zone = hit.object.userData.zone;
  // Clicking inside the cap (lining, sweatband or label) opens the inside options.
  if (zone === 'lining') {
    state.tab = 'personalize';
    state.inside = true;
    render();
    return;
  }
  if (zone === 'crown') zone = PANEL_ZONE[panelAt(-Math.PI + TAU * hit.uv.x, hit.uv.y)];
  selectZone(zone, { moveCamera: false });
  state.tab = 'colors';
  render();
});

function resize() {
  const { clientWidth: w, clientHeight: h } = ref('stage');
  if (!w || !h) return;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(ref('stage'));

function tick() {
  if (camGoal) {
    const off = camera.position.clone().sub(controls.target);
    const cur = new THREE.Spherical().setFromVector3(off);
    const dTheta = Math.atan2(Math.sin(camGoal.theta - cur.theta), Math.cos(camGoal.theta - cur.theta));
    const dPhi = camGoal.phi - cur.phi;
    cur.theta += dTheta * 0.12;
    cur.phi += dPhi * 0.12;
    cur.radius += (camGoal.radius - cur.radius) * 0.12;
    camera.position.setFromSpherical(cur).add(controls.target);
    if (Math.abs(dTheta) < 0.002 && Math.abs(dPhi) < 0.002) camGoal = null;
  }
  if (flash.t > 0) {
    flash.t = Math.max(0, flash.t - 0.03);
    const k = Math.sin(flash.t * Math.PI) * 0.35;
    for (const m of flash.mats) m.emissive && m.emissive.setScalar(k);
  }
  controls.update();
  renderer.render(scene, camera);
  requestAnimationFrame(tick);
}

// Renders a fixed 3/4 view and returns it as a PNG blob (for the cart and downloads).
function snapshot() {
  const saved = camera.position.clone();
  const dist = saved.distanceTo(controls.target);
  camera.position.copy(new THREE.Vector3(...SNAPSHOT_VIEW).normalize().multiplyScalar(Math.min(dist, 5.4)).add(controls.target));
  camera.lookAt(controls.target);
  renderer.render(scene, camera);
  // Read the picture straight away (synchronously), right after drawing it.
  const bin = atob(canvas.toDataURL('image/png').split(',')[1]);
  camera.position.copy(saved);
  camera.lookAt(controls.target);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return Promise.resolve(new Blob([bytes], { type: 'image/png' }));
}

// ---------------------------------------------------------------------------
// Pricing & order properties
// ---------------------------------------------------------------------------
function decoActive(st) {
  return (st.type === 'text' && st.text.trim()) || (st.type === 'logo' && st.logoImg);
}
function priceLines() {
  const lines = [{ label: 'Custom 7-panel cap', amt: SHOP.basePrice }];
  const f = findById(FABRICS, state.fabric);
  if (f.price) lines.push({ label: f.name, amt: f.price });
  const pats = [...new Set(PATTERN_ZONES.map((z) => patternById(state.colors[z])?.name).filter(Boolean))];
  if (pats.length) lines.push({ label: `Pattern fabric (${pats.join(', ')})`, amt: PATTERN_PRICE });
  const rope = findById(ROPES, state.rope);
  if (rope.price) lines.push({ label: rope.name, amt: rope.price });
  const band = findById(HATBANDS, state.hatband);
  if (band.price) lines.push({ label: `${band.name} hat band`, amt: band.price });
  for (const [list, key, label] of [[SWEATBANDS, 'sweatband'], [INSIDE_LABELS, 'insideLabel', 'Custom inside label'], [SEAM_TAPES, 'seamTape', 'Printed seam tape']]) {
    const o = findById(list, state[key]);
    if (o.price) lines.push({ label: label || o.name, amt: o.price });
  }
  let spots = 0;
  for (const loc of LOCS) {
    const st = state.deco[loc.id];
    if (!decoActive(st)) continue;
    // The first decorated spot is included in the cap price; more spots are extra.
    const what = st.type === 'text' ? `${loc.name} embroidered text` : `${loc.name} logo`;
    lines.push(spots++ === 0 ? { label: `${what} (included)`, amt: 0 } : { label: what, amt: PRICING.extraSpot });
    const f = findById(FINISHES, st.finish);
    if (f.price) lines.push({ label: `${loc.name} ${f.name.toLowerCase()}`, amt: f.price });
  }
  return lines;
}
const unitPrice = () => priceLines().reduce((s, l) => s + l.amt, 0);
// Price per cap after the bulk discount for the whole order.
const eachPrice = () => unitPrice() * (1 - (bulkTier(totalQty())?.off || 0));
const sizeSummary = () => (state.multi
  ? validSizeQty().filter(([, q]) => q).map(([id, q]) => `${findById(SIZES, id).name} × ${q}`).join(', ')
  : findById(SIZES, state.size).name);
const upcharge = () => unitPrice() - SHOP.basePrice;

// Where the artwork sits, in words for production ("centered", "moved 40% right, 20% up").
function placement(st) {
  const parts = [];
  if (Math.abs(st.offX) >= 0.05) parts.push(`${Math.round(Math.abs(st.offX) * 100)}% ${st.offX > 0 ? 'right' : 'left'}`);
  if (Math.abs(st.offY) >= 0.05) parts.push(`${Math.round(Math.abs(st.offY) * 100)}% ${st.offY > 0 ? 'up' : 'down'}`);
  return parts.length ? `moved ${parts.join(', ')} from center (as seen facing the hat)` : 'centered';
}

// The text printed on the inside label and seam tape.
const insideName = () => (state.insideLabel === 'custom' ? state.insideText.trim().toUpperCase() || 'YOUR TEXT' : BRAND_NAME);
function insideSummary() {
  const label = state.insideLabel === 'none' ? 'No inside label'
    : state.insideLabel === 'custom' ? `Inside label "${state.insideText.trim() || '(no text yet)'}"` : `${findById(INSIDE_LABELS, 'brand').name} inside label`;
  const tape = state.seamTape === 'printed' ? `seam tape printed "${insideName()}"` : 'plain seam tape';
  return `${findById(SWEATBANDS, state.sweatband).name} · ${label} · ${tape}`;
}

// A customer's own uploaded or pasted logo (not our catalog logos or picture-search icons, which have a src)
// needs the "I own this logo" box ticked before it can go in the cart.
const needsRights = () => LOCS.some((l) => { const st = state.deco[l.id]; return st.type === 'logo' && st.logoImg && !st.logoSrc; });

function orderProperties(designId) {
  const props = {
    'Design ID': designId,
    ...(catalogItem && { 'Shop hat': `${catalogItem.name}${designCode() === catalogStartCode ? '' : ' (customized)'}` }),
    Fabric: findById(FABRICS, state.fabric).name,
    Profile: findById(PROFILES, state.profile).name,
    Brim: findById(BRIMS, state.brim).name + (state.rope === 'none' ? '' : state.rope === 'rope2' ? ' with two-color golf rope' : ' with golf rope'),
    'Hat band': findById(HATBANDS, state.hatband).name,
    Perforation: findById(PERFORATIONS, state.perforation).name,
    Closure: findById(CLOSURES, state.closure).name,
    Stitching: `${findById(STITCH_SIZES, state.stitchSize).name} thread · ${findById(SEAM_ROWS, state.seamRows).name.toLowerCase()} rows on seams and brim join · ${findById(BRIM_ROWS, state.brimRows).name} on brim`,
    Inside: insideSummary(),
    Size: sizeSummary(),
  };
  for (const z of activeZones()) props[z.name] = colorById(state.colors[z.id]).name;
  for (const loc of LOCS) {
    const st = state.deco[loc.id];
    if (!decoActive(st)) continue;
    const finish = findById(FINISHES, st.finish).name + (['woven', 'rubber'].includes(st.finish) ? ` (${colorById(st.patch).name} patch)` : '');
    const color = st.finish === 'leather' ? '' : ` · ${colorById(st.thread).name} thread`;
    props[`${loc.name} decoration`] = st.type === 'text'
      ? `${finish} · Text "${st.text.trim().replace(/\n+/g, ' / ')}" · ${findById(FONTS, st.font).name} font${color} · ${Math.round(st.size * 100)}% size · ${placement(st)}`
      : `${finish} · Logo (${st.logoFile.name}) · ${Math.round(st.size * 100)}% size · ${placement(st)}`;
  }
  if (needsRights()) props['Logo rights'] = 'Customer confirmed they own the uploaded logo or have permission to use it';
  return props;
}

// ---------------------------------------------------------------------------
// Share links: the design (minus uploaded logos) is stored in the URL hash.
// ---------------------------------------------------------------------------
const STYLE_OPTIONS = { rope: ROPES, hatband: HATBANDS, fabric: FABRICS, profile: PROFILES, brim: BRIMS, perforation: PERFORATIONS, closure: CLOSURES, size: SIZES, stitchSize: STITCH_SIZES, seamRows: SEAM_ROWS, brimRows: BRIM_ROWS, sweatband: SWEATBANDS, insideLabel: INSIDE_LABELS, seamTape: SEAM_TAPES };

// The design as plain data. Logos are included only when they live in the catalog folder
// (a catalog hat's logo), since a customer's uploaded file can't travel in a link.
function designData() {
  const d = { colors: { ...state.colors }, deco: {} };  for (const k of Object.keys(STYLE_OPTIONS)) d[k] = state[k];
  // "Your pattern" travels only once it's saved in the catalog folder; before that, use its overall color.
  if (Object.values(d.colors).includes('upload')) {
    if (customPattern.src) d.pattern = { src: customPattern.src, repeat: customPattern.repeat };
    else for (const [z, c] of Object.entries(d.colors)) if (c === 'upload') d.colors[z] = customPattern.hex;
  }
  if (state.insideLabel === 'custom' && state.insideText.trim()) d.insideText = state.insideText;
  for (const loc of LOCS) {
    const st = state.deco[loc.id];
    const common = { size: st.size, offX: st.offX, offY: st.offY, finish: st.finish, patch: st.patch };
    if (st.type === 'text' && st.text.trim()) d.deco[loc.id] = { text: st.text, font: st.font, thread: st.thread, ...common };
    else if (st.type === 'logo' && st.logoImg && st.logoSrc) d.deco[loc.id] = { src: st.logoSrc, ...(ICON_SRC.test(st.logoSrc) && { thread: st.thread }), ...common };
  }
  return d;
}

function designCode() {
  const bytes = new TextEncoder().encode(JSON.stringify(designData()));
  return btoa(String.fromCharCode(...bytes));
}

// Returns an optional camera direction from the link (a view name or [x, y, z]). Unknown values are ignored.
function loadDesignFromHash() {
  const m = location.hash.match(/design=([^&]+)/);
  if (!m) return null;
  try {
    const json = new TextDecoder().decode(Uint8Array.from(atob(decodeURIComponent(m[1])), (c) => c.charCodeAt(0)));
    return applyDesign(JSON.parse(json));
  } catch {
    return null;
  }
}

// Logos waiting to be fetched from the catalog folder after a design is applied: [location id, path].
const pendingLogos = [];
let pendingPattern = null; // a catalog hat's pattern picture waiting to be fetched: { src, repeat }
const CATALOG_PATH = /^assets\/catalog\/[\w.-]+$/;

// ---------------------------------------------------------------------------
// Picture search: free icon libraries through the Iconify service (no key needed).
// Only libraries whose license allows selling the picture on a product without credit
// (MIT, Apache, ISC, CC0), and never brand-logo libraries.
// A chosen picture is stored as "icon:library:name", so it travels in share links.
// ---------------------------------------------------------------------------
const ICON_API = 'https://api.iconify.design';
const ICON_SRC = /^icon:[a-z0-9-]+:[a-z0-9-]+$/;
const ICON_LICENSES = new Set(['MIT', 'Apache-2.0', 'ISC', 'CC0-1.0']);
const ICON_SKIP = /^(simple-icons|logos|skill-icons|devicon|thesvg|selfhst|file-icons|vscode-icons|cib|bxl|fa\d*-brands|withicons-)/;
const iconSearch = { q: '', icons: [], busy: false, note: '' };

async function searchIcons(q) {
  q = q.trim().toLowerCase().slice(0, 40);
  if (!q) return;
  Object.assign(iconSearch, { q, icons: [], busy: true, note: '' });
  render();
  // "penguins" finds little and "bull skull" finds nothing, so also try "penguin" and each word.
  const tries = [q];
  if (q.endsWith('s')) tries.push(q.slice(0, -1));
  for (const w of q.split(/\s+/)) if (w !== q && w.length > 2) tries.push(w, ...(w.endsWith('s') ? [w.slice(0, -1)] : []));
  const found = new Set();
  try {
    for (const t of tries) {
      if (found.size >= 60) break;
      const j = await (await fetch(`${ICON_API}/search?query=${encodeURIComponent(t)}&limit=999`)).json();
      for (const id of j.icons) {
        const prefix = id.split(':')[0], lib = j.collections[prefix];
        if (lib && ICON_LICENSES.has(lib.license?.spdx) && !ICON_SKIP.test(prefix)) found.add(id);
      }
    }
    iconSearch.icons = [...found].slice(0, 60);
    if (!found.size) iconSearch.note = `No pictures found for “${q}”. Try a simpler word, like “bear” or “fish”.`;
  } catch {
    iconSearch.note = 'The picture search isn’t reachable right now. Check your internet connection and try again.';
  }
  if (iconSearch.q === q) { iconSearch.busy = false; render(); }
}

// Puts a searched picture on the hat. One-color pictures take the thread color.
// stillWanted() lets a newer tap cancel this one. Resolves true once the picture is on the hat.
let iconPickTicket = 0;
async function loadIcon(src, locId = state.loc, stillWanted = () => true) {
  const st = state.deco[locId], [, prefix, name] = src.split(':');
  let svg = st.iconSrc === src ? st.iconSvg : null;
  if (!svg) {
    const r = await fetch(`${ICON_API}/${prefix}/${name}.svg?height=512`);
    if (!r.ok) throw new Error('picture not found');
    svg = await r.text();
  }
  if (!stillWanted()) return false;
  Object.assign(st, { iconSrc: src, iconSvg: svg, iconMono: svg.includes('currentColor') });
  const colored = svg.replaceAll('currentColor', colorById(st.thread).hex);
  await loadLogo(new File([colored], `${name}.svg`, { type: 'image/svg+xml' }), locId, { quiet: true, src });
  return true;
}

function renderIconSearch() {
  const s = iconSearch;
  const grid = s.busy ? '<p class="hc-note">Searching…</p>'
    : s.note ? `<p class="hc-note">${esc(s.note)}</p>`
    : s.icons.length ? `<div class="hc-icons">${s.icons.map((id) => {
        const [p, n] = id.split(':');
        return `<button type="button" data-action="icon-pick" data-val="icon:${esc(id)}" title="${esc(n.replace(/-/g, ' '))}"><img src="${ICON_API}/${p}/${n}.svg?height=64" alt="${esc(n.replace(/-/g, ' '))}" loading="lazy"></button>`;
      }).join('')}</div>` : '';
  return `
    <h3>Find a picture <small>type anything, like “penguin” or “deer”</small></h3>
    <form class="hc-icon-search" data-form="icon-search">
      <input type="search" class="hc-input" name="q" value="${esc(s.q)}" placeholder="Search pictures" aria-label="Search pictures" maxlength="40">
      <button type="submit">Search</button>
    </form>
    ${grid}
    <p class="hc-or">or</p>`;
}

function applyDesign(d) {
  for (const [k, list] of Object.entries(STYLE_OPTIONS)) if (findById(list, d[k])) state[k] = d[k];
  if (typeof d.insideText === 'string') state.insideText = d.insideText.slice(0, 24);
  fixSize();
  // A catalog hat's own pattern picture: fetched after the design is applied (see loadPendingLogos).
  const savedPattern = typeof d.pattern?.src === 'string' && CATALOG_PATH.test(d.pattern.src);
  if (savedPattern) pendingPattern = { src: d.pattern.src, repeat: [2, 4, 8].includes(d.pattern.repeat) ? d.pattern.repeat : 4 };
  for (const z of ZONES) {
    const c = d.colors?.[z.id];
    if (COLORS.some((x) => x.id === c) || HEX_RE.test(c) || (PATTERN_ZONES.includes(z.id) && (patternById(c) || (c === 'upload' && savedPattern)))) state.colors[z.id] = c.toLowerCase();
  }
  for (const loc of LOCS) {
    const x = d.deco?.[loc.id];
    if (!x) continue;
    const common = {
      size: Math.min(1, Math.max(0.4, Number(x.size) || 0.85)),
      offX: Math.min(1, Math.max(-1, Number(x.offX) || 0)),
      offY: Math.min(1, Math.max(-1, Number(x.offY) || 0)),
      finish: findById(FINISHES, x.finish) ? x.finish : 'embroidered',
      patch: THREADS.some((c) => c.id === x.patch) ? x.patch : 'black',
    };
    if (typeof x.src === 'string' && (CATALOG_PATH.test(x.src) || ICON_SRC.test(x.src))) {
      Object.assign(state.deco[loc.id], { type: 'logo', ...common });
      if (THREADS.some((c) => c.id === x.thread)) state.deco[loc.id].thread = x.thread;
      pendingLogos.push([loc.id, x.src]);
      continue;
    }
    if (typeof x.text !== 'string') continue;
    Object.assign(state.deco[loc.id], {
      type: 'text',
      text: x.text.split('\n').slice(0, 2).join('\n').slice(0, 40),
      font: findById(FONTS, x.font) ? x.font : 'block',
      thread: THREADS.some((c) => c.id === x.thread) ? x.thread : 'white',
      ...common,
    });
  }
  if (['style', 'colors', 'personalize', 'review'].includes(d.tab)) state.tab = d.tab;
  if (LOCS.some((l) => l.id === d.loc)) state.loc = d.loc;
  if (d.loc === 'inside') state.inside = true;
  if (VIEWS[d.view]) return VIEWS[d.view];
  if (Array.isArray(d.view) && d.view.length === 3 && d.view.every(Number.isFinite)) return d.view;
  return null;
}

// ---------------------------------------------------------------------------
// Panel UI
// ---------------------------------------------------------------------------
const body = ref('body');

const seg = (key, opts) => `
  <div class="hc-seg" role="radiogroup">
    ${opts.map((o) => `<button type="button" role="radio" aria-checked="${state[key] === o.id}" data-action="set" data-key="${key}" data-val="${o.id}">${o.name}</button>`).join('')}
  </div>`;
const cards = (key, opts) => `
  <div class="hc-cards" role="radiogroup">
    ${opts.map((o) => `
      <button type="button" class="hc-card" role="radio" aria-checked="${state[key] === o.id}" data-action="set" data-key="${key}" data-val="${o.id}">
        <strong>${o.name}</strong><span>${o.desc}</span>
        <em>${o.price ? '+' + money(o.price) : 'Included'}</em>
      </button>`).join('')}
  </div>`;
const swatches = (list, selected, action) => `
  <div class="hc-swatches" role="radiogroup">
    ${list.map((c) => `<button type="button" class="hc-swatch" role="radio" aria-checked="${selected === c.id}" aria-label="${c.name}" title="${c.name}" style="${swatchStyle(c)}" data-action="${action}" data-val="${c.id}"></button>`).join('')}
  </div>`;

// ---------------------------------------------------------------------------
// Color wheel: hue around the circle, saturation outward, brightness on a slider
// ---------------------------------------------------------------------------
function hsvToHex(h, s, v) {
  const f = (n) => { const k = (n + h / 60) % 6; return v - v * s * Math.max(0, Math.min(k, 4 - k, 1)); };
  return '#' + [f(5), f(3), f(1)].map((x) => Math.round(x * 255).toString(16).padStart(2, '0')).join('');
}
function hexToHsv(hex) {
  const n = parseInt(hex.slice(1), 16);
  const r = ((n >> 16) & 255) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
  const max = Math.max(r, g, b), d = max - Math.min(r, g, b);
  let h = 0;
  if (d) {
    h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h = (h * 60 + 360) % 360;
  }
  return { h, s: max ? d / max : 0, v: max };
}

const WHEEL_PX = 400; // drawn at 2x the on-screen size for sharpness
const wheel = { h: 0, s: 0, v: 1, dragging: false };

function wheelHTML(hex) {
  Object.assign(wheel, hexToHsv(hex));
  return `
    <div class="hc-custom">
      <h3>Custom color <small>pick any color</small></h3>
      <div class="hc-wheel-wrap">
        <canvas class="hc-wheel" width="${WHEEL_PX}" height="${WHEEL_PX}" data-ref="wheel" aria-label="Color wheel. Drag to pick a color."></canvas>
        <span class="hc-wheel-dot" data-ref="wheel-dot"></span>
      </div>
      <label class="hc-label" for="hc-bright">Brightness</label>
      <input id="hc-bright" type="range" class="hc-bright" min="0" max="100" step="1" value="${Math.round(wheel.v * 100)}" data-input="bright" data-ref="bright">
      <div class="hc-hexrow">
        <span class="hc-chip" data-ref="custom-chip" style="--sw:${hex}"></span>
        <label class="hc-label" for="hc-hex">Color code</label>
        <input id="hc-hex" class="hc-input hc-hex" data-input="hex" data-ref="hex" value="${hex.toUpperCase()}" maxlength="7" spellcheck="false" autocomplete="off">
      </div>
      <p class="hc-note">Custom colors are matched to the closest fabric or thread we can source. We confirm the match with you before production.</p>
    </div>`;
}

function drawWheel() {
  const c = ref('wheel');
  if (!c) return;
  const g = c.getContext('2d'), S = WHEEL_PX, R = S / 2 - 2, img = g.createImageData(S, S), d = img.data;
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const dx = x - S / 2 + 0.5, dy = y - S / 2 + 0.5, r = Math.hypot(dx, dy);
      if (r > R + 1) continue;
      const n = parseInt(hsvToHex((Math.atan2(dy, dx) * 180 / Math.PI + 360) % 360, Math.min(1, r / R), wheel.v).slice(1), 16);
      const i = (y * S + x) * 4;
      d[i] = (n >> 16) & 255; d[i + 1] = (n >> 8) & 255; d[i + 2] = n & 255;
      d[i + 3] = Math.round(255 * Math.min(1, R + 1 - r)); // soft edge
    }
  }
  g.putImageData(img, 0, 0);
  ref('bright').style.setProperty('--full', hsvToHex(wheel.h, wheel.s, 1));
  placeWheelDot();
}

function placeWheelDot() {
  const dot = ref('wheel-dot');
  const a = wheel.h * Math.PI / 180;
  dot.style.left = `${50 + Math.cos(a) * wheel.s * 49}%`;
  dot.style.top = `${50 + Math.sin(a) * wheel.s * 49}%`;
  dot.style.background = hsvToHex(wheel.h, wheel.s, wheel.v);
}

// Set the current part to a custom color without rebuilding the panel (keeps the drag/slider alive).
function setCustomColor(hex, { fromHexBox = false } = {}) {
  state.colors[state.zone] = hex;
  applyColors();
  ref('custom-chip').style.setProperty('--sw', hex);
  if (!fromHexBox) ref('hex').value = hex.toUpperCase();
  ref('picked').textContent = colorById(hex).name;
  const row = root.querySelector(`.hc-zone-list [data-zone="${state.zone}"]`);
  if (row) {
    row.querySelector('.hc-chip').style.setProperty('--sw', hex);
    row.querySelector('small').textContent = colorById(hex).name;
  }
  root.querySelectorAll('.hc-swatch[aria-checked="true"]').forEach((b) => b.setAttribute('aria-checked', 'false'));
}

function setupWheel() {
  const c = ref('wheel');
  if (!c) return;
  drawWheel();
  const pick = (e) => {
    const r = c.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
    wheel.h = (Math.atan2(dy, dx) * 180 / Math.PI + 360) % 360;
    wheel.s = Math.min(1, Math.hypot(dx, dy) / (r.width / 2));
    if (wheel.v < 0.15) { wheel.v = 1; ref('bright').value = 100; drawWheel(); } // picking a hue on a black wheel would do nothing
    placeWheelDot();
    ref('bright').style.setProperty('--full', hsvToHex(wheel.h, wheel.s, 1));
    setCustomColor(hsvToHex(wheel.h, wheel.s, wheel.v));
  };
  c.addEventListener('pointerdown', (e) => { wheel.dragging = true; c.setPointerCapture(e.pointerId); pick(e); });
  c.addEventListener('pointermove', (e) => { if (wheel.dragging) pick(e); });
  const end = () => { wheel.dragging = false; };
  c.addEventListener('pointerup', end);
  c.addEventListener('pointercancel', end);
}

function bulkNote() {
  return `<p class="hc-tiers"><strong>Buy more, save:</strong> ${BULK_TIERS.map((t) => `${t.min}+ caps ${pct(t.off)} off`).join(' · ')}</p>`;
}

function sizeSection() {
  const sizes = sizesFor();
  const picker = state.multi
    ? `<ul class="hc-sizeq">
        ${sizes.map((s) => `
          <li>
            <span>${s.name}${s.fits ? ` <small>${s.fits}</small>` : ''}</span>
            <div class="hc-qty hc-qty-sm">
              <button type="button" data-action="sq" data-size="${s.id}" data-delta="-1" aria-label="One less ${s.name}">−</button>
              <input type="number" min="0" max="999" value="${state.sizeQty[s.id] || 0}" data-input="sq" data-size="${s.id}" aria-label="How many ${s.name}">
              <button type="button" data-action="sq" data-size="${s.id}" data-delta="1" aria-label="One more ${s.name}">+</button>
            </div>
          </li>`).join('')}
       </ul>`
    : seg('size', sizes);
  return `
    <section class="hc-sec">
      <h3>Size${state.multi ? ` <small>${totalQty()} caps</small>` : ''}</h3>
      ${picker}
      ${isFlex() && !state.multi ? `<p class="hc-note">Fits hat sizes ${sizes.map((s) => `${s.name} ${s.fits}`).join(' · ')}</p>` : ''}
      <button type="button" class="hc-link" data-action="multi">${state.multi ? 'Order just one size' : 'Ordering for a team? Mix sizes'}</button>
      ${bulkNote()}
    </section>`;
}

function renderStyle() {
  return `
    <section class="hc-sec">
      <h3>Start from a design <small>then make it yours</small></h3>
      <div class="hc-presets">
        ${PRESETS.map((p) => `<button type="button" class="hc-preset" data-action="preset" data-val="${p.id}"><img src="${ASSET_BASE}presets/${p.id}.jpg" alt="" loading="lazy"><span>${p.name}</span></button>`).join('')}
      </div>
    </section>
    <section class="hc-sec"><h3>Fabric</h3>${cards('fabric', FABRICS)}</section>
    <section class="hc-sec"><h3>Crown profile</h3>${seg('profile', PROFILES)}</section>
    <section class="hc-sec"><h3>Brim</h3>${seg('brim', BRIMS)}</section>
    <section class="hc-sec"><h3>Golf rope <small>pick its color in Colors</small></h3>${cards('rope', ROPES)}</section>
    <section class="hc-sec"><h3>Hat band <small>pick its color in Colors</small></h3>${cards('hatband', HATBANDS)}</section>
    <section class="hc-sec"><h3>Laser perforation</h3>${seg('perforation', PERFORATIONS)}</section>
    <section class="hc-sec"><h3>Closure</h3>${cards('closure', CLOSURES)}</section>
    <section class="hc-sec">
      <h3>Stitching</h3>
      <p class="hc-sub">Thread thickness</p>${seg('stitchSize', STITCH_SIZES)}
      <p class="hc-sub">Rows on each seam and where the brim meets the front</p>${seg('seamRows', SEAM_ROWS)}
      <p class="hc-sub">Rows across the brim</p>${seg('brimRows', BRIM_ROWS)}
    </section>
    ${sizeSection()}`;
}

function renderColors() {
  const zones = activeZones();
  const i = Math.max(0, zones.findIndex((z) => z.id === state.zone));
  const z = zones[i];
  const isPanel = CROWN_ZONES.includes(z.id);
  return `
    <section class="hc-sec">
      <div class="hc-zone-head">
        <button type="button" class="hc-arrow" data-action="zone-step" data-delta="-1" aria-label="Previous part">‹</button>
        <div><small>${i + 1} of ${zones.length}</small><strong>${z.name}</strong></div>
        <button type="button" class="hc-arrow" data-action="zone-step" data-delta="1" aria-label="Next part">›</button>
      </div>
      ${swatches(COLORS, state.colors[z.id], 'color')}
      ${PATTERN_ZONES.includes(z.id) ? `<h3 class="hc-pat-head">Patterns <small>+$${PATTERN_PRICE}</small></h3>${swatches(customPattern.img ? [...PATTERNS, customPattern] : PATTERNS, state.colors[z.id], 'color')}
      ${PATTERN_UPLOAD ? `<h3 class="hc-pat-head">Your own pattern <small>admin only · repeat a picture across the fabric</small></h3>
      <label class="hc-drop hc-drop-sm">
        <input type="file" accept="image/png,image/jpeg,image/webp" data-input="pattern-file">
        <strong>${customPattern.img ? 'Change the picture' : 'Upload a picture'}</strong>
        <span>${customPattern.img ? esc(customPattern.file.name) : 'PNG or JPG. Customers see it on hats you save to the catalog.'}</span>
      </label>
      ${customPattern.img ? `<p class="hc-sub">Picture size</p>
      <div class="hc-seg" role="radiogroup">
        ${[[2, 'Large'], [4, 'Medium'], [8, 'Small']].map(([n, label]) => `<button type="button" role="radio" aria-checked="${customPattern.repeat === n}" data-action="pat-repeat" data-val="${n}">${label}</button>`).join('')}
      </div>` : ''}` : ''}` : ''}
      <p class="hc-picked" data-ref="picked">${colorById(state.colors[z.id]).name}</p>
      ${wheelHTML(colorById(state.colors[z.id]).hex)}
      ${isPanel ? '<button type="button" class="hc-link" data-action="match-panels">Use this color on the whole crown</button>' : ''}
    </section>
    <section class="hc-sec">
      <h3>All parts</h3>
      <ul class="hc-zone-list">
        ${zones.map((zz) => `
          <li><button type="button" data-action="zone" data-zone="${zz.id}" aria-current="${zz.id === state.zone}">
            <span class="hc-chip" style="${swatchStyle(colorById(state.colors[zz.id]))}"></span>
            <span>${zz.name}</span><small>${colorById(state.colors[zz.id]).name}</small>
          </button></li>`).join('')}
      </ul>
    </section>`;
}

// The inside of the cap: sweatband, label, seam tape and lining color (Personalize → Inside).
function renderInside() {
  const tapePrice = findById(SEAM_TAPES, 'printed').price, labelPrice = findById(INSIDE_LABELS, 'custom').price;
  return `
    <section class="hc-sec">
      <h3>Sweatband <small>what you feel when you wear it</small></h3>
      ${cards('sweatband', SWEATBANDS)}
    </section>
    <section class="hc-sec">
      <h3>Inside label${state.insideLabel === 'custom' ? ` <small>+${money(labelPrice)}</small>` : ''}</h3>
      ${seg('insideLabel', INSIDE_LABELS)}
      ${state.insideLabel === 'custom' ? `<input class="hc-input hc-inside-text" data-input="insidetext" maxlength="24" placeholder="YOUR BRAND OR TEAM NAME" value="${esc(state.insideText)}" aria-label="Inside label text">
      <p class="hc-note">Your name is woven into the label sewn inside the front.</p>` : ''}
    </section>
    <section class="hc-sec">
      <h3>Seam tape${state.seamTape === 'printed' ? ` <small>+${money(tapePrice)}</small>` : ''}</h3>
      ${seg('seamTape', SEAM_TAPES)}
      <p class="hc-note">Tape covers the seams inside, in your stitching color${state.seamTape === 'printed' ? `, printed with “${esc(insideName())}”` : ''}.</p>
    </section>
    <section class="hc-sec">
      <h3>Lining color <small>${colorById(state.colors.lining).name}</small></h3>
      ${swatches(COLORS, state.colors.lining, 'lining-color')}
    </section>`;
}

function renderPersonalize() {
  const loc = findById(LOCS, state.loc), st = state.deco[loc.id];
  // One spot of decoration comes with the cap; each extra spot costs PRICING.extraSpot.
  const otherSpots = LOCS.some((l) => l.id !== loc.id && decoActive(state.deco[l.id]));
  const tag = otherSpots ? `+${money(PRICING.extraSpot)}` : 'included';
  const types = [{ id: 'none', name: 'None' }, { id: 'text', name: `Text · ${tag}` }, { id: 'logo', name: `Logo · ${tag}` }];
  let detail = '';
  if (st.type === 'text') {
    detail = `
      <label class="hc-label" for="hc-text">Text <small>Up to 2 lines</small></label>
      <textarea id="hc-text" class="hc-input" rows="2" maxlength="40" data-input="text" placeholder="YOUR TEXT">${esc(st.text)}</textarea>
      <h3>Font</h3>
      <div class="hc-fonts">
        ${FONTS.map((f) => `<button type="button" aria-pressed="${st.font === f.id}" data-action="font" data-val="${f.id}" style="font-family:'${f.family}';font-weight:${f.weight}">${f.name}</button>`).join('')}
      </div>
      ${st.finish === 'leather' ? '' : `<h3>Thread color <small>${colorById(st.thread).name}</small></h3>
      ${swatches(THREADS, st.thread, 'thread')}`}`;
  } else if (st.type === 'logo') {
    const isIcon = ICON_SRC.test(st.logoSrc || '');
    detail = st.logoImg && isIcon
      ? `<div class="hc-logo">
           <img src="${st.logoURL}" alt="" style="background:#3a3a3a">
           <div><strong>${esc(st.logoFile.name.replace(/\.svg$/, '').replace(/-/g, ' '))}</strong><small>From picture search</small></div>
           <button type="button" class="hc-link" data-action="logo-remove">Pick another</button>
         </div>
         ${st.iconMono && st.finish !== 'leather' ? `<h3>Picture color <small>${colorById(st.thread).name}</small></h3>${swatches(THREADS, st.thread, 'thread')}` : ''}`
      : st.logoImg
      ? `<div class="hc-logo">
           <img src="${st.logoURL}" alt="">
           <div><strong>${esc(st.logoFile.name)}</strong><small>${(st.logoFile.size / 1024).toFixed(0)} KB</small></div>
           <button type="button" class="hc-link" data-action="logo-remove">Remove</button>
         </div>
         <button type="button" class="hc-ed-open" data-action="ed-open">Clean up background</button>`
      : `${renderIconSearch()}
         <label class="hc-drop">
           <input type="file" accept="image/png,image/jpeg,image/svg+xml,image/webp" data-input="logo">
           <strong>Upload your logo</strong>
           <span>PNG, JPG, SVG or WebP · up to 10 MB. A transparent PNG looks best.</span>
         </label>
         <button type="button" class="hc-paste" data-action="logo-paste">Paste a picture <small>or press Ctrl+V</small></button>`;
    detail += '<p class="hc-note">We prepare every logo for production and email you a proof before we start.</p>';
  }
  if (st.type !== 'none') {
    detail = `
      <h3>Finish <small>the look and feel of your ${st.type === 'text' ? 'text' : 'logo'}</small></h3>
      <div class="hc-cards hc-finishes" role="radiogroup">
        ${FINISHES.map((f) => `
          <button type="button" class="hc-card" role="radio" aria-checked="${st.finish === f.id}" data-action="finish" data-val="${f.id}">
            <i class="hc-tex hc-tex-${f.id}" aria-hidden="true"></i>
            <strong>${f.name}</strong><span>${f.desc}</span>
            <em>${f.price ? '+' + money(f.price) : 'Included'}</em>
          </button>`).join('')}
      </div>
      ${['woven', 'rubber'].includes(st.finish) ? `<h3>Patch color <small>${colorById(st.patch).name}</small></h3>${swatches(THREADS, st.patch, 'patch')}` : ''}
      ${detail}`;
  }
  const size = st.type !== 'none'
    ? `<h3>Size</h3><input type="range" class="hc-range" min="0.4" max="1" step="0.05" value="${st.size}" data-input="size" aria-label="Decoration size">
       <div class="hc-pos-head"><h3>Position</h3><button type="button" class="hc-link" data-action="deco-center">Center it</button></div>
       <label class="hc-pos"><span>Left</span><input type="range" class="hc-range" min="-1" max="1" step="0.05" value="${st.offX}" data-input="offx" aria-label="Move left or right"><span>Right</span></label>
       <label class="hc-pos"><span>Down</span><input type="range" class="hc-range" min="-1" max="1" step="0.05" value="${st.offY}" data-input="offy" aria-label="Move down or up"><span>Up</span></label>`
    : '';
  const locations = `
    <section class="hc-sec">
      <h3>Location <small>where to add your logo or text</small></h3>
      <div class="hc-seg hc-locs" role="radiogroup">
        ${LOCS.map((l) => `<button type="button" role="radio" aria-checked="${!state.inside && state.loc === l.id}" data-action="loc" data-val="${l.id}">${l.name}${decoActive(state.deco[l.id]) ? '<i class="hc-dot" aria-label="(in use)"></i>' : ''}</button>`).join('')}
        <button type="button" role="radio" aria-checked="${state.inside}" data-action="loc-inside">Inside${state.insideLabel === 'custom' || state.seamTape === 'printed' || state.sweatband !== 'cotton' ? '<i class="hc-dot" aria-label="(in use)"></i>' : ''}</button>
      </div>
    </section>`;
  if (state.inside) return locations + renderInside();
  return `
    ${locations}
    <section class="hc-sec">
      <h3>Decoration</h3>
      <div class="hc-seg" role="radiogroup">
        ${types.map((t) => `<button type="button" role="radio" aria-checked="${st.type === t.id}" data-action="deco-type" data-val="${t.id}">${t.name}</button>`).join('')}
      </div>
    </section>
    ${st.type !== 'none' ? `<section class="hc-sec">${detail}${size}</section>` : ''}`;
}

function renderReview() {
  const props = orderProperties('—');
  delete props['Design ID'];
  return `
    <section class="hc-sec">
      <h3>Your design</h3>
      <dl class="hc-summary">${Object.entries(props).map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
    </section>
    <section class="hc-sec">
      <h3>Price per cap</h3>
      <dl class="hc-summary hc-prices">
        ${priceLines().map((l) => `<dt>${esc(l.label)}</dt><dd>${money(l.amt)}</dd>`).join('')}
        ${bulkTier(totalQty()) ? `<dt>Bulk discount (${totalQty()} caps)</dt><dd>−${pct(bulkTier(totalQty()).off)}</dd>` : ''}
        <dt><strong>Price per cap</strong></dt><dd><strong>${money(eachPrice())}</strong></dd>
        <dt>Caps</dt><dd>${totalQty()}${state.multi ? ` (${esc(sizeSummary())})` : ''}</dd>
        <dt><strong>Order total</strong></dt><dd><strong>${money(eachPrice() * totalQty())}</strong></dd>
      </dl>
      ${bulkNote()}
      <button type="button" class="hc-link" data-action="download">Download a picture of this design</button>
      <button type="button" class="hc-link" data-action="share">Copy a link to this design</button>
    </section>`;
}

function render() {
  root.querySelectorAll('[data-action="tab"]').forEach((b) => b.setAttribute('aria-selected', b.dataset.tab === state.tab));
  body.innerHTML = { style: renderStyle, colors: renderColors, personalize: renderPersonalize, review: renderReview }[state.tab]();
  if (state.tab === 'colors') setupWheel();
  updatePrice();
}

function updatePrice() {
  const q = totalQty(), tier = bulkTier(q), next = nextTier(q);
  ref('rights').hidden = !needsRights();
  ref('rights').querySelector('input').checked = state.rightsOk;
  ref('total').textContent = money(eachPrice() * q);
  ref('each').textContent = q > 1 ? `${money(eachPrice())} each${tier ? ` · ${pct(tier.off)} off` : ''}` : '';
  ref('nudge').textContent = next && q > 0 ? `Add ${next.min - q} more ${next.min - q === 1 ? 'cap' : 'caps'} to save ${pct(next.off)} on every cap` : '';
  // Team orders set the quantity per size, so the footer just shows the total.
  const qi = root.querySelector('[data-input="qty"]');
  qi.value = q;
  qi.readOnly = state.multi;
  root.querySelectorAll('.hc-foot [data-action="qty"]').forEach((b) => { b.disabled = state.multi; });
}

function selectZone(id, { moveCamera = true } = {}) {
  state.zone = id;
  if (moveCamera) focus(findById(ZONES, id).view);
  flashZone(id);
}

async function loadLogo(file, locId = state.loc, { quiet = false, src = null } = {}) {
  if (!file) return;
  if (!file.type.startsWith('image/')) return showMessage('That file isn’t an image', 'Please upload a PNG, JPG, SVG or WebP file.');
  if (file.size > 10 * 1024 * 1024) return showMessage('That file is too large', 'Please upload an image under 10 MB.');
  const st = state.deco[locId];
  const url = URL.createObjectURL(file);
  const img = new Image();
  try {
    // decode() can refuse SVG pictures on iPhone Safari, so fall back to waiting for the picture to load.
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = reject;
      img.src = url;
    });
    await img.decode().catch(() => {});
    if (!img.naturalWidth) throw new Error('empty image');
  } catch {
    URL.revokeObjectURL(url);
    return showMessage('We couldn’t read that image', 'Try exporting it as a PNG and uploading again.');
  }
  clearLogo(st);
  Object.assign(st, { logoFile: file, logoImg: img, logoURL: url, origFile: file, origImg: img, origURL: url, logoSrc: src });
  drawDecal(locId);
  render();
  // A logo with a solid background (a typical JPG) gets the clean-up editor straight away.
  if (!quiet && !file.type.includes('svg') && !hasTransparency(img)) openEditor(locId, { intro: true });
}

// Paste a copied picture (from a website, screenshot, email...) straight onto the hat, no saving to a file first.
// Ctrl+V anywhere on the page works, and so does the "Paste a picture" button. It goes on the spot being personalized.
function pastePicture(blob) {
  const type = blob.type || 'image/png';
  const file = new File([blob], `pasted-logo.${(type.split('/')[1] || 'png').replace('svg+xml', 'svg').replace('jpeg', 'jpg')}`, { type });
  state.deco[state.loc].type = 'logo';
  if (state.tab !== 'personalize') {
    state.tab = 'personalize';
    focus(findById(LOCS, state.loc).view);
  }
  loadLogo(file);
}
document.addEventListener('paste', (e) => {
  const item = [...(e.clipboardData?.items || [])].find((i) => i.kind === 'file' && i.type.startsWith('image/'));
  if (!item) return; // plain text pastes into text boxes as normal
  e.preventDefault();
  pastePicture(item.getAsFile());
});
async function pasteFromButton() {
  try {
    for (const it of await navigator.clipboard.read()) {
      const type = it.types.find((t) => t.startsWith('image/'));
      if (type) return pastePicture(await it.getType(type));
    }
    showMessage('No picture copied yet', 'Copy a picture first (right-click it and choose "Copy image"), then paste it here.');
  } catch {
    showMessage('Press Ctrl+V to paste', 'Your browser didn’t let us read the copied picture. Press Ctrl+V (or Cmd+V on a Mac) to paste it instead.');
  }
}

function clearLogo(st) {
  if (st.logoURL) URL.revokeObjectURL(st.logoURL);
  if (st.origURL && st.origURL !== st.logoURL) URL.revokeObjectURL(st.origURL);
  Object.assign(st, { logoFile: null, logoImg: null, logoURL: null, origFile: null, origImg: null, origURL: null, logoSrc: null });
}

const STYLE_VIEW = { rope: [0.3, 0.6, 1], hatband: [0.8, 0.2, 1],sweatband: VIEWS.inside, insideLabel: VIEWS.inside, seamTape: VIEWS.inside, stitchSize: [0.45, 0.35, 1], seamRows: [0.45, 0.35, 1], brimRows: [0.35, 0.8, 1], profile: VIEWS.side, brim: [0.4, 0.5, 1], closure: VIEWS.back, perforation: [1, 0.3, 0.2], fabric: [0.8, 0.4, 0.9] };

root.addEventListener('click', (e) => {
  const el = e.target.closest('[data-action]');
  if (!el || !root.contains(el)) return;
  const st = state.deco[state.loc];
  switch (el.dataset.action) {
    case 'tab':
      state.tab = el.dataset.tab;
      if (state.tab === 'personalize') focus(state.inside ? VIEWS.inside : findById(LOCS, state.loc).view);
      render();
      break;
    case 'view':
      focus(VIEWS[el.dataset.view]);
      break;
    case 'set': {
      const { key, val } = el.dataset;
      if (state[key] === val) break;
      state[key] = val;
      if (key === 'fabric') applyFabric();
      if (key === 'perforation') applyPerforation();
      if (key === 'closure') {
        fixSize();
        if (state.multi && totalQty() === 0) state.sizeQty = { [state.size]: 1 };
        if (isFlex() && state.zone === 'strap') state.zone = 'front';
      }
      if (key === 'rope' && ['rope', 'rope2'].includes(state.zone) && (val === 'none' || (val === 'rope' && state.zone === 'rope2'))) state.zone = 'front';
      if (key === 'hatband') {
        if (val === 'none' && state.zone === 'hatband') state.zone = 'front';
        else if (val !== 'none') { state.colors.hatband = findById(HATBANDS, val).hex; applyColors(); }
      }
      if (['rope', 'hatband', 'profile', 'brim', 'closure', 'stitchSize', 'seamRows', 'brimRows', 'sweatband', 'insideLabel'].includes(key)) buildHat();
      if (['insideLabel', 'seamTape'].includes(key)) paintInside();
      if (STYLE_VIEW[key]) focus(STYLE_VIEW[key]);
      render();
      break;
    }
    case 'zone':
      selectZone(el.dataset.zone);
      render();
      break;
    case 'zone-step': {
      const zones = activeZones();
      const i = Math.max(0, zones.findIndex((z) => z.id === state.zone));
      selectZone(zones[(i + Number(el.dataset.delta) + zones.length) % zones.length].id);
      render();
      break;
    }
    case 'color':
      state.colors[state.zone] = el.dataset.val;
      applyColors();
      render();
      break;
    case 'match-panels':
      for (const z of CROWN_ZONES) state.colors[z] = state.colors[state.zone];
      applyColors();
      focus([0.9, 0.35, 0.8]);
      render();
      break;
    case 'loc-inside':
      state.inside = true;
      focus(VIEWS.inside);
      render();
      break;
    case 'lining-color':
      state.colors.lining = el.dataset.val;
      applyColors();
      render();
      break;
    case 'loc':
      state.inside = false;
      state.loc = el.dataset.val;
      focus(findById(LOCS, state.loc).view);
      render();
      break;
    case 'deco-type':
      st.type = el.dataset.val;
      if (st.type === 'text' && !st.text) st.text = 'YOUR TEXT';
      focus(findById(LOCS, state.loc).view);
      drawDecal(state.loc);
      render();
      if (st.type === 'text') root.querySelector('#hc-text')?.select();
      break;
    case 'font':
      st.font = el.dataset.val;
      drawDecal(state.loc);
      render();
      break;
    case 'finish':
      st.finish = el.dataset.val;
      drawDecal(state.loc);
      render();
      break;
    case 'patch':
      st.patch = el.dataset.val;
      drawDecal(state.loc);
      render();
      break;
    case 'thread':
      st.thread = el.dataset.val;
      // A searched one-color picture is redrawn in the new color.
      if (st.type === 'logo' && ICON_SRC.test(st.logoSrc || '')) { loadIcon(st.logoSrc).catch(() => {}); break; }
      drawDecal(state.loc);
      render();
      break;
    case 'pat-repeat':
      if (!PATTERN_UPLOAD) break;
      customPattern.repeat = Number(el.dataset.val);
      resetPattern('upload');
      applyColors();
      render();
      break;
    case 'icon-pick': {
      // Show the tap straight away; if several are tapped quickly, the last one wins.
      root.querySelectorAll('[data-action="icon-pick"]').forEach((b) => b.classList.toggle('is-loading', b === el));
      const src = el.dataset.val, locId = state.loc, ticket = ++iconPickTicket;
      loadIcon(src, locId, () => ticket === iconPickTicket)
        .then((done) => {
          if (!done) return;
          // Turn the cap to the picture and bring the chosen picture into view in the panel.
          focus(findById(LOCS, locId).view);
          root.querySelector('.hc-logo')?.scrollIntoView({ block: 'center', behavior: 'smooth' });
        })
        .catch(() => {
          el.classList.remove('is-loading');
          showMessage('We couldn’t load that picture', 'Please try another one, or search again.');
        });
      break;
    }
    case 'deco-center':
      st.offX = 0;
      st.offY = 0;
      drawDecal(state.loc);
      render();
      break;
    case 'logo-paste':
      pasteFromButton();
      break;
    case 'logo-remove':
      clearLogo(st);
      drawDecal(state.loc);
      render();
      break;
    case 'preset': {
      const p = findById(PRESETS, el.dataset.val);
      Object.assign(state.colors, p.colors);
      applyColors();
      if (p.perforation && p.perforation !== state.perforation) { state.perforation = p.perforation; applyPerforation(); }
      // The look's front patch, unless the customer already put their own logo or text on the front.
      const front = state.deco.front;
      if (front.type === 'none' || (front.type === 'text' && front.text === PRESET_FRONT.text)) {
        Object.assign(front, { type: 'text', offX: 0, offY: 0, ...PRESET_FRONT, ...p.front });
        drawDecal('front');
      } else if (!decoActive(front)) {
        Object.assign(front, p.front);
      }
      focus([1, 0.3, 0.75]);
      render();
      break;
    }
    case 'multi':
      if (state.multi) {
        // Back to one size: keep the size with the most caps and the total.
        const [best] = validSizeQty().sort((a, b) => b[1] - a[1]);
        state.qty = Math.max(1, totalQty());
        if (best && best[1]) state.size = best[0];
        state.multi = false;
      } else {
        state.sizeQty = { [state.size]: state.qty };
        state.multi = true;
      }
      render();
      break;
    case 'sq': {
      const id = el.dataset.size;
      state.sizeQty[id] = Math.min(999, Math.max(0, (state.sizeQty[id] || 0) + Number(el.dataset.delta)));
      render();
      break;
    }
    case 'ed-open': openEditor(state.loc); break;
    case 'ed-auto': edAuto(); break;
    case 'ed-pick': edPick(e); break;
    case 'ed-mode':
      editor.mode = el.dataset.val;
      modal.querySelectorAll('[data-action="ed-mode"]').forEach((b) => b.setAttribute('aria-checked', b === el));
      break;
    case 'ed-undo': edUndo(); break;
    case 'ed-reset': edReset(); break;
    case 'ed-cancel': modal.close(); break;
    case 'ed-apply': edApply(); break;
    case 'qty':
      state.qty = Math.min(999, Math.max(1, state.qty + Number(el.dataset.delta)));
      root.querySelector('[data-input="qty"]').value = state.qty;
      updatePrice();
      break;
    case 'download':
      snapshot().then((b) => {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(b);
        a.download = 'my-custom-cap.png';
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      });
      break;
    case 'share': {
      const url = `${location.href.split('#')[0]}#design=${encodeURIComponent(designCode())}`;
      history.replaceState(null, '', url);
      const done = () => { el.textContent = 'Link copied'; setTimeout(() => { el.textContent = 'Copy a link to this design'; }, 2000); };
      navigator.clipboard?.writeText(url).then(done, () => showMessage('Copy this link', url)) ?? showMessage('Copy this link', url);
      if (LOCS.some((l) => state.deco[l.id].type === 'logo' && state.deco[l.id].logoImg)) {
        showMessage('Link copied', 'Uploaded logos aren’t included in shared links. Whoever opens it will need to upload the logo again.');
      }
      break;
    }
    case 'add-to-cart':
      addToCart(el);
      break;
  }
});

root.addEventListener('input', (e) => {
  const el = e.target.closest('[data-input]');
  if (!el) return;
  const st = state.deco[state.loc];
  switch (el.dataset.input) {
    case 'text': {
      // Keep at most two lines.
      const v = el.value.split('\n').slice(0, 2).join('\n');
      if (v !== el.value) el.value = v;
      st.text = v;
      drawDecal(state.loc);
      updatePrice();
      break;
    }
    case 'size':
      st.size = parseFloat(el.value);
      drawDecal(state.loc);
      break;
    case 'offx':
      st.offX = parseFloat(el.value);
      drawDecal(state.loc);
      break;
    case 'offy':
      st.offY = parseFloat(el.value);
      drawDecal(state.loc);
      break;
    case 'insidetext':
      state.insideText = el.value.slice(0, 24);
      paintInside();
      break;
    case 'qty':
      state.qty = Math.min(999, Math.max(1, parseInt(el.value, 10) || 1));
      updatePrice();
      break;
    case 'ed-tol':
      editor.tol = parseFloat(el.value);
      break;
    case 'sq':
      state.sizeQty[el.dataset.size] = Math.min(999, Math.max(0, parseInt(el.value, 10) || 0));
      updatePrice();
      break;
    case 'bright':
      wheel.v = parseFloat(el.value) / 100;
      drawWheel();
      setCustomColor(hsvToHex(wheel.h, wheel.s, wheel.v));
      break;
    case 'hex': {
      let v = el.value.trim();
      if (!v.startsWith('#')) v = '#' + v;
      if (!HEX_RE.test(v)) break; // wait until all 6 digits are typed
      v = v.toLowerCase();
      Object.assign(wheel, hexToHsv(v));
      ref('bright').value = Math.round(wheel.v * 100);
      drawWheel();
      setCustomColor(v, { fromHexBox: true });
      break;
    }
  }
});

root.addEventListener('submit', (e) => {
  if (!e.target.matches('[data-form="icon-search"]')) return;
  e.preventDefault();
  searchIcons(e.target.elements.q.value);
});

root.addEventListener('change', (e) => {
  if (e.target.matches('[data-input="logo"]')) loadLogo(e.target.files[0]);
  if (e.target.matches('[data-input="rights"]')) {
    state.rightsOk = e.target.checked;
    ref('rights').classList.remove('hc-rights-alert');
  }
  if (PATTERN_UPLOAD && e.target.matches('[data-input="pattern-file"]')) loadPatternPicture(e.target.files[0]);  if (e.target.matches('[data-input="qty"]')) e.target.value = state.qty;
});

// ---------------------------------------------------------------------------
// Cart
// ---------------------------------------------------------------------------
const modal = ref('modal');
function showModal(html) {
  modal.innerHTML = `<form method="dialog" class="hc-modal-inner">${html}<button class="hc-cta" value="close">Close</button></form>`;
  modal.showModal();
}
function showMessage(title, text) {
  showModal(`<h2>${esc(title)}</h2><p>${esc(text)}</p>`);
}

// ---------------------------------------------------------------------------
// Logo clean-up editor: erase a background by clicking it
// ---------------------------------------------------------------------------
const ED_MAX = 1600; // longest side the editor works at
const editor = { loc: null, canvas: null, ctx: null, w: 0, h: 0, undo: [], tol: 30, mode: 'connected' };

function hasTransparency(img) {
  const s = 64, c = canvasEl(s), g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(img, 0, 0, s, s);
  const d = g.getImageData(0, 0, s, s).data;
  for (let i = 3; i < d.length; i += 4) if (d[i] < 250) return true;
  return false;
}

function edLoad(img) {
  const iw = img.naturalWidth || 1024, ih = img.naturalHeight || 1024;
  const k = Math.min(1, ED_MAX / Math.max(iw, ih));
  editor.w = Math.max(1, Math.round(iw * k));
  editor.h = Math.max(1, Math.round(ih * k));
  editor.canvas.width = editor.w;
  editor.canvas.height = editor.h;
  editor.ctx.clearRect(0, 0, editor.w, editor.h);
  editor.ctx.drawImage(img, 0, 0, editor.w, editor.h);
  editor.undo = [];
  edButtons();
}

function openEditor(locId, { intro = false } = {}) {
  const st = state.deco[locId];
  if (!st.logoImg) return;
  editor.loc = locId;
  editor.mode = 'connected';
  modal.innerHTML = `
    <div class="hc-modal-inner hc-editor">
      <h2>Clean up your image</h2>
      <p>${intro ? 'Your image has a solid background. ' : ''}Click the background color to erase it. Click again to erase more, like the inside of letters.</p>
      <div class="hc-ed-stage"></div>
      <button type="button" class="hc-ed-btn hc-ed-auto" data-action="ed-auto">Remove background automatically</button>
      <div class="hc-ed-grid">
        <div>
          <h3>When I click, erase</h3>
          <div class="hc-seg" role="radiogroup">
            <button type="button" role="radio" aria-checked="true" data-action="ed-mode" data-val="connected">The area I click</button>
            <button type="button" role="radio" aria-checked="false" data-action="ed-mode" data-val="all">That color everywhere</button>
          </div>
        </div>
        <div>
          <h3>Strength <small>higher erases more shades</small></h3>
          <input type="range" class="hc-range" min="4" max="80" step="1" value="${editor.tol}" data-input="ed-tol" aria-label="Erase strength">
        </div>
      </div>
      <div class="hc-ed-row">
        <button type="button" class="hc-ed-btn" data-action="ed-undo">Undo</button>
        <button type="button" class="hc-ed-btn" data-action="ed-reset">Start over</button>
      </div>
      <div class="hc-ed-row hc-ed-actions">
        <button type="button" class="hc-ed-btn" data-action="ed-cancel">Cancel</button>
        <button type="button" class="hc-cta" data-action="ed-apply">Use this image</button>
      </div>
    </div>`;
  editor.canvas = document.createElement('canvas');
  editor.canvas.dataset.action = 'ed-pick';
  editor.canvas.setAttribute('aria-label', 'Your image. Click a color to erase it.');
  editor.ctx = editor.canvas.getContext('2d', { willReadFrequently: true });
  modal.querySelector('.hc-ed-stage').append(editor.canvas);
  edLoad(st.logoImg);
  if (!modal.open) modal.showModal();
}

function edButtons() {
  const u = modal.querySelector('[data-action="ed-undo"]');
  if (u) u.disabled = editor.undo.length === 0;
}

// Erase pixels close to color `ref`: flood-filled from `seeds`, or everywhere when `global`.
// Pixels just outside the limit are faded rather than cut, which keeps edges smooth.
function edErase(seeds, ref, global) {
  const { w, h, ctx } = editor;
  const img = ctx.getImageData(0, 0, w, h), d = img.data;
  editor.undo.push(new ImageData(new Uint8ClampedArray(d), w, h));
  if (editor.undo.length > 15) editor.undo.shift();
  const lim = editor.tol * 2.2, soft = lim * 1.4 + 6;
  const dist = (j) => Math.hypot(d[j] - ref[0], d[j + 1] - ref[1], d[j + 2] - ref[2]);
  const fade = (j, dd) => { d[j + 3] = Math.min(d[j + 3], Math.round(255 * (dd - lim) / (soft - lim))); };

  if (global) {
    for (let j = 0; j < d.length; j += 4) {
      if (!d[j + 3]) continue;
      const dd = dist(j);
      if (dd <= lim) d[j + 3] = 0; else if (dd < soft) fade(j, dd);
    }
  } else {
    const seen = new Uint8Array(w * h), stack = new Int32Array(w * h);
    let sp = 0;
    for (const p of seeds) {
      if (seen[p]) continue;
      seen[p] = 1;
      if (!d[p * 4 + 3] || dist(p * 4) <= lim) stack[sp++] = p;
    }
    while (sp) {
      const p = stack[--sp];
      d[p * 4 + 3] = 0;
      const x = p % w;
      const nb = [x > 0 ? p - 1 : -1, x < w - 1 ? p + 1 : -1, p - w, p + w];
      for (const q of nb) {
        if (q < 0 || q >= w * h || seen[q]) continue;
        seen[q] = 1;
        const j = q * 4;
        // Already-clear pixels let the fill pass through.
        if (!d[j + 3]) { stack[sp++] = q; continue; }
        const dd = dist(j);
        if (dd <= lim) stack[sp++] = q; else if (dd < soft) fade(j, dd);
      }
    }
  }
  ctx.putImageData(img, 0, 0);
  edButtons();
}

function edPick(e) {
  const r = editor.canvas.getBoundingClientRect();
  const x = Math.floor(((e.clientX - r.left) / r.width) * editor.w);
  const y = Math.floor(((e.clientY - r.top) / r.height) * editor.h);
  if (x < 0 || y < 0 || x >= editor.w || y >= editor.h) return;
  const px = editor.ctx.getImageData(x, y, 1, 1).data;
  if (!px[3]) return; // already clear
  edErase([y * editor.w + x], [px[0], px[1], px[2]], editor.mode === 'all');
}

// Automatic: the most common color around the edge is the background.
function edAuto() {
  const { w, h, ctx } = editor;
  const d = ctx.getImageData(0, 0, w, h).data;
  const border = [];
  for (let x = 0; x < w; x++) border.push(x, (h - 1) * w + x);
  for (let y = 1; y < h - 1; y++) border.push(y * w, y * w + w - 1);
  const counts = new Map();
  let best = null, bestN = 0;
  for (const p of border) {
    const j = p * 4;
    if (d[j + 3] < 128) continue;
    const key = ((d[j] >> 4) << 8) | ((d[j + 1] >> 4) << 4) | (d[j + 2] >> 4);
    const n = (counts.get(key) || 0) + 1;
    counts.set(key, n);
    if (n > bestN) { bestN = n; best = j; }
  }
  if (best === null) return showEdNote('The edges are already clear. Click any color left over to erase it.');
  edErase(border, [d[best], d[best + 1], d[best + 2]], false);
}

function showEdNote(text) {
  let n = modal.querySelector('.hc-ed-note');
  if (!n) {
    n = document.createElement('p');
    n.className = 'hc-ed-note';
    modal.querySelector('.hc-ed-stage').after(n);
  }
  n.textContent = text;
}

function edUndo() {
  const prev = editor.undo.pop();
  if (prev) editor.ctx.putImageData(prev, 0, 0);
  edButtons();
}

function edReset() {
  edLoad(state.deco[editor.loc].origImg);
}

async function edApply() {
  const { w, h, ctx, canvas } = editor;
  const d = ctx.getImageData(0, 0, w, h).data;
  // Trim clear space around the artwork so it sizes properly on the hat.
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (d[(y * w + x) * 4 + 3] > 8) {
        if (x < x0) x0 = x; if (x > x1) x1 = x;
        if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
  }
  if (x1 < 0) return showEdNote('Everything has been erased. Click Undo or Start over.');
  const pad = Math.round(Math.max(x1 - x0, y1 - y0) * 0.02);
  x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad);
  x1 = Math.min(w - 1, x1 + pad); y1 = Math.min(h - 1, y1 + pad);
  const out = canvasEl(x1 - x0 + 1, y1 - y0 + 1);
  out.getContext('2d').drawImage(canvas, x0, y0, out.width, out.height, 0, 0, out.width, out.height);
  const blob = await new Promise((res) => out.toBlob(res, 'image/png'));
  const st = state.deco[editor.loc];
  const name = st.origFile.name.replace(/\.[^.]+$/, '') + '-clean.png';
  const url = URL.createObjectURL(blob);
  const img = new Image();
  img.src = url;
  await img.decode();
  if (st.logoURL && st.logoURL !== st.origURL) URL.revokeObjectURL(st.logoURL);
  Object.assign(st, { logoFile: new File([blob], name, { type: 'image/png' }), logoImg: img, logoURL: url, logoSrc: null });
  modal.close();
  drawDecal(editor.loc);
  render();
}

async function addToCart(btn) {
  const designId = 'HC-' + Math.random().toString(36).slice(2, 8).toUpperCase();
  const props = orderProperties(designId);
  if (totalQty() < 1) return showMessage('Add at least one cap', 'Set how many caps you want in each size.');
  if (needsRights() && !state.rightsOk) {
    ref('rights').classList.add('hc-rights-alert');
    return showMessage('Please confirm your logo', 'Tick the box above “Add to cart” to confirm you own this logo or have permission to use it.');
  }
  const preview = await snapshot();
  // One cart line per size (a single line unless it's a team order).
  const lines = state.multi
    ? validSizeQty().filter(([, q]) => q).map(([id, q]) => ({ size: findById(SIZES, id).name, qty: q }))
    : [{ size: findById(SIZES, state.size).name, qty: state.qty }];

  if (!SHOP.variantId) {
    // Preview mode: not running inside a Shopify store yet.
    const url = URL.createObjectURL(preview);
    showModal(`
      <h2>Design ready</h2>
      <p>This page isn't connected to a Shopify store yet. Once it is, this is what will go in the cart:</p>
      <img class="hc-modal-img" src="${url}" alt="Preview of the custom cap">
      <dl class="hc-summary">${Object.entries(props).map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}
        <dt>Quantity</dt><dd>${totalQty()}</dd>
        <dt>Price per cap</dt><dd>${money(eachPrice())}${bulkTier(totalQty()) ? ` (${pct(bulkTier(totalQty()).off)} bulk discount)` : ''}</dd>
        <dt><strong>Total</strong></dt><dd><strong>${money(eachPrice() * totalQty())}</strong></dd></dl>`);
    return;
  }

  btn.disabled = true;
  btn.textContent = 'Adding…';
  try {
    for (const line of lines) {
      const fd = new FormData();
      fd.append('id', SHOP.variantId);
      fd.append('quantity', line.qty);
      for (const [k, v] of Object.entries({ ...props, Size: line.size })) fd.append(`properties[${k}]`, v);
      if (state.multi) fd.append('properties[Team order]', `${totalQty()} caps: ${sizeSummary()}`);
      for (const loc of LOCS) {
        const st = state.deco[loc.id];
        if (st.type === 'logo' && st.logoFile) fd.append(`properties[${loc.name} logo file]`, st.logoFile, st.logoFile.name);
        // If the customer cleaned up the background, also send what they first uploaded.
        if (st.type === 'logo' && st.origFile && st.origFile !== st.logoFile) fd.append(`properties[${loc.name} logo original]`, st.origFile, st.origFile.name);
      }
      if (customPattern.img && Object.values(state.colors).includes('upload')) {
        fd.append('properties[Pattern picture]', customPattern.file, customPattern.file.name);
        fd.append('properties[Pattern picture size]', { 2: 'Large (about 14 cm)', 4: 'Medium (about 7 cm)', 8: 'Small (about 3.5 cm)' }[customPattern.repeat]);
      }
      // Leading underscore hides the property from the customer in most themes.
      fd.append('properties[_Design preview]', new File([preview], `${designId}.png`, { type: 'image/png' }));
      const res = await fetch(SHOP.cartAddUrl, {
        method: 'POST',
        headers: { 'X-Requested-With': 'XMLHttpRequest', Accept: 'application/javascript' },
        body: fd,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data.status) throw new Error(data.description || data.message || 'The cart rejected this item.');
    }

    // Option upcharges go in as a separate "customization fee" line, if one is set up.
    const fee = upcharge();
    if (fee > 0 && SHOP.feeVariantId) {
      const units = Math.round(fee / SHOP.feeUnit) * totalQty();
      const fres = await fetch(SHOP.cartAddUrl.replace(/\/?$/, '.js'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ items: [{ id: SHOP.feeVariantId, quantity: units, properties: { 'For design': designId } }] }),
      });
      if (!fres.ok) throw new Error('Your cap was added, but the customization fee could not be. Please contact us before checking out.');
    }
    window.location.href = SHOP.cartUrl;
  } catch (err) {
    showMessage('Couldn’t add to cart', err.message);
    btn.disabled = false;
    btn.textContent = 'Add to cart';
  }
}

// ---------------------------------------------------------------------------
// Catalog: ready-made hats for the shop. The admin makes them in this same
// designer (design.html?admin), so the admin and customer designers never differ.
// ---------------------------------------------------------------------------
const params = new URLSearchParams(location.search);
const ADMIN = params.has('admin');
const CATALOG_URL = 'assets/catalog/catalog.json';
let catalogItem = null; // the catalog hat this design started from
let catalogStartCode = ''; // its design as loaded, to tell whether the customer changed it

async function fetchCatalog() {
  try {
    const r = await fetch(CATALOG_URL, { cache: 'no-store' });
    return r.ok ? await r.json() : [];
  } catch {
    return [];
  }
}

async function loadPendingLogos() {
  for (const [locId, src] of pendingLogos.splice(0)) {
    try {
      if (ICON_SRC.test(src)) { await loadIcon(src, locId); continue; }
      const blob = await (await fetch(src)).blob();
      await loadLogo(new File([blob], src.split('/').pop(), { type: blob.type || 'image/png' }), locId, { quiet: true, src });
    } catch { /* logo file missing: leave that spot empty */ }
  }
  if (pendingPattern) {
    const { src, repeat } = pendingPattern;
    pendingPattern = null;
    try {
      const blob = await (await fetch(src)).blob();
      customPattern.repeat = repeat;
      await loadPatternPicture(new File([blob], src.split('/').pop(), { type: blob.type || 'image/png' }), { quiet: true, src });
    } catch { /* pattern file missing: those parts show the plain base color */ }
  }
}

const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'hat';

// Saves the hat on screen into the catalog (only works with the local site running: serve.ps1).
// The save button says what it will do, so a new hat never replaces an old one by surprise.
function adminLabel() {
  const btn = root.querySelector('[data-action="admin-save"]');
  if (!btn) return;
  btn.textContent = !catalogItem ? 'Save to catalog'
    : ref('adName').value.trim() === catalogItem.name ? 'Update this hat' : 'Save as a new hat';
}

async function adminSave(btn) {
  const name = ref('adName').value.trim();
  if (!name) return showMessage('Name this hat', 'Give the hat a name before saving it to the catalog.');
  // Same name as the hat that was opened: update it. A new name (or no hat opened yet): make a new hat.
  const updating = !!catalogItem && name === catalogItem.name;
  btn.disabled = true;
  btn.textContent = 'Saving…';
  try {
    const list = await fetchCatalog();
    let id = updating ? catalogItem.id : slugify(name);
    if (!updating) for (let n = 2; list.some((x) => x.id === id); n++) id = `${slugify(name)}-${n}`;
    const put = async (fileName, body) => {
      const r = await fetch(`/api/catalog-file?name=${encodeURIComponent(fileName)}`, { method: 'POST', headers: { 'X-Hat-Admin': '1' }, body });
      if (!r.ok) throw new Error('file');
      return `assets/catalog/${fileName}`;
    };
    for (const loc of LOCS) {
      const st = state.deco[loc.id];
      if (st.type === 'logo' && st.logoImg && !st.logoSrc) {
        const ext = { 'image/jpeg': 'jpg', 'image/svg+xml': 'svg', 'image/webp': 'webp' }[st.logoFile.type] || 'png';
        st.logoSrc = await put(`${id}-${loc.id}-logo.${ext}`, st.logoFile);
      }
    }
    if (customPattern.img && !customPattern.src && Object.values(state.colors).includes('upload')) {
      const ext = { 'image/jpeg': 'jpg', 'image/webp': 'webp' }[customPattern.file.type] || 'png';
      customPattern.src = await put(`${id}-pattern.${ext}`, customPattern.file);
    }
    const item = {
      id,
      name,
      desc: ref('adDesc').value.trim(),
      price: unitPrice(),
      // Draw every logo and text first, so the shop picture is complete.
      image: await put(`${id}.png`, await (async () => { for (const l of LOCS) await paintDecal(l.id); return snapshot(); })()),
      design: designData(),
      hidden: (updating && catalogItem.hidden) || false,
      updated: new Date().toISOString(),
    };
    const i = list.findIndex((x) => x.id === id);
    if (i >= 0) list[i] = item; else list.push(item);
    const r = await fetch('/api/catalog', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Hat-Admin': '1' }, body: JSON.stringify(list, null, 2) });
    if (!r.ok) throw new Error('list');
    catalogItem = item;
    history.replaceState(null, '', `?admin&item=${encodeURIComponent(id)}`);
    ref('adMsg').textContent = `${updating ? 'Updated' : 'Saved new hat'} “${name}” at ${money(item.price)}. ${item.hidden ? 'It’s hidden from the shop.' : 'It’s in the shop now.'}`;
    root.querySelector('[data-ref="adAnother"]').hidden = false;
  } catch {
    showMessage('Couldn’t save', 'Saving only works while the website is running on this laptop. Open the “Hat Website” shortcut, then try again.');
  } finally {
    btn.disabled = false;
    adminLabel();
  }
}

if (ADMIN) {
  root.classList.add('hc-is-admin');
  root.querySelector('.hc-head').insertAdjacentHTML('beforebegin', `
    <div class="hc-admin">
      <div class="hc-admin-top"><strong>Admin · Catalog hat</strong><a href="admin.html">← All catalog hats</a></div>
      <div class="hc-admin-fields">
        <input data-ref="adName" maxlength="60" placeholder="Hat name" aria-label="Hat name">
        <input data-ref="adDesc" maxlength="120" placeholder="Short description" aria-label="Short description">
      </div>
      <div class="hc-admin-btns">
        <button type="button" class="hc-admin-save" data-action="admin-save" title="The shop price is worked out from the options, the same way customers see it">Save to catalog</button>
        <a class="hc-link" href="design.html?admin" data-ref="adAnother" hidden>+ Start another hat</a>
      </div>
      <p class="hc-admin-msg" data-ref="adMsg" aria-live="polite"></p>
    </div>`);
  root.addEventListener('click', (e) => {
    const el = e.target.closest('[data-action="admin-save"]');
    if (el) adminSave(el);
  });
  root.addEventListener('input', (e) => { if (e.target === ref('adName')) adminLabel(); });
}

// ---------------------------------------------------------------------------
// Start
// ---------------------------------------------------------------------------
let startView = loadDesignFromHash();
if (params.get('item')) {
  const item = (await fetchCatalog()).find((x) => x.id === params.get('item'));
  if (item) {
    catalogItem = item;
    startView = applyDesign(item.design) || startView;
    if (params.has('buy')) state.tab = 'review';
    if (ADMIN) {
      ref('adName').value = item.name;
      ref('adDesc').value = item.desc || '';
      root.querySelector('[data-ref="adAnother"]').hidden = false;
      adminLabel();
    } else {
      root.querySelector('.hc-eyebrow').textContent = 'From our shop · change anything you like';
      root.querySelector('.hc-title').textContent = item.name;
    }
  }
}
if (startView) camera.position.copy(new THREE.Vector3(...startView).normalize().multiplyScalar(5.6).add(controls.target));
applyColors();
applyFabric();
applyPerforation();
buildHat();
for (const loc of LOCS) if (state.deco[loc.id].type !== 'none') drawDecal(loc.id);
render();
resize();
tick();
// Repaint the inside label and tape once the brand font has loaded.
document.fonts.load('700 64px "Barlow Condensed"').then(paintInside, () => {});
ref('loading').remove();
root.classList.add('hc-ready');
await loadPendingLogos();
if (catalogItem) {
  catalogStartCode = designCode();
  render();
}
