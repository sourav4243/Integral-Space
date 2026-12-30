// Spidey's shooting pose is a small cut-out puppet built from best_so_far_shooting.png
// (768x1360; see scripts/build-spidey-rig.py):
//   spidey-body.webp - body and gargoyle, without forearms
//   spidey-arml.webp / spidey-armr.webp - forearm + hand, swung around the elbow
// Every layer keeps the full canvas, so a fraction of the image is a fraction of the box.

const IMG_W = 768;
const IMG_H = 1360;
export const SPIDEY_ASPECT = `${IMG_W} / ${IMG_H}`;

export type Point = { x: number; y: number };

const frac = (x: number, y: number): Point => ({ x: x / IMG_W, y: y / IMG_H });

// Where his feet meet the gargoyle: his body leans around this point.
export const SPIDEY_PIVOT = frac(476, 891);

// Elbow and palm points must match scripts/build-spidey-rig.py.
export const ARMS = [
    { key: "L", elbow: frac(260, 541), palm: frac(172, 655), src: "/projects-assets/rig/spidey-arml.webp" },
    { key: "R", elbow: frac(444, 556), palm: frac(348, 700), src: "/projects-assets/rig/spidey-armr.webp" },
] as const;

// How far a forearm can swing from the drawn pose before it looks broken (deg, clockwise).
export const ARM_MIN_DEG = -22;
export const ARM_MAX_DEG = 48;

// The body is cut where his feet touch the gargoyle, so it can lean while the gargoyle stays.
// His left sole ends at y~885px; his right foot (x 480-570px) sits a little lower, at y~897px.
const CUT_LEFT = "65.1%";
const CUT_FOOT = "66%";
const CUT_RIGHT = "65.7%";
const FOOT_FROM = "62.5%";
const FOOT_TO = "74.2%";

export const BODY_CLIP = `polygon(0 0, 100% 0, 100% ${CUT_RIGHT}, ${FOOT_TO} ${CUT_RIGHT}, ${FOOT_TO} ${CUT_FOOT}, ${FOOT_FROM} ${CUT_FOOT}, ${FOOT_FROM} ${CUT_LEFT}, 0 ${CUT_LEFT})`;
export const GARGOYLE_CLIP = `polygon(0 ${CUT_LEFT}, ${FOOT_FROM} ${CUT_LEFT}, ${FOOT_FROM} ${CUT_FOOT}, ${FOOT_TO} ${CUT_FOOT}, ${FOOT_TO} ${CUT_RIGHT}, 100% ${CUT_RIGHT}, 100% 100%, 0 100%)`;

const DEG = Math.PI / 180;
const angleDeg = (from: Point, to: Point) => Math.atan2(to.y - from.y, to.x - from.x) / DEG;

/** Screen angle of each forearm (elbow to palm) as drawn, in degrees. */
const ARM_BASE_DEG = ARMS.map(a => angleDeg({ x: a.elbow.x * IMG_W, y: a.elbow.y * IMG_H }, { x: a.palm.x * IMG_W, y: a.palm.y * IMG_H }));

function rotateAround(p: Point, c: Point, deg: number): Point {
    const a = deg * DEG;
    const dx = p.x - c.x;
    const dy = p.y - c.y;
    return { x: c.x + dx * Math.cos(a) - dy * Math.sin(a), y: c.y + dx * Math.sin(a) + dy * Math.cos(a) };
}

const onScreen = (box: DOMRect, f: Point): Point => ({ x: box.left + f.x * box.width, y: box.top + f.y * box.height });

/**
 * Where his elbows and palms are on screen, given his box, how far his body leans
 * (deg, clockwise) and slides (px), and how far each forearm is swung (deg, clockwise).
 */
export function rigPose(box: DOMRect, leanDeg: number, shiftX: number, armDeg: readonly number[]) {
    const pivot = onScreen(box, SPIDEY_PIVOT);
    const lean = (p: Point) => {
        const r = rotateAround(p, pivot, leanDeg);
        return { x: r.x + shiftX, y: r.y };
    };
    return ARMS.map((arm, i) => {
        const elbow = onScreen(box, arm.elbow);
        const palm = rotateAround(onScreen(box, arm.palm), elbow, armDeg[i]);
        return { elbow: lean(elbow), palm: lean(palm) };
    });
}

/**
 * How far each forearm must swing so elbow, palm and target sit on one straight line:
 * a web under tension pulls straight along the arm.
 */
export function aimArms(box: DOMRect, leanDeg: number, shiftX: number, target: Point): number[] {
    return rigPose(box, leanDeg, shiftX, [0, 0]).map(({ elbow }, i) => {
        const deg = angleDeg(elbow, target) - ARM_BASE_DEG[i] - leanDeg;
        return ((deg + 540) % 360) - 180;
    });
}

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
export const easeInCubic = (t: number) => t * t * t;
export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
export const clamp01 = (t: number) => clamp(t, 0, 1);
