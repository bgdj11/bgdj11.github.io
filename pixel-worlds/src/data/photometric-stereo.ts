import type { MediaAsset, Project } from './portfolio'
import { photometricMethods } from './photometric-methods'

const repo = 'https://github.com/bgdj11/photometric-stereo-reconstruction'
const folder = '/media/projects/photometric-stereo/'
// Reserve the figures' natural proportions before the browser loads them.
const sizes: Record<string, [number, number]> = {
  model: [1613, 1100], height: [576, 576], landscape: [1529, 924],
  canyon_inputs: [960, 660], mountain_range_inputs: [960, 660],
  lights: [1229, 820], spotlight: [1159, 869], network: [1242, 621],
  terrain_ls_normals: [1560, 520], mountain_range_normals: [1560, 520],
  test01: [1260, 366], test02: [1260, 366], mesh: [1148, 718],
  material: [1792, 1120], mountains: [1536, 960], river: [1280, 800],
  'mountain-landscape': [1500, 992], 'canyon-overlook': [1500, 992],
  'spiral-aerial': [1400, 773], 'canyon-rim': [1500, 992],
  'ridge-island': [1400, 781], 'spiral-shore': [1400, 770],
  'blender-canyon': [1450, 934], 'clay-photographs': [1500, 452],
  'capture-setup-detail': [768, 576],
}

function figure(id: string, alt: string, caption?: string): MediaAsset {
  const [width, height] = id.endsWith('_surfaces') ? [1920, 1326]
    : id.endsWith('_heights') ? [1820, 598] : sizes[id] ?? []
  return { id, src: folder + id + '.webp', alt, placeholder: alt, caption, fit: 'contain', width, height }
}

const canyon = figure('canyon_surfaces', 'Overhead canyon reliefs. Original, MLP, Fourier MLP, MLP with height correction, Fourier with height correction, and Fourier with mild correction.')

