"""Cut Spidey's forearms out of the shooting image so they can swing around the elbows.

Usage (needs numpy, opencv-python-headless and pillow):
  python scripts/build-spidey-rig.py public/projects-assets/best_so_far_shooting.png public/projects-assets/rig

Outputs (same 768x1360 canvas as the source, so the layers stack exactly):
  spidey-body.webp - Spidey + gargoyle without forearms; the uncovered area is filled in
  spidey-arml.webp - screen-left forearm + hand, with a rounded elbow cap
  spidey-armr.webp - screen-right forearm + hand, with a rounded elbow cap
The elbow and palm points here must match ARMS in app/projects-2/spidey.ts.
"""
import sys
import cv2
import numpy as np
from PIL import Image

SRC, OUT = sys.argv[1], sys.argv[2]

img = cv2.imread(SRC, cv2.IMREAD_UNCHANGED)  # BGRA
H, W = img.shape[:2]
alpha = img[:, :, 3]

# --- hand-traced outlines (image px) -------------------------------------------------
ARMS = {
    "L": {
        "elbow": (260, 541),
        "radius": 30,
        "forearm": [(222, 536), (296, 540), (295, 585), (285, 604), (271, 618), (253, 630),
                    (239, 640), (233, 660), (229, 700), (215, 765), (40, 765), (40, 600),
                    (150, 560), (205, 538)],
        "elbow_region": [(212, 515), (326, 512), (319, 539), (296, 549), (212, 549)],
    },
    "R": {
        "elbow": (444, 556),
        "radius": 34,
        "forearm": [(406, 561), (398, 585), (390, 605), (380, 625), (368, 648), (356, 662),
                    (336, 665), (320, 672), (300, 700), (262, 745), (262, 805), (385, 805),
                    (428, 720), (423, 668), (442, 632), (468, 605), (481, 575), (487, 548)],
        "elbow_region": [(436, 516), (492, 512), (487, 548), (406, 561), (414, 544)],
    },
}


def save(bgra, path):
    Image.fromarray(cv2.cvtColor(bgra, cv2.COLOR_BGRA2RGBA)).save(path, "WEBP", quality=88, method=6)


def poly_mask(points):
    m = np.zeros((H, W), np.uint8)
    cv2.fillPoly(m, [np.array(points, np.int32)], 255)
    return m


body = img.copy()
hole = np.zeros((H, W), np.uint8)

for name, arm in ARMS.items():
    forearm = poly_mask(arm["forearm"])
    cap = np.zeros((H, W), np.uint8)
    cv2.circle(cap, arm["elbow"], arm["radius"], 255, -1)
    cap = cv2.bitwise_and(cap, poly_mask(arm["elbow_region"]))
    mask = cv2.bitwise_or(forearm, cap)
    # soften the cut by a pixel so the edge isn't jagged when rotated
    soft = cv2.GaussianBlur(mask, (3, 3), 0).astype(np.float32) / 255.0
    layer = img.copy()
    layer[:, :, 3] = (alpha.astype(np.float32) * soft).astype(np.uint8)
    save(layer, f"{OUT}/spidey-arm{name.lower()}.webp")
    hole = cv2.bitwise_or(hole, forearm)

# --- fill the body behind the removed forearms -----------------------------------------
hole_d = cv2.dilate(hole, np.ones((3, 3), np.uint8))
known_opaque = (alpha > 0).astype(np.uint8) * 255
# Alpha: continue the silhouette into the hole, then harden it into a clean edge.
a_fill = cv2.inpaint(known_opaque, hole_d, 9, cv2.INPAINT_TELEA)
a_fill = cv2.GaussianBlur(np.where(a_fill > 140, 255, 0).astype(np.uint8), (3, 3), 0)
# Colour: inpaint from opaque neighbours only (transparent pixels are black and would bleed).
bgr = img[:, :, :3].copy()
unknown = cv2.bitwise_or(hole_d, cv2.bitwise_not(known_opaque))
c_fill = cv2.inpaint(bgr, unknown, 7, cv2.INPAINT_TELEA)
sel = hole_d > 0

# Comic art is flat colour: snap the filled pixels to the suit's own palette (BGR) so the
# patch reads as ink and shadow rather than a blur.
PALETTE = np.array([
    (28, 20, 16),     # ink shadow
    (40, 32, 26),     # soft shadow
    # (no reds: the uncovered area sits in the shadow between his legs)
    (130, 92, 44),    # suit blue
    (86, 60, 30),     # dark blue
], np.float32)
px = c_fill[sel].astype(np.float32)
dist = ((px[:, None, :] - PALETTE[None, :, :]) ** 2).sum(-1)
snapped = PALETTE[dist.argmin(1)].astype(np.uint8)
body[:, :, :3][sel] = snapped
body[:, :, 3][sel] = a_fill[sel]

# Ink the new silhouette edge, like the rest of the drawing.
opaque = (body[:, :, 3] > 128).astype(np.uint8)
edge = cv2.subtract(opaque, cv2.erode(opaque, np.ones((5, 5), np.uint8)))
ink = (edge > 0) & sel
body[:, :, :3][ink] = (14, 10, 8)
save(body, f"{OUT}/spidey-body.webp")
print("ok", W, H)
