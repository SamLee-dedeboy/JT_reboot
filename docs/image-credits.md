# Image credits

Where each photo under `public/images/` came from, so credit lines can be added to the
site later. The files themselves carry no metadata (EXIF/XMP is stripped on conversion),
so this ledger is the only record. Add a row whenever a photo is added or replaced.

Photos already credited on the page (a `credit` field in content, such as the habitat
photos in `src/content/scenarios/newGreenWatershed.ts`) are tracked there and are not
repeated here.

Status: **known** (source and photographer confirmed), **partial** (source known,
photographer or original ID missing), **unknown** (still to trace).

## Banners: `public/images/banners/evaluation/`

None of these banners shows a credit on the site yet.

| File                                     | Used on                                                                                                                                   | Subject                                                                      | Source                                                                        | Photographer | Status  |
| ---------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- | ----------------------------------------------------------------------------- | ------------ | ------- |
| `criterion-ecocultural-restoration.webp` | Eco-cultural Restoration criterion page hero; New Green Watershed, "Advancing eco-cultural restoration and Indigenous stewardship" banner | Aerial of tule marsh and channels at Dutch Slough, levee and farmland beyond | DWR Pixel (to confirm; supplied by the team on 2026-12-02 as a 2000×1498 JPG) | ?            | partial |
| `criterion-ecology.webp`                 | Ecology criterion page hero; New Green Watershed banner                                                                                   | Aerial of a flooded Delta tract beside a levee, wind turbines on the horizon | ?                                                                             | ?            | unknown |
| `criterion-economy.webp`                 | Economy criterion page hero                                                                                                               | Aerial of a Delta river town, with boats along the channel                   | ?                                                                             | ?            | unknown |
| `criterion-environmental-justice.webp`   | Environmental Justice criterion page hero                                                                                                 | "Salt water" and "Flooded" road signs on a Sausalito street                  | ?                                                                             | ?            | unknown |
| `criterion-recreation.webp`              | Recreation criterion page hero                                                                                                            | Paddleboarders beside tules                                                  | ?                                                                             | ?            | unknown |
| `evaluation-overview.webp`               | Evaluation overview page hero                                                                                                             | Aerial of a Delta town, river and farmland                                   | ?                                                                             | ?            | unknown |
| `scenario-families.webp`                 | Scenario families page hero                                                                                                               | Aerial of a winding slough between farmed islands                            | ?                                                                             | ?            | unknown |
| `scenario-takeaways.webp`                | Outflow variations placeholder                                                                                                            | Aerial of a flooded tract with emergent marsh, levee road across             | ?                                                                             | ?            | unknown |

## Habitat photos: `public/images/habitats/`

The other photos in this folder show their credit on the page (see the note at the top).

| File                | Used on                                                                       | Subject                                                                                   | Source                                                    | Photographer | Status  |
| ------------------- | ----------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- | --------------------------------------------------------- | ------------ | ------- |
| `franks-tract.webp` | Eco Machine, "Franks Tract: Reshaping water pathways" photo (no credit shown) | Aerial of Franks Tract: open water, remnant levee islands, homes and marinas on the right | ? (supplied by the team on 2026-12-02 as a 2000×1333 JPG) | ?            | unknown |

## Story place photos: `public/images/places/`

Photos of the infrastructure a scenario builds, moved here from the spare library.

| File                       | Used on                                                                       | Subject                                                     | Original in git                                        | Source | Photographer | Status  |
| -------------------------- | ----------------------------------------------------------------------------- | ----------------------------------------------------------- | ------------------------------------------------------ | ------ | ------------ | ------- |
| `franks-tract-levees.webp` | Bolster & Fortify, "Reconstruct levees to hold back saltwater" (credit shown) | Aerial of Franks Tract, open water ringed by levees         | `93289b0:public/images/habitats/franks-tract.webp`     | DWR    | Ken James    | known   |
| `tide-gates.webp`          | Bolster & Fortify, "Install operable gates at Franks Tract"                   | Top-down aerial of tide gates with a log boom               | `d0897ad^:public/images/scenarios/bolster-fortify.jpg` | ?      | ?            | unknown |
| `levee-road.webp`          | Bolster & Fortify, "Fortify the Old River corridor"                           | Top-down aerial of a levee road, marsh strip and open water | `d0897ad^:public/images/scenarios/eco-machine.jpg`     | ?      | ?            | unknown |

