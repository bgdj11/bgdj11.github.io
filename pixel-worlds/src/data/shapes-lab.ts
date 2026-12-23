import { shapesAdditions } from './course-media'
import type { MediaAsset, Project } from './portfolio'

function figure(id: string, alt: string): MediaAsset {
  return { id, src: '/media/projects/shapes-lab/' + id + '.webp', alt, placeholder: alt, fit: 'contain' }
}

export const shapesLab: Project = {
  id: 'shapes-lab', title: 'Digital Representation and Analysis of Shapes',
  category: 'Graphics', coursework: true, featured: false,
  contribution: 'INF574 / CSC_51074_EP · École Polytechnique',
  cardSummary: 'Nine geometry processing studies: curve modeling, heat geodesics, point-cloud registration, conformal maps, subdivision and tangent fields. Interactive results accompany the numerical methods.',
  summary: 'How far apart are two points on a curved surface? Can you flatten a mesh without distorting its angles? Nine exercises explore these questions through interactive geometry, numerical methods and visual comparisons.',
  technologies: ['C++', 'Eigen', 'libigl', 'Polyscope'],
  media: figure('distances', 'Geodesic distance isolines across the bunny mesh'),
  cardMedia: { id: 'heat-sources', src: '/media/projects/shapes-lab/heat-sources.mp4', kind: 'video', alt: 'Interactive heat sources and geodesic distances on a mesh', placeholder: 'Heat method demonstration', fit: 'contain' },
  details: [],
  caseStudy: [
    {
      heading: "TD1 · Transforms & coordinate frames", navLabel: "TD1 · Transforms",
      paragraphs: [
        "A star mesh makes the order of operations visible. Nonuniform scaling changes its proportions. Rotation about a chosen pivot requires translating the pivot to the origin first, then translating the rotated mesh back. The viewer updates the vertices while retaining the original triangles.",
        "A rotation quaternion encodes an axis and a half-angle. Applying it to saved reference vertices gives a pose at a chosen time without accumulating previous frames.",
      ],
      subsections: [
        {
          "heading": "Mesh representation",
          "paragraphs": [
            "Vertices form an n × 3 array and each face stores three vertex indices. Geometry updates change that array while preserving connectivity. Homogeneous coordinates distinguish a point with final coordinate one from a direction with final coordinate zero, so a translation affects only the point."
          ]
        },
        {
          "heading": "Quaternion rotation",
          "paragraphs": [
            "Normalize the axis before constructing the quaternion. A unit quaternion and its conjugate rotate a point represented as a pure quaternion. Rotating reference vertices makes the displayed pose reproducible. Comparing the radius before and after rotation checks the implementation."
          ]
        }
      ],
      equations: [
        {
          "tex": "\\bar p'=T(c)\\,R\\,T(-c)\\,\\bar p",
          "explanation": "With column vectors the rightmost matrix acts first. A vertex at the pivot c stays fixed."
        },
        {
          "tex": "q=(\\cos(\\theta/2),a\\sin(\\theta/2)),\\qquad P'=qPq^*",
          "explanation": "a is a unit axis. For a unit rotation quaternion, the conjugate q* equals its inverse."
        }
      ],
      layout: 'wide',
      media: [
        ...shapesAdditions[0],
        figure("deformed_star", "Nonuniform scaling of the star mesh"),
      ],
    },
    {
      heading: "TD2 · Interpolation through samples", navLabel: "TD2 · Interpolating curves",
      paragraphs: [
        "Joining samples with straight lines leaves a corner at each change of direction. A single Lagrange polynomial passes through every sample, but adding a point can change the curve far away. The many-point example shows the resulting oscillations.",
        "Piecewise cubic splines match derivatives across segment boundaries. Hermite segments let an editor specify both endpoint positions and tangent handles.",
      ],
      subsections: [
        {
          "heading": "Setting up the spline system",
          "paragraphs": [
            "A piecewise cubic has four coefficients per interval. Endpoint interpolation and matching first and second derivatives connect the segments. Two boundary conditions complete the system. The exercise uses zero endpoint slopes. When intervals have different lengths, derivative constraints must include their parameter scale."
          ]
        },
        {
          "heading": "Hermite control",
          "paragraphs": [
            "The two endpoint positions and two derivative vectors determine a cubic segment. The tangent magnitude controls how far the curve initially travels along the handle direction. Moving one handle can create a steep turn even when its direction stays fixed."
          ]
        }
      ],
      equations: [
        {
          "tex": "C_i(1)=C_{i+1}(0),\\quad C_i'(1)=C_{i+1}'(0)",
          "explanation": "For equally spaced knots these constraints join positions and tangents. A cubic spline also matches second derivatives at interior knots."
        },
        {
          "tex": "C(t)=(2t^3-3t^2+1)p_0+(t^3-2t^2+t)m_0+(-2t^3+3t^2)p_1+(t^3-t^2)m_1",
          "explanation": "The Hermite basis imposes both endpoint positions and derivatives for t between zero and one."
        }
      ],
      layout: 'wide',
      media: [
        ...shapesAdditions[1],
        figure("lagrange_many_points", "Oscillation in global polynomial interpolation"),
      ],
    },
    {
      heading: "TD3 · Bézier curves & swept tubes", navLabel: "TD3 · Bézier modeling",
      paragraphs: [
        "De Casteljau evaluation repeatedly interpolates neighboring control points until one point on the curve remains. The two outside edges of this construction give the control polygons of the split curve.",
        "Subdivision produces finer line segments for rendering. Sweeping circles in planes perpendicular to the curve tangent turns the resulting centerline into a tube.",
      ],
      subsections: [
        {
          "heading": "Exact splitting and adaptive drawing",
          "paragraphs": [
            "De Casteljau’s interpolation triangle yields control points for both child curves at a split parameter. Recursively subdividing until a polygon is sufficiently flat gives a polyline with more samples where the curve bends. The split preserves the original curve exactly."
          ]
        },
        {
          "heading": "Sweeping a cross-section",
          "paragraphs": [
            "Curve derivatives provide tangent and curvature. A pair of perpendicular directions spans each cross-section. Sampling a circle in this plane produces rings which are connected into a tube. A stable frame is important near straight portions where curvature becomes very small."
          ]
        }
      ],
      equations: [
        {
          "tex": "P_i^{(r)}(t)=(1-t)P_i^{(r-1)}(t)+tP_{i+1}^{(r-1)}(t)",
          "explanation": "Each row of the construction has one fewer point. Its final row gives the exact Bézier point at t."
        },
        {
          "tex": "S(t,\\theta)=C(t)+r\\,[\\cos\\theta\\,N(t)+\\sin\\theta\\,B(t)]",
          "explanation": "N and B form an orthonormal basis perpendicular to the tangent. The radius r sets the tube thickness."
        }
      ],
      layout: 'wide',
      media: [
        ...shapesAdditions[2],
        figure("TD3-Task6", "Circular sections swept along a Bézier centerline"),
      ],
    },
    {
      heading: "TD4 · Intrinsic distance from heat flow", navLabel: "TD4 · Heat geodesics",
      paragraphs: [
        "Halfedges connect each triangle to its neighbors. Angles and dual vertex areas give local curvature, while opposite angles supply the cotangent weights for diffusion.",
        "A short heat pulse starts at selected vertices. Normalizing its negative gradient yields an outward direction in each triangle. A Poisson solve then recovers a distance potential whose isolines wrap around the bunny.",
      ],
      subsections: [
        {
          "heading": "Building discrete operators",
          "paragraphs": [
            "The angle deficit divided by dual area estimates Gaussian curvature at an interior vertex. Cotangent weights accumulate opposite-angle contributions from incident triangles. The negative semidefinite Laplacian L has zero row sums, and M stores vertex areas. Fixed mesh and timestep allow reuse of the heat-system factorization."
          ]
        },
        {
          "heading": "Recovering distance",
          "paragraphs": [
            "After one short implicit heat step, normalize the negative face gradient to get outward directions. Their divergence supplies the right-hand side of a Poisson equation. A reference value removes the additive constant. The solution’s isolines show distance along the surface around ears and protrusions."
          ]
        }
      ],
      equations: [
        {
          "tex": "(M-tL)u=M u_0,\\qquad X=-\\frac{\\nabla u}{\\|\\nabla u\\|}",
          "explanation": "M stores vertex areas and L is the negative semidefinite cotangent matrix. Distance follows the surface, including around the ears."
        },
        {
          "tex": "w_{ij}=\\tfrac12(\\cot\\alpha_{ij}+\\cot\\beta_{ij}),\\qquad L\\phi=M\\,\\operatorname{div}X",
          "explanation": "An interior edge receives two cotangents and a boundary edge receives one. The anchored potential φ approximates geodesic distance."
        }
      ],
      layout: 'wide',
      media: [
        ...shapesAdditions[3],
      ],
    },
    {
      heading: "TD5 · Registering point clouds", navLabel: "TD5 · Registration & normals",
      paragraphs: [
        "With known point pairs, subtract the centroids and fit a rotation by singular value decomposition. Iterative Closest Point alternates nearest-neighbor matching with rigid fitting when the correspondences are unknown.",
        "Point-to-plane alignment measures residuals along target normals. Local PCA estimates a normal from the least-variance covariance direction. Signs must then be made consistent across neighboring samples.",
      ],
      subsections: [
        {
          "heading": "Alternating correspondence and motion",
          "paragraphs": [
            "ICP builds nearest-neighbor matches, estimates a rigid update and repeats. Centering point pairs removes translation from the rotation fit. An SVD with a determinant correction excludes reflections. Good initial alignment and overlap matter because nearest-neighbor assignments can settle into a local minimum."
          ]
        },
        {
          "heading": "Normal estimation and conditioning",
          "paragraphs": [
            "PCA fits a tangent plane to a local neighborhood. Its smallest covariance eigenvector supplies the normal direction, with a remaining sign ambiguity. On a flat patch, point-to-plane fitting leaves tangential sliding poorly constrained. Samples with varied normals constrain more directions of motion."
          ]
        }
      ],
      equations: [
        {
          "tex": "E(R,t)=\\sum_i [n_i^\\top(Rp_i+t-q_i)]^2",
          "explanation": "A tangential displacement has little cost on a locally flat patch. Several surface orientations are needed to constrain motion."
        },
        {
          "tex": "C_i=\\frac1k\\sum_{j\\in N_i}(p_j-c_i)(p_j-c_i)^\\top,\\qquad C_i n_i=\\lambda_{\\min}n_i",
          "explanation": "The least-variance eigenvector is perpendicular to the best fitting plane. Neighborhood size trades local detail for noise reduction."
        }
      ],
      layout: 'wide',
      media: [
        ...shapesAdditions[4],
        figure("TD5-exo3", "Point-to-plane registration of two sampled shapes"),
        figure("TD5-exo4", "Locally estimated point-cloud normals"),
      ],
    },
    {
      heading: "TD6 · Unwrapping a mesh into UV space", navLabel: "TD6 · Conformal maps",
      paragraphs: [
        "The camel head becomes a flat UV chart. The energy compares the stretching of the map with the oriented area it covers. A small difference means the two local stretch factors are similar, so angles are better preserved.",
        "Centering boundary coordinates removes planar translations, and boundary normalization fixes scale. Inverse iteration reuses a sparse factorization to extract the first nontrivial mode.",
      ],
      subsections: [
        {
          "heading": "Energy and degeneracy",
          "paragraphs": [
            "The conformal objective combines Dirichlet energy and signed area. Its zero map also has zero energy, so a scale constraint is essential. Centering the two boundary coordinates removes both planar translations. Boundary normalization fixes scale without assigning the boundary a predetermined shape."
          ]
        },
        {
          "heading": "Inverse iteration",
          "paragraphs": [
            "Repeatedly solve a regularized sparse system, center the candidate and normalize its boundary scale. The factorization is reused. The residual of the generalized eigenproblem checks convergence. Comparing pinned alternatives shows how a chosen anchor pair changes distortion."
          ]
        }
      ],
      equations: [
        {
          "tex": "Cx=\\lambda Gx,\\qquad \\lambda=\\frac{x^\\top Cx}{x^\\top Gx}",
          "explanation": "x stacks the u and v coordinates, C measures conformal distortion, and G measures centered boundary scale."
        },
        {
          "tex": "(C+\\epsilon I)y=Gx,\\qquad x\\leftarrow\\frac{\\operatorname{center}(y)}{\\sqrt{\\operatorname{center}(y)^\\top G\\operatorname{center}(y)}}",
          "explanation": "The guide uses ε = 10⁻⁸. Centering translates every UV vertex by the boundary mean before normalization."
        }
      ],
      layout: 'wide',
      media: [
        ...shapesAdditions[5],
        figure("flat_camelhead", "Camel-head mesh and its flattened UV parameterization"),
        figure("different_parameterizations", "Spectral map compared with different pinned vertices"),
      ],
    },
    {
      heading: "TD7 · Refinement & Loop subdivision", navLabel: "TD7 · Subdivision",
      paragraphs: [
        "Splitting each triangle into four and projecting new vertices to a sphere improves spherical resolution. Shared edges must share one new vertex or neighboring faces separate.",
        "Loop subdivision smooths a general mesh with weighted edge and vertex stencils. Adaptive subdivision concentrates triangles in high-curvature regions, with transition faces along the boundary of the refined region.",
      ],
      subsections: [
        {
          "heading": "Shared edges and old positions",
          "paragraphs": [
            "A map from each undirected edge to its new vertex avoids cracks between adjacent triangles. All stencils read the previous mesh, and each triangle becomes four children. Updating vertices in place would make the result depend on traversal order."
          ]
        },
        {
          "heading": "Boundary and adaptive rules",
          "paragraphs": [
            "Interior vertices use valence-dependent weights. Boundary vertices blend with their two boundary neighbors. For adaptive refinement, transition faces resolve hanging vertices where fine and coarse regions meet. The comparison concentrates triangles near the regions selected by curvature."
          ]
        }
      ],
      equations: [
        {
          "tex": "p_e=\\tfrac38(p_a+p_b)+\\tfrac18(p_c+p_d)",
          "explanation": "The new interior edge vertex uses both endpoints a and b and both opposite vertices c and d, all from the previous mesh."
        },
        {
          "tex": "p'=(1-n\\beta)p+\\beta\\sum_{j\\in N(p)}p_j,\\qquad \\beta=\\begin{cases}3/16&n=3\\\\3/(8n)&n>3\\end{cases}",
          "explanation": "This is the exercise’s interior vertex stencil. On the boundary the weights become 3/4 for the old vertex and 1/8 for each boundary neighbor."
        }
      ],
      layout: 'wide',
      media: [
        ...shapesAdditions[6],
        figure("td7-adaptive_and_non_adaptive", "Comparison of adaptive and uniform refinement"),
      ],
    },
    {
      heading: "TD8 · Decomposing a tangent field", navLabel: "TD8 · Hodge–Helmholtz",
      paragraphs: [
        "A field of arrows on a mesh can mix flow away from a source, circulation around a vortex and flow around a handle. The decomposition recovers a potential for each of the first two effects.",
        "Differentiating the scalar potential gives the gradient part. Rotating the streamfunction gradient in the tangent plane gives the curl part. Subtracting both leaves the harmonic component.",
      ],
      subsections: [
        {
          "heading": "Two potentials, two Poisson solves",
          "paragraphs": [
            "Project the face field onto gradients by solving for its divergence potential. Rotate the remaining directional convention by a quarter turn to build the curl right-hand side, then solve for a streamfunction. Both solves reuse the anchored Laplacian."
          ]
        },
        {
          "heading": "Checking the remainder",
          "paragraphs": [
            "Subtracting both components reconstructs a residual exactly, so reconstruction alone is an insufficient check. Evaluate its discrete divergence and curl and the area-weighted inner products between components. On a closed torus, two harmonic directions can carry global circulation around the handles."
          ]
        }
      ],
      equations: [
        {
          "tex": "v=\\nabla\\phi+J\\nabla\\psi+h",
          "explanation": "J rotates a tangent vector by a quarter turn. The harmonic remainder h can carry global circulation on a surface with handles."
        },
        {
          "tex": "L\\phi=M\\,\\operatorname{div}v,\\qquad L\\psi=M\\,\\operatorname{curl}_s v",
          "explanation": "The orientation convention sets the curl sign. A fixed value or zero mean removes the additive constant in each potential."
        }
      ],
      layout: 'wide',
      media: [
        ...shapesAdditions[7],
        figure("initialField", "Input face-based tangent vector field"),
        figure("hodgeDecomp", "Gradient, curl and harmonic components of the input field"),
      ],
    },
    {
      heading: "TD9 · Parallel transport & singularities", navLabel: "TD9 · Direction fields",
      paragraphs: [
        "Face directions live in different tangent planes. A shared edge gives adjacent faces a common reference for transporting an angle. A full trip around a vertex can accumulate a rotation called holonomy.",
        "The final exercise prescribes singularity indices and solves for edge-angle corrections with minimum squared norm. The indices on a closed sphere-like bunny must sum to two.",
      ],
      subsections: [
        {
          "heading": "Comparing face frames",
          "paragraphs": [
            "A shared edge provides a reference angle in each adjacent tangent plane. Their difference defines a connection. Summing these changes around a vertex produces holonomy related to the local angle deficit. Reversing an edge reverses the transported angle."
          ]
        },
        {
          "heading": "Solving for prescribed indices",
          "paragraphs": [
            "Signed cycles form rows of A. The desired singularities determine the right-hand side after subtracting existing holonomy. A minimum-norm solve selects small corrections. Dependent cycles require gauge handling or a rank-revealing solver. Verify the cycle residual and the total index before propagating directions over the mesh."
          ]
        }
      ],
      equations: [
        {
          "tex": "A\\alpha=2\\pi k-\\Omega,\\qquad \\sum_i k_i=\\chi(M)",
          "explanation": "A records oriented cycles, Ω their initial holonomy and α the edge corrections. The Euler characteristic constrains the possible singularities."
        },
        {
          "tex": "\\min_\\alpha\\tfrac12\\|\\alpha\\|^2\\quad\\text{subject to }A\\alpha=b,\\qquad \\alpha=A^\\top(AA^\\top)^\\dagger b",
          "explanation": "The pseudoinverse handles dependent cycle constraints when b is compatible. A closed sphere-like mesh requires total singularity index two."
        }
      ],
      layout: 'wide',
      media: [
        ...shapesAdditions[8],
        figure("aligning_angles", "Transport between adjacent face frames"),
        figure("bunny_singularities", "Prescribed singularities on the bunny mesh"),
      ],
    },
  ],
}
