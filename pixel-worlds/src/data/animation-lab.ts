import { animationAdditions } from './course-media'
import type { MediaAsset, Project } from './portfolio'

const recordingHeights: Record<string, number> = {
  water: 519, surface: 452, bounce: 519, walking: 519, transition: 519, ik: 519,
  dqs: 424, lbs: 424, weights: 424, collision: 427, arap: 427, laplacian: 427, twist: 427, sph: 535,
}

const recording = (id: string, alt: string, caption: string): MediaAsset => ({
  id: `animation-${id}`, src: `/media/projects/animation-lab/${id}.webp`,
  poster: `/media/projects/animation-lab/${id}-poster.webp`, kind: 'gif',
  alt, placeholder: alt, caption, fit: 'contain', width: 760,
  height: recordingHeights[id] ?? 428,
})

export const animationLab: Project = {
  id: 'computer-animation-lab',
  title: 'Computer Animation',
  cardSummary: 'Nine interactive C++ studies in character motion, skinning, mesh deformation, collisions, cloth and fluid simulation. Each connects the underlying equations with a working visual demonstration.',
  category: 'Graphics',
  coursework: true,
  featured: false,
  summary: 'Nine interactive C++ exercises move from a single animated surface to articulated characters, editable meshes, cloth and fluids.',
  contribution: 'INF585 / CSC51085EP · École Polytechnique',
  technologies: ['C++', 'OpenGL', 'GLSL', 'CGP', 'Eigen', 'ImGui'],
  media: recording('walking', 'Animated characters walking and turning in the skinning exercise', ''),
  cardMedia: recording('walking', 'Animated characters controlled by skeletal animation and skinning', ''),
  details: [],
  links: [],
  caseStudy: [
    {
      heading: 'Lab 1 · Real-time geometry & shading', navLabel: '1 · Real-time surfaces',
      paragraphs: [
        "The first exercise separates moving an entire object from changing its shape. The cylinder moves with a model transform. A textured 100 × 100 grid updates each vertex from its saved rest position, so displacement does not accumulate between frames.",
        "Two scales of Perlin noise combine broad traveling motion with small surface detail. The UV coordinates stay attached to the grid as its positions and lighting change.",
      ],
      subsections: [
        {
          "heading": "Geometry on the CPU and GPU",
          "paragraphs": [
            "The scene initializes a CPU mesh and its GPU drawable once. Each update evaluates the deformation against saved rest vertices, uploads positions, recomputes triangle normals and uploads those normals. The triangle indices and texture coordinates remain fixed, keeping the texture attached as the surface moves."
          ]
        },
        {
          "heading": "Reading the result",
          "paragraphs": [
            "A rigid model transform moves all vertices together. The noise surface changes local shape. Switching on wireframe exposes the sampled grid, while the moving highlight checks that the normals agree with the new geometry."
          ]
        }
      ],
      equations: [
        {
          "tex": "n=\\frac{(-h_x,-h_y,1)}{\\sqrt{1+h_x^2+h_y^2}}",
          "explanation": "The slopes of a height field determine its shading normal. Each frame updates the grid vertices and normals together."
        },
        {
          "tex": "p_{\\rm clip}=PVM\\bar p,\\qquad p_{\\rm ndc}=p_{\\rm clip,xyz}/p_{\\rm clip,w}",
          "explanation": "Model, view and projection matrices carry a point to clip space. Dividing by its fourth coordinate produces the perspective image."
        }
      ],
      layout: 'wide',
      media: [
        ...animationAdditions[0],
        recording('surface', 'Animated textured surface', 'Procedural displacement changes the surface while its lighting follows the geometry.'),
      ],
    },
    {
      heading: 'Lab 2 · Procedural Surfaces & Ripples', navLabel: '2 · Procedural motion',
      paragraphs: [
        'Motion can be described directly before introducing a full simulation. A textured surface changes over time, emitted spheres follow bouncing trajectories, and a water surface reacts to individual impacts.',
        'The ripple study combines a moving wave with a fading envelope. Multiple impacts overlap on the same surface, while reflection makes the changing shape easier to read.',
      ],
      subsections: [
        {
          "heading": "An event starts a new trajectory",
          "paragraphs": [
            "For a bouncing sphere, elapsed time is measured from the most recent launch or contact. Gravity sets the parabola between impacts. Updating the initial velocity at contact controls the next bounce without accumulating position error from a large frame step."
          ]
        },
        {
          "heading": "Building the water shader",
          "paragraphs": [
            "Each drop stores its impact center and time. Only impacts whose age lies within the chosen lifetime contribute. Radial waves add to the background noise, and the shader samples nearby heights to reconstruct a normal for the reflected environment."
          ]
        }
      ],
      equations: [
        {
          "tex": "H=Ae^{-\\lambda\\tau}e^{-s^2/\\sigma^2}\\cos(\\kappa s),\\quad s=r-c\\tau",
          "explanation": "At age τ the center of the ripple travels at speed c. Its wavelength and decay are independent controls."
        },
        {
          "tex": "p(\\tau)=p_0+v_0\\tau+\\tfrac12 g\\tau^2",
          "explanation": "The vector g points downward. At a collision, a new p₀, v₀ and start time define the following free-flight segment."
        }
      ],
      layout: 'wide',
      media: [
        ...animationAdditions[1],
        recording('water', 'Reflective water surface with expanding ripples', 'Water droplets create overlapping waves on a shader-deformed surface.'),
        recording('bounce', 'Bouncing spheres with contact shadows', 'Ballistic motion and contact shadows make the timing of each bounce visible.'),
      ],
    },
    {
      heading: 'Lab 3 · Giving a Character Motion', navLabel: '3 · Characters',
      paragraphs: [
        'Skeletal animation separates a character’s pose from the surface around it. Clip blending creates continuous transitions between poses, while walking controls move and turn the character through the scene.',
        'Inverse kinematics reverses the usual process: instead of specifying every joint rotation, a target is placed in space and the chain adjusts to reach it. The FABRIK exercise keeps the bone lengths consistent as the target moves.',
      ],
      subsections: [
        {
          "heading": "Clip blending in local coordinates",
          "paragraphs": [
            "The animation time identifies neighboring keyframes. Translation is interpolated linearly and rotation with quaternion interpolation. A transition evaluates both clips, blends the corresponding local joints and then rebuilds global transforms. Using a consistent quaternion sign avoids the long rotational path between equivalent orientations."
          ]
        },
        {
          "heading": "Reaching a target with FABRIK",
          "paragraphs": [
            "A backward pass pins the chain tip to the target and moves each preceding joint along its bone direction. A forward pass restores the root and repeats the length constraints toward the tip. The solver stops after convergence or its iteration budget. An unreachable target stretches the chain in its direction while preserving segment lengths."
          ]
        }
      ],
      equations: [
        {
          "tex": "G_j=G_{\\mathrm{parent}(j)}L_j",
          "explanation": "A local pose L becomes a world transform G through its parent. Turning a shoulder also moves the elbow and wrist."
        },
        {
          "tex": "\\|p_{j+1}-p_j\\|=\\ell_j",
          "explanation": "Every FABRIK projection enforces the original bone length ℓⱼ. The root position and end target determine the boundary conditions."
        }
      ],
      layout: 'wide',
      media: [
        ...animationAdditions[2],
        recording('transition', 'Smooth transition between skeletal animation clips', 'Joint translations and quaternion interpolation blend between animation clips.'),
        recording('ik', 'Character joint chain reaching an interactive target', 'Inverse kinematics: a chain of bones follows a target while retaining its segment lengths.'),
      ],
    },
    {
      heading: 'Lab 4 · Skinning Without the Twist Collapse', navLabel: '4 · Skinning',
      paragraphs: [
        'Skinning connects a mesh to its skeleton. Linear Blend Skinning is straightforward, but averaging transforms can make a twisted shape lose volume. Dual Quaternion Skinning offers a different way to blend rigid motion.',
        'These studies compare the visible deformation and explore automatically generated vertex weights, before combining skinning with a complete animated character.',
      ],
      subsections: [
        {
          "heading": "From bone proximity to vertex weights",
          "paragraphs": [
            "The weight generator measures distance to each bone segment, clamps very small distances and uses normalized inverse powers. The exponent controls how strongly nearby bones dominate. A joint with several children uses the closest segment. Because this is Euclidean distance, a nearby separate body part can receive influence."
          ]
        },
        {
          "heading": "Dual quaternion blending",
          "paragraphs": [
            "Each relative rigid transform is stored as rotation and dual translation parts. Before blending, signs are aligned to a reference quaternion. The real part is normalized and the translation recovered from the dual part. Comparing LBS and DQS under a twist reveals the cross-section collapse caused by averaging rotation matrices."
          ]
        }
      ],
      equations: [
        {
          "tex": "p_i'=\\sum_j w_{ij}\\,G_j B_j^{-1}\\bar p_i",
          "explanation": "Each joint first undoes its bind pose B and applies its current pose G. Normalized weights recover the original vertex in the rest pose."
        },
        {
          "tex": "w_{ij}=\\frac{\\max(d_{ij},\\epsilon)^{-\\alpha}}{\\sum_k\\max(d_{ik},\\epsilon)^{-\\alpha}}",
          "explanation": "Distances dᵢⱼ come from the vertex to the bone segment. Increasing α concentrates influence near the closest bones."
        }
      ],
      layout: 'wide',
      media: [
        ...animationAdditions[3],
        recording('dqs', 'Dual quaternion skinning deformation', 'Dual Quaternion Skinning preserves the shape during twisting.'),
        recording('lbs', 'Linear blend skinning deformation', 'Linear Blend Skinning provides the reference deformation.'),
        recording('weights', 'Character with automatically generated skinning weights', 'Bone-distance-based weights connect an unweighted mesh to a skeleton.'),
      ],
    },
    {
      heading: 'Lab 5 · Collision & Contact', navLabel: '5 · Collisions',
      paragraphs: [
        'Falling spheres make collision response easy to inspect. Contacts with the box and with other spheres change velocities, while restitution and friction control how much energy remains after impact.',
        'This exercise connects the mathematical response to a visible result: bouncing, sliding and settling instead of objects passing through one another.',
      ],
      subsections: [
        {
          "heading": "Detect, separate, then respond",
          "paragraphs": [
            "A sphere touches a plane when its signed center distance reaches its radius. Two spheres overlap when center distance is less than the sum of radii. The solver corrects penetration along the contact normal, then modifies approaching velocities. Separating contacts receive no additional rebound impulse."
          ]
        },
        {
          "heading": "Restitution and friction",
          "paragraphs": [
            "Restitution controls the normal relative velocity after impact. Tangential friction acts along the sliding component and is bounded by the normal response. Repeating collision handling inside smaller simulation steps helps fast spheres avoid crossing an obstacle between checks."
          ]
        }
      ],
      equations: [
        {
          "tex": "j=-\\frac{(1+e)(v_a-v_b)\\cdot n}{1/m_a+1/m_b}",
          "explanation": "For approaching spheres with n directed from b to a, j is the normal impulse. Restitution e sets the rebound speed."
        },
        {
          "tex": "v_{\\rm rel,n}^{+}=-e\\,v_{\\rm rel,n}^{-}",
          "explanation": "For an active approaching contact, e = 1 gives a perfectly elastic normal response and e = 0 removes the normal closing velocity."
        }
      ],
      layout: 'wide',
      media: [
        ...animationAdditions[4],recording('collision', 'Spheres colliding inside a box', 'Sphere–plane and sphere–sphere contact in a bounded simulation.')],
    },
    {
      heading: 'Lab 6 · Editing a Shape by Moving a Handle', navLabel: '6 · Deformation',
      paragraphs: [
        'Local tools twist, translate or expand a selected part of a surface. Smooth falloff makes the transition into the untouched region gradual.',
        'The Laplacian and As-Rigid-As-Possible exercises go further: a small set of fixed and moving handles drives a larger mesh. Comparing the bunny recordings makes the difference in shape preservation visible.',
      ],
      subsections: [
        {
          "heading": "Assembling the editing system",
          "paragraphs": [
            "Uniform Laplacian rows store a vertex minus its one-ring average. Constraint rows select fixed and moving handles, scaled by the square root of their energy weight. The sparse matrix is reused for x, y and z while changing handle positions updates only the right-hand sides. Each disconnected component needs an anchor."
          ]
        },
        {
          "heading": "The rotation-aware solve in this exercise",
          "paragraphs": [
            "The implementation fits a proper rotation to each one-ring using an SVD, rotates its reference differential coordinate and solves the position system again. Four local/global iterations run per update. The determinant correction excludes reflections. The ear keeps more of its local form when the target rotates."
          ]
        }
      ],
      equations: [
        {
          "tex": "E=\\sum_i\\|q_i-\\tfrac1{|N_i|}\\sum_{j\\in N_i}q_j-R_i\\delta_i\\|^2+\\sum_{i\\in C}\\omega_i\\|q_i-c_i\\|^2",
          "explanation": "This is the guide’s rotated-Laplacian energy. δᵢ is the rest differential coordinate, cᵢ a handle target and ωᵢ its soft constraint weight."
        }
      ],
      layout: 'wide',
      media: [
        ...animationAdditions[5],
        recording('arap', 'Stanford bunny deformed using ARAP handles', 'As-Rigid-As-Possible deformation of the bunny mesh.'),
        recording('laplacian', 'Stanford bunny deformed with Laplacian editing', 'Laplacian editing provides a useful comparison on the same kind of mesh.'),
      ],
    },
    {
      heading: 'Lab 7 · Soft Objects & Cloth', navLabel: '7 · Cloth',
      paragraphs: [
        'Shape matching moves particle-based objects toward a reference shape. Elasticity lets them recover after deformation; plasticity allows a lasting change.',
        'The cloth exercise uses a connected particle grid. Gravity, springs, wind and collisions work together to produce folds and draping around a sphere. Interactive parameters expose how sensitive the fabric is to stiffness, damping and timestep.',
      ],
      subsections: [
        {
          "heading": "Position-based shape matching",
          "paragraphs": [
            "The solver predicts particle positions, projects collisions and shape constraints, then reconstructs velocity from the final displacement. Centers and a covariance matrix give the best fitting rigid frame. Elasticity blends toward its goal positions. Plasticity updates the reference positions only when deformation exceeds a yield threshold."
          ]
        },
        {
          "heading": "Integrating cloth forces",
          "paragraphs": [
            "Structural springs connect grid neighbors, shear springs connect diagonals and bending springs resist longer-range folding. Gravity, damping and wind add to the spring forces. Anchors are restored after integration and contacts are projected out of the sphere and ground. The number of substeps affects stability at high stiffness."
          ]
        }
      ],
      equations: [
        {
          "tex": "F_{i\\leftarrow j}=k(\\|p_j-p_i\\|-\\ell_0)\\frac{p_j-p_i}{\\|p_j-p_i\\|}",
          "explanation": "Hooke’s law pulls stretched springs toward their rest length. Structural, shear and bending connections resist different changes in the fabric."
        },
        {
          "tex": "g_i=c+R(p_i^{\\rm ref}-c^{\\rm ref}),\\qquad v_i^{n+1}=(\\widetilde p_i-p_i^n)/\\Delta t",
          "explanation": "Shape matching pulls particles toward the rigid goals gᵢ. The corrected positions determine the velocity used by the next step."
        }
      ],
      layout: 'wide',
      media: [
        ...animationAdditions[6],
        recording('cloth', 'Cloth draping and colliding with an interactive sphere', 'The fabric responds to contact with the sphere and ground.'),
        recording('elastic', 'Elastic shape-matching objects', 'Elastic objects deform under contact and move back toward their reference shape.'),
      ],
    },
    {
      heading: 'Lab 8 · Smoothed Particle Hydrodynamics', navLabel: '8 · Particle fluids',
      paragraphs: [
        "Each moving particle carries mass and samples its neighbors through a smoothing kernel. Density above the rest value generates pressure. Viscosity damps differences in neighboring velocities.",
        "Increasing the smoothing radius changes the neighborhood used for density and force estimates. The recording shows the response at a wall, where pressure pushes the compressed particles apart.",
      ],
      subsections: [
        {
          "heading": "Pressure from local density",
          "paragraphs": [
            "The poly6 density kernel includes each particle’s own mass. A linear equation of state converts density error into pressure. The pressure interaction uses a symmetric average and opposite kernel gradients for a pair of particles, producing equal and opposite forces."
          ]
        },
        {
          "heading": "Viscosity and visualization",
          "paragraphs": [
            "The viscosity term depends on neighboring velocity differences and smooths momentum. A separate Gaussian field draws the blue continuous-looking surface. Changing its visual width changes the appearance, while the physical kernel radius and timestep control the simulation."
          ]
        }
      ],
      equations: [
        {
          "tex": "\\rho_i=\\sum_j m_j W(\\|p_i-p_j\\|,h)",
          "explanation": "The compact support of the smoothing kernel W limits the sum to nearby particles. The resulting density drives the pressure force."
        },
        {
          "tex": "P_i=k(\\rho_i-\\rho_0),\\qquad W(r,h)=\\frac{315}{64\\pi h^9}(h^2-r^2)^3\\quad(0\\le r\\le h)",
          "explanation": "ρ₀ is the rest density. The density kernel is zero outside h. A larger pressure stiffness k needs more conservative time integration."
        }
      ],
      layout: 'wide',
      media: [
        ...animationAdditions[7],
        recording('sph', 'Particle-based fluid simulation with viscosity', 'SPH: neighboring particles exchange forces through pressure and viscosity.'),
      ],
    },
    {
      heading: 'Lab 9 · Stable Fluids', navLabel: '9 · Grid fluids',
      paragraphs: [
        "The final exercise stores velocity and dye on a fixed grid. Semi-Lagrangian advection traces a cell center backward through the velocity field and interpolates its previous value. Implicit diffusion smooths neighboring samples.",
        "Pressure projection lets the dye circulate around vortices while limiting artificial compression. Compare the advection-only recording with the projected flow.",
      ],
      subsections: [
        {
          "heading": "Advection and implicit diffusion",
          "paragraphs": [
            "Backtracing through the velocity field locates the previous position of the sample. Bilinear interpolation reads dye or velocity at that position. This semi-Lagrangian step remains stable at larger timesteps but smooths small detail. Diffusion is solved implicitly with neighboring grid values."
          ]
        },
        {
          "heading": "Projection and boundaries",
          "paragraphs": [
            "The code measures divergence, solves a discrete Poisson equation and subtracts the pressure-like gradient. Boundary values are refreshed as the grid is updated. Check divergence after projection, because visible swirling alone does not verify incompressibility."
          ]
        }
      ],
      equations: [
        {
          "tex": "\\nabla^2\\phi=\\nabla\\cdot u^*,\\qquad u=u^*-\\nabla\\phi",
          "explanation": "Solving for the potential and subtracting its gradient removes the divergent component of the intermediate velocity."
        },
        {
          "tex": "q^{n+1}(x)=q^n(x-\\Delta t\\,u(x)),\\qquad (I-\\nu\\Delta t\\,\\Delta)u^{n+1}=u^*",
          "explanation": "The first expression transports a sampled field. The second is backward-Euler diffusion with viscosity ν."
        }
      ],
      layout: 'wide',
      media: [
        ...animationAdditions[8],
        recording('advection', 'Fluid density transported through a velocity field', 'Semi-Lagrangian advection carries density through the grid.'),
        recording('stable-fluid', 'Grid-based fluid forming vortical motion', 'Stable Fluids with a divergence-free projection step.'),
      ],
    },
  ],
}

