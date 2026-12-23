import type { ProjectSection } from './portfolio'

const repo = 'https://github.com/bgdj11/photometric-stereo-reconstruction/blob/main/'

export const photometricMethods: ProjectSection[] = [
  {
    heading: 'Least Squares, Robust Reweighting & Normal Integration', navLabel: 'LS & IRLS',
    paragraphs: [
      'The first implementation solves classical photometric stereo independently at each pixel. With known directional lights, intensity is linear in the albedo-scaled normal g. Solving the small least-squares problem recovers its magnitude as reflectance and its direction as the surface normal.',
      'Huber IRLS starts from that solution and repeatedly downweights observations with large residuals. This makes the estimate less sensitive to outliers, but it still assumes one constant direction per exposure. A nearby spotlight changes both direction and intensity across the surface, so robust reweighting alone cannot repair that model mismatch.',
      'Both baselines recover normals first. A sparse least-squares integration then fits neighboring height differences to the average normal-derived slopes. Pixel spacing follows the camera frame width, image rows are handled with the correct vertical sign, and mean-centering removes the arbitrary constant height offset.',
    ],
    equations: [
      { tex: '\\mathbf I=L\\mathbf g,\\qquad \\mathbf g=\\rho\\mathbf n,\\qquad \\hat{\\mathbf g}=\\arg\\min_{\\mathbf g}\\|L\\mathbf g-\\mathbf I\\|_2^2', explanation: 'Each row of L is one known light direction. The observation vector contains the intensities of one pixel across the exposures.' },
      { tex: 'w_i=\\min\\!\\left(1,\\frac{\\delta}{|r_i|}\\right),\\qquad r_i=(L\\mathbf g)_i-I_i', explanation: 'Huber reweighting keeps small residuals at full weight and reduces the influence of large ones. The implementation performs repeated weighted least-squares updates.' },
    ],
    table: {
      caption: 'Lighting controls explain why a different image model was needed.',
      columns: ['Experiment', 'Observation'],
      rows: [
        ['Known directional Sun, 256²', 'LS mean normal error: 0.54° on generated terrain; 0.11° on the bump'],
        ['Nearby Spot, one global direction', 'About 28–32° mean normal error on bump, terrain and pyramid tests'],
        ['Huber IRLS under the same Spot approximation', 'Less than 0.13° change: the lighting geometry remains incorrect'],
      ],
    },
    source: { label: 'Baseline solvers and normal integration', url: repo + 'scripts/algorithms' },
  },
  {
    heading: 'Height Networks, Fourier Features & Cubic B-Splines', navLabel: 'Networks & splines',
    paragraphs: [
      'The neural formulation represents the height field directly: a coordinate enters the network and one height comes out. A plain network has dimensions 2 → 48 → 48 → 1 with tanh hidden activations. It is fitted separately to each scene, and a zero-initialized output layer starts reconstruction from a flat surface.',
      'Fourier features append sine and cosine values at five frequency scales. The original two coordinates plus twenty periodic features give 22 inputs. This lets the same small network express finer ridges than the plain coordinate model, while surface derivatives supply the normals for rendering.',
      'We also tested a cubic B-spline input expansion. These smooth piecewise-polynomial basis functions provide an alternative to periodic Fourier features. The comparison held the input width and network parameter count fixed; Fourier features produced lower normal and height errors in the recorded Canyon run and were retained for the main pipeline.',
    ],
    equations: [
      { tex: '\\gamma(u)=\\left[u,\\left\\{\\sin(2\\pi\\,2^k u/W),\\cos(2\\pi\\,2^k u/W)\\right\\}_{k=0}^{F-1}\\right]', explanation: 'The encoding is applied to x and y, using frame width W and F = 5 bands. The resulting network is 22 → 48 → 48 → 1; lighting parameters are optimized separately.' },
    ],
    table: {
      caption: 'Textured Canyon at 256², one seed, 3,500 steps. Mean normal error in degrees; height RMSE in scene units.',
      columns: ['Input / hidden layers', 'Normal error', 'Height RMSE', 'Fit time'],
      rows: [
        ['Fourier / 48, 48', '8.78°', '0.01193', '38.48 s'],
        ['Fourier / 48, 48, 48', '8.26°', '0.01036', '40.49 s'],
        ['Fourier / 48, 48, 48, 48', '8.12°', '0.01022', '41.58 s'],
        ['Fourier / 96, 96', '9.27°', '0.02058', 'Not compared here'],
        ['Cubic B-spline / 48, 48', '10.61°', '0.03830', 'Not compared here'],
      ],
    },
    subsections: [
      { heading: 'What the comparison tells us', paragraphs: ['The matched Fourier and spline models both use 22 input features and 3,505 network parameters. Extra depth helped modestly in this run, whereas doubling the width did not. These measurements motivate the compact Fourier model without implying that one architecture wins for every surface or random seed.'] },
    ],
    source: { label: 'Feature comparison implementation', url: repo + 'scripts/analysis/mlp/compare_features.py' },
  },
  {
    heading: 'Fitting Unknown Spotlights and Surface Reflectance', navLabel: 'Differentiable lighting',
    paragraphs: [
      'For a surface point X = (x, y, h), each lamp has its own position and beam axis. The renderer computes the local light direction and distance at every point, combines Lambertian incidence with inverse-square attenuation, and applies a smoothstep spotlight profile. A shared cone angle and blend describe the same lamp moved between exposures.',
      'Reflectance is recalculated in closed form at every pixel from the current shading and observed intensities. One reflectance value is shared across that pixel’s exposures, while different pixels can have different values. This allows diffuse texture without asking the height network to explain every dark patch as a geometric depression.',
      'Adam jointly adjusts the height network, lamp positions, axes and shared beam parameters. Lamp locations are bounded and axes point into the downward hemisphere. Surface and light parameters have separate learning rates, both 0.002 by default. The usual 3,500-step run restores the state with the lowest image MSE; reference geometry is used only afterward for evaluation.',
    ],
    equations: [
      { tex: 'd_i=\\|\\mathbf p_i-\\mathbf X\\|_2,\\quad \\mathbf l_i=\\frac{\\mathbf p_i-\\mathbf X}{d_i},\\quad s_i=\\frac{\\max(0,\\mathbf n\\cdot\\mathbf l_i)b_i}{d_i^2},\\quad \\widehat I_i=\\rho s_i', explanation: 'The beam factor b varies across the surface, as do lamp distance and direction. This is the geometry missing from the global-direction baseline.' },
      { tex: '\\rho(x,y)=\\frac{\\sum_i s_i I_i}{\\sum_i s_i^2},\\qquad \\mathcal L_{\\mathrm{image}}=\\frac{1}{K|\\Omega|}\\sum_{(x,y)\\in\\Omega}\\sum_i(\\widehat I_i-I_i)^2', explanation: 'Reflectance is solved analytically, with a small denominator bound in code. The differentiable objective averages image error over K exposures and valid pixels Ω.' },
    ],
    subsections: [
      { heading: 'Preparing observations', paragraphs: ['Images are converted to grayscale linear intensities and normalized by one common maximum over valid observations. The synthetic foreground mask comes from brightness and boundary erosion. Synthetic lamp initialization uses relative brightness; real-photo initialization uses approximate azimuths recorded in frames.csv.'] },
      { heading: 'What is being estimated', paragraphs: ['The lamp tensors are independent trainable variables, not extra network outputs. Known-light controls fix them. A common lamp-power factor is absorbed into reflectance; separate powers for each exposure are not estimated.'] },
    ],
    source: { label: 'Surface, spotlight and reflectance implementation', url: repo + 'scripts/algorithms' },
  },
  {
    heading: 'Recovering Detail with a Regularized Height Correction', navLabel: 'Height refinement',
    paragraphs: [
      'The coordinate network gives a coherent initial terrain but can smooth away small structures. A second optimization starts from that saved height map and adds one correction value per valid pixel. It holds the fitted lamps fixed and initializes all corrections to zero, so this stage concentrates on local geometry.',
      'The objective combines the same image-fitting error with a penalty on differences between neighboring correction values. Regularizing the correction preserves structure already present in the starting terrain. A larger weight makes the adjustment smoother; a smaller weight gives it more freedom to recover detail and also to fit image noise.',
      'The experiments apply this step to both plain and Fourier MLP heights and include a mild Fourier correction with different learning rate and regularization. This is a separate grid optimization, not an additional neural network. The six-panel comparison at the start of the page makes the alternatives directly visible.',
    ],
    equations: [
      { tex: 'h=h_0+\\Delta h,\\qquad \\mathcal L_{\\mathrm{refine}}=\\mathcal L_{\\mathrm{image}}+\\lambda\\mathcal R(\\Delta h)', explanation: 'The saved network height h₀ is the starting point. Neighboring finite differences of Δh, scaled by pixel spacing, define the smoothness penalty; λ is a chosen hyperparameter.' },
    ],
    source: { label: 'Pixel-grid correction and regularization', url: repo + 'scripts/algorithms/height_correction.py' },
  },
]