## Placeholders still to replace

These story photos borrow an image used elsewhere on the site until the team supplies one
that shows the place itself.

| Used on                                                           | Placeholder                                                         | Wanted                                     |
| ----------------------------------------------------------------- | ------------------------------------------------------------------- | ------------------------------------------ |
| A Tunnel, "Intake facilities in the Northern Delta"               | `scenarios/web/delta-aerial.webp`                                   | The Sacramento River near Hood or Freeport |
| A Tunnel, "A tunnel to carry water beneath the Delta"             | `scenarios/web/a-tunnel.webp` (the scenario's own cover)            | Tunnel construction or a shaft site        |
| A Tunnel, "Pumping facilities to connect to existing system"      | `banners/evaluation/scenario-families.webp`                         | Bethany Reservoir or its pumping plant     |
| Calling on Reserves, "When and how much water is released" banner | `scenarios/web/calling-on-reserves.webp` (the scenario's own cover) | Shasta Dam and Reservoir                   |
| Outflow variations, "More outflow, a fresher Delta" banner        | `banners/evaluation/criterion-ecology.webp`                         | Fresh river water, high flows              |
| Outflow variations, "Less outflow, a saltier Delta" banner        | `banners/evaluation/scenario-takeaways.webp`                        | Low flows or salt reaching the Delta       |

## Spare photos: `docs/photo-library/`

Photos the site has replaced, kept for use elsewhere. They sit outside `public/` so they
are not deployed; copy one into `public/images/` when a page uses it, and move its row
up into the right table. All are 2400 px wide WebP; the full-size originals are in git
history at the commit given.

| File                        | Was                              | Replaced   | Subject                                                                   | Original in git                                                                   | Source | Photographer |
| --------------------------- | -------------------------------- | ---------- | ------------------------------------------------------------------------- | --------------------------------------------------------------------------------- | ------ | ------------ |
| `big-break-open-water.webp` | Eco-cultural Restoration banner  | 2026-12-02 | Big Break: open shallow water, a bridge on the horizon                    | `93289b0:public/images/banners/evaluation/criterion-ecocultural-restoration.webp` | ?      | ?            |
| `tunnel-shaft-titled.webp`  | A Tunnel scenario photo          | 2026-07-15 | Workers at the base of a tunnel shaft; "A TUNNEL" title burned in         | `055743e^:public/images/scenarios/a-tunnel.jpg`                                   | ?      | ?            |
| `barge-barrier-titled.webp` | Bolster & Fortify scenario photo | 2026-07-15 | Aerial of a barge building a barrier; "BOLSTER & FORTIFY" title burned in | `055743e^:public/images/scenarios/bolster-fortify.jpg`                            | ?      | ?            |
| `tule-channel-titled.webp`  | Eco Machine scenario photo       | 2026-07-15 | Channel through tall tules; "ECO MACHINE" title burned in                 | `055743e^:public/images/scenarios/eco-machine.jpg`                                | ?      | ?            |

The three "titled" photos have scenario names burned into the image, so they are only
reusable if a clean original is found (for example on DWR Pixel).

Big Break was swapped for a marsh image at a reviewer's request: it is open water with
little eco-cultural value.

## Filling a row in

For a DWR Pixel photo (pixel-ca-dwr.photoshelter.com), record the original file name
(for example `2026_07_15_NS_0701_...jpg`) and the photographer. The site's credit format
is `Firstname Lastname / California Department of Water Resources`.