export const photometricStereo: Project = {
  id: 'photometric-stereo',
  title: 'Photometric Stereo: 3D Surface Modeling from Images',
  subtitle: '3D reconstruction',
  category: 'Vision',
  featured: true,
  year: '2026',
  summary: 'How much of a canyon can six changes in lighting reveal? We fitted a surface to overhead images, compared its ridges with known terrain, then used the same method on two handmade landscapes.',
  contribution: 'Bogdan Đukić & Lea Irt · Image Analysis and Computer Vision, École Polytechnique',
  technologies: ['Python', 'PyTorch', 'Blender', 'Unreal Engine'],
  media: canyon,
  cardMedia: { ...figure('ridge-island', 'The second physical sample at landscape scale'), fit: 'contain' },
  previews: [figure('blender-canyon', 'Reconstructed canyon meshes in Blender'), figure('terrain-material-graph', 'Unreal Engine landscape material node editor')],
  details: [],
  links: [
    { label: 'Source on GitHub', url: repo },
  ],
  caseStudy: [
    {
      heading: 'From six exposures to a surface', navLabel: 'Capture',
      paragraphs: ['We kept the orthographic camera fixed and moved a spotlight around each Blender terrain. The changing shadows reveal the slopes. The original mesh gives us a reference for measuring errors after reconstruction.'],
      media: [
        figure('canyon_inputs', 'Six canyon renders with the spotlight at different azimuths', 'Canyon · The shadow moves across the riverbed.'),
        figure('mountain_range_inputs', 'Six mountain renders with the light moving around the terrain', 'Mountain range · Steeper slopes create larger changes in brightness.'),
      ],
    },
    {
      heading: 'Terrain reconstructions', navLabel: 'Terrain comparison',
      paragraphs: ['Compare the reference, plain MLP and Fourier MLP across the top row. The lower row shows their height corrections and the milder Fourier variant. Each terrain is followed by its height error map.'],
      gallery: {
        slides: [
          ['canyon', 'Canyon', 'Look for the small channels branching from the canyon floor.'],
          ['mountain_range', 'Mountain range', 'Refinement separates the narrow ridges that merge in the plain MLP.'],
          ['volcano', 'Volcano', 'The cone is visible at 256 × 256, but the crater rim remains difficult.'],
        ].flatMap(([id, label, caption]) => [{
          label, image: figure(id + '_surfaces', label + ' reference and five reconstructions', caption),
        }, {
          label: label + ' · Height error', image: figure(id + '_heights', label + ' height error', label + ' · Reference height, estimated height and absolute error from left to right.'),
        }]),
      },
    },
    {
      heading: 'How much detail survives?', navLabel: 'Angular error', layout: 'wide',
      paragraphs: [
        'The biggest improvement in surface orientation came on the mountain range. Adding a local height correction to the Fourier network reduced mean normal error from 13.86° to 7.10°. The right panel shows the angle between estimated and reference normals. Brighter pixels indicate larger errors. Each map has its own scale in degrees.',
      ],
      table: {
        caption: 'Spotlight renders · Mean normal error in degrees / height RMSE in scene units. Lower is better for both.',
        columns: ['Terrain', 'Plain MLP', 'Fourier MLP', 'Fourier + refinement'],
        rows: [
          ['Canyon · 512²', '11.15° / 0.04643', '8.82° / 0.01117', '6.04° / 0.00848'],
          ['Mountain range · 512²', '17.33° / 0.03037', '13.86° / 0.02078', '7.10° / 0.01984'],
          ['Volcano · 256²', '15.33° / 0.01839', '12.94° / 0.01638', '8.95° / 0.01559'],
        ],
      },
      gallery: { slides: [
        { label: 'Mountain range · 7.10°', image: figure('mountain_range_normals', 'Reference normals, recovered normals and angular error on the mountain range', 'Surface orientation on the mountain range. The brightest pixels at right have the largest angular error.') },
        { label: 'Directional control · 0.54°', image: figure('terrain_ls_normals', 'Reference and least-squares normals under directional light', 'Controlled baseline · With known directional lighting, least squares reached a mean normal error of 0.54° on a separate procedural terrain.') },
      ] },
      source: { label: 'Full experiment results', url: repo + '/blob/main/report/RESULTS.md' },
    },
    {
      heading: 'Learning the surface and the lights', navLabel: 'Method', layout: 'triptych',
      paragraphs: ['Each scene starts from a flat surface. Five frequency bands expand two coordinates into 22 inputs for a network with two hidden layers of 48 units. The fitting loop adjusts the surface and lamp parameters against the six observed images. Refinement then holds the lamps fixed and optimizes a smooth correction on the pixel grid.'],
      equations: [{ tex: 'n = (-h_x,-h_y,1) / \\sqrt{1+h_x^2+h_y^2}', explanation: 'The normal at each grid point comes from neighboring heights. That normal, the local light direction, attenuation and spotlight profile determine predicted brightness.' }],
      media: [
        figure('lights', 'Diagram of lights around the model', 'Light positions around a fixed surface.'),
        figure('spotlight', 'Spotlight beam and incidence angle at a point', 'Distance, incidence angle and the beam profile affect brightness.'),
        figure('network', 'Coordinate network with two inputs and one height output', 'Fourier features help the network represent fine ridges. A regularized per-pixel correction recovers local detail.'),
      ],
    },
    { heading: 'Reconstruction methods', navLabel: 'Implementation', variants: photometricMethods },
    {
      heading: 'Tests on real photographs', navLabel: 'Real photographs', layout: 'wide',
      paragraphs: [
        'For the physical test, we shaped a ridged terrain and a spiral from clay. A fixed overhead phone camera photographed each model under six light positions. A foreground mask excludes the table from fitting.',
        'The two physical models have no reference geometry. We measured how well each reconstruction reproduced the six photographs. Refinement lowered normalized image MSE from 0.00417 to 0.00278 on the first model and from 0.00494 to 0.00364 on the spiral. Different combinations of shape and lighting can still explain similar photographs.',
      ],
      gallery: { slides: [
        { label: 'Ridged model', image: figure('test01', 'Estimated heights and normals for real model one across seven methods', 'First model · Compare the estimated height fields above with surface normals below.') },
        { label: 'Spiral', image: figure('test02', 'Estimated heights and normals for the spiral across seven methods', 'Spiral · The inner ridge is visible in both height and orientation.') },
        { label: 'Source photos', image: figure('clay-photographs', 'Six photographs and foreground masks for both clay terrains', 'The same two models under six lighting conditions, with their foreground masks at right.') },
      ] },
    },
    {
      heading: 'Building the Unreal landscape', navLabel: 'Unreal Engine',
      paragraphs: [
        'The export script crops the valid square region of the refined Fourier height map, resamples it to a 505 × 505 Landscape grid, normalizes the range to a 16-bit grayscale PNG and flips rows to match Unreal’s orientation. The saved floating-point arrays retain the reconstruction values; the PNG is a rescaled asset for the editor.',
        'Horizontal and vertical scale are chosen in Unreal because the export removes physical height units. Resampling makes the grid compatible with Landscape without creating additional recovered detail. With geometry in place, we added materials, lighting and water to explore the reconstructions at landscape scale.',
      ],
      media: [figure('material', 'Unreal Engine landscape material graph', 'Unreal Engine Material Editor')],
    },
    {
      heading: 'Finished landscapes', navLabel: 'Landscape results',
      layout: 'collage',
      media: [
        figure('mountain-landscape', 'Mountain ridges above a lake', 'Mountain range reconstruction.'),
        figure('canyon-overlook', 'Water flowing through the reconstructed canyon', 'Canyon viewed from above.'),
        figure('spiral-aerial', 'The reconstructed spiral enclosing a blue lake', 'Hand-shaped spiral transformed into a landscape.'),
        figure('ridge-island', 'The hilly clay sample as a green island', 'The second physical sample at landscape scale.'),
        figure('canyon-rim', 'Canyon walls seen from the rim', 'The reconstructed canyon at ground level.'),
        figure('spiral-shore', 'Reconstructed spiral seen from water level', 'Shoreline of the spiral basin.'),
        figure('river', 'River through the canyon landscape in Unreal Engine', 'Water tracing the canyon floor.'),
      ],
    },
    {
      heading: 'Project film', navLabel: 'Demo', layout: 'wide',
      paragraphs: ['A short walkthrough of image capture, fitting and the finished environments.'],
      media: [{ id: 'demo', src: folder + 'demo.mp4', kind: 'video', poster: folder + 'poster.webp', alt: 'Capture, reconstruction and final landscape', placeholder: 'Project film', width: 1920, height: 1080 }],
    },
  ],
  documents: [
    { title: 'Project report', actionLabel: 'Read report', description: 'Reconstruction method, experiments and results.', url: folder + 'report.pdf', preview: folder + 'report.webp', format: 'PDF · 14 pages' },
    { title: 'Technical notes', description: 'Additional details on the photometric stereo model.', url: folder + 'notes.pdf', preview: folder + 'notes.webp', format: 'PDF · 8 pages' },
    { title: 'Photometric Stereo', description: 'From image capture to the final rendered terrain.', url: folder + 'presentation.pdf', original: folder + 'presentation.pptx', slides: true, preview: folder + 'poster.webp', format: 'PDF · 18 slides' },
  ],
}
