# Portfolio case studies: copy

Draft copy for const-variable.github.io. Every number comes from the Oct–Nov 2026 work summary and the ML techniques report. Text in [brackets] is for you to confirm or fill in before publishing.

---

## 01 · AI · Computer vision · Live demo

# FloorPlan3D
### Turn a 2D floor plan into a 3D home you can walk through.

**Card summary (collapsed view)**
Upload a floor plan image or PDF and get an editable, walkable 3D model with walls, doors, windows and furniture in place. Live, with every release gated by a benchmark.

`PyTorch` `Computer vision` `Three.js` `FastAPI`
**0.93 F1** doors and windows · **0.97 F1** rooms · **443** automated checks per release
[Try the live demo ↗] [How it works ↓]

---

**The problem**
A floor plan shows a layout but not a space. You can't tell from a 2D drawing whether the sofa fits, how the kitchen connects to the dining room or how a bedroom feels at eye level. Seeing that in 3D usually means someone rebuilds the drawing by hand in a modelling tool.

**My role**
[Sole engineer], end to end: the ML models, the geometry pipeline, the 3D web studio and the release process. Oct–Nov 2026.

**What I built**
A web app that reads a floor plan and builds the 3D model for you:

- It reads the printed dimensions to work out the real scale of the drawing.
- It finds the walls, rooms, doors, windows and furniture.
- It builds a 3D model you can orbit, walk through at eye level and correct by hand.
- You can export it as GLB, share a read-only link and render images.

**How it works**
Classical computer vision is the backbone, and three small models I trained help it:

- A **Faster R-CNN detector** finds door arcs, windows and furniture symbols.
- A **U-Net wall model** rejects things that look like walls but aren't, such as rug borders and counter edges.
- A **ResNet-18 classifier** decides whether a gap in a wall is a door, a window or an open archway.

The models can add or veto, never take over. If they're unsure, the app falls back to rules and lists the item under *Please check* instead of guessing.

**The hard part: models need common sense**
The detector was good, but on its own it made mistakes no person would: it read wall junctions as doors and put beds in the middle of rooms. The fix was to surround the model with simple rules from the real world:

- An opening has to sit on a wall.
- Beds go against a wall, with bedside tables next to them.
- Chairs face their table.
- Nothing blocks a door's swing.

Each rule is checked on every benchmark plan before a release.

**Training without real data**
I couldn't find a large set of labelled real floor plans licensed for commercial use. The best-known datasets are non-commercial only. So I wrote a generator that draws synthetic plans from ~17,000 CC BY layouts. Each plan uses a random real-world drawing style and is then degraded to look like a scan, screenshot or phone photo. Labels come out exact, with no hand labelling.

Cluttered CAD sheets were the next problem. To handle them I added "hard negatives": title blocks, grid bubbles, legends and parked cars that are drawn on the plan but never labelled. On one busy sheet, false detections outside the rooms fell from 34 to 1.

**Shipping with guardrails**
Synthetic scores are flattering, so decisions use a fixed benchmark of 18 real plans the models never train on. The training scripts refuse to read those folders. Before the public demo updates, a release has to pass four checks:

1. 443 automated tests
2. A check of all 80 furniture models
3. The plan rules on every benchmark plan
4. A benchmark comparison against the live version

A change that makes any plan or class worse is held back.

**Results**
- **0.93 F1** for door and window detection on 15 hand-checked real plans
- **0.97 F1** for room detection, and drawn scale **within 0.1%**, on the 7 plans labelled in full
- Window recall **0.54 → 0.94** and opening-type accuracy **0.63 → 0.87** after adding the trained detector
- Live public demo, updated only when every check passes

**What I'd do next**
Keep walkways clear beside beds and in front of wardrobes, and reduce missed doors on very busy plans.

**What I learned**
A benchmark doesn't only tell you whether a change helped. It's what lets you ship confidently and say no to changes that feel better but aren't.

*Visuals: (1) hero: the studio with the 3D model beside the detected plan; (2) before/after: input plan → 3D walkthrough; (3) a diagram of the 7-step pipeline with the 3 models plugged in; (4) a 15–20 s screen recording of upload → walkthrough.*

---

## 02 · AI · Spatial computing · Pilot

# Trends Store Digital Twin
### Four CCTV feeds, one 3D store: following shoppers across cameras.

**Card summary (collapsed view)**
A replay that turns four separate CCTV views of a retail floor into one 3D store, with each shopper tracked across cameras as an avatar with a trail and a gaze cone.

`Multi-view geometry` `Tracking` `3D reconstruction` `Pose estimation`
**4** synced cameras · **22** fixtures in the accepted 3D layout · **1,064**-frame camera solve
[See the 3D calibration demo ↗] [How it works ↓]

---

**The problem**
The first floor of a [client name] store in Andheri is covered by four CCTV cameras, each a separate view. To follow one shopper you had to jump between feeds and work out the floor position in your head. Reviewing how people move through the store needed all four cameras on one timeline and one map.

**My role**
[Sole engineer / with team], covering calibration, tracking, 3D reconstruction and the replay viewer. Oct–Nov 2026.

**What I built**
A synchronised four-camera replay beside a 3D model of the store:

- Each person is detected in every camera and placed on the floor of the 3D model.
- People are joined across cameras into a single track.
- Each track is drawn as a colour-matched avatar with a trail.
- An estimated head direction drives viewing cones and an attention overlay on the fixtures.

**How it works**
Learned models find things and geometry places them:

- **Finding people:** Grounding DINO detects people from a text prompt, with no retraining for a new store. ByteTrack follows them within one camera, and ViTPose+ gives body keypoints for head direction.
- **Placing them on the floor:** a person's feet are the one point that's always on the floor. One homography per camera maps that point onto the store floor. Learned matchers (RoMa, LightGlue) link the ceiling CCTV views to a handheld scan of the store.
- **Joining cameras:** tracks are matched across cameras by floor position plus a simple appearance signature (Hungarian matching), then smoothed with a Kalman filter.
- Everything ran locally, so no footage left the machine.

**The hard part: the real world fights back**
Mirrors created phantom shoppers, mannequins looked like people and racks hid people's feet. I added filters that drop positions from reflections, cut-off boxes and points outside a camera's floor area. Every join across cameras can be reviewed.

The scan had its own problems: one rack was fused into its neighbour and part of the aisle floor was missing. I split the rack and rebuilt the floor from nearby geometry and textures.

**Knowing when to stop**
I also tried photo-real reconstruction (Gaussian splatting). Before starting, I set the bar for success at +0.5 dB image quality over the baseline. The best attempt was a global camera solve over 1,064 frames, and it gained +0.17 dB. Every other approach plateaued around the same point, so the limit was the original scan, not the method. I stopped and recommended a new scan rather than polishing further.

**Results**
- **Accepted:** the 22-fixture 3D store layout with the repaired aisle
- **Pilot:** the four-camera synchronised replay with cross-camera tracks and attention overlay
- **Tried and stopped:** photo-real reconstruction, with a written close-out that sets up the next scan

**Honest status**
Positions and head direction are approximate and not yet checked against measured ground truth. That's the next step, followed by loading the new scan.

**What I learned**
Calling something a pilot is a feature, not a weakness. Being clear about what's approximate kept stakeholder expectations right and pointed reviewers at exactly what still needs work.

*Visuals: (1) hero: the four CCTV tiles beside the 3D store with avatars; (2) the 3D store layout with the repaired aisle; (3) a short loop of a shopper handed from one camera to the next. Blur all faces and get the client's OK before publishing any footage.*

---

## Section intro (above both projects)

**Selected work**
Lately I've been turning flat inputs into 3D spaces people can explore: floor plans into walkable homes, and CCTV footage into a live map of a store. Both pair learned models with plain geometry, because neither worked alone on real data.
