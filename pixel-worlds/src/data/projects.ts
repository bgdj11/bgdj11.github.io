import { publicAsset } from './assets'
import { animationLab } from './animation-lab'
import { shapesLab } from './shapes-lab'
import { photometricStereo } from './photometric-stereo'
import type { Project } from './portfolio'

// Project profiles, figures and metrics from the linked repositories.
const rawProjects: Project[] = [
  {
    "id": "visual-reasoning",
    "title": "Visual Scene Understanding with Neuro-Symbolic Reasoning",
    "subtitle": "Visual question answering",
    "previews": [
      {
        "id": "scene",
        "src": "/media/projects/visual-reasoning/scene-card.webp",
        "alt": "Input image with CLEVR objects",
        "placeholder": "CLEVR scene",
        "fit": "cover"
      },
      {
        "id": "depth",
        "src": "/media/projects/visual-reasoning/depth-card.webp",
        "alt": "Depth estimates of the same objects",
        "placeholder": "Depth"
      }
    ],
    "category": "Vision",
    "featured": true,
    "summary": "What color is the cube behind the cyan sphere? To answer, this system has to find the sphere, follow a spatial relation and read an attribute of a different object. A scene graph and an executable program expose each of those decisions.",
    "contribution": "Bachelor’s thesis · University of Novi Sad, 2026",
    "technologies": [
      "Python",
      "PyTorch",
      "T5",
      "YOLO",
      "CLIP",
      "Symbolic reasoning"
    ],
    "media": {
      "id": "visual-reasoning-thesis_architecture_en",
      "src": "/media/projects/visual-reasoning/architecture-en.svg",
      "width": 806,
      "height": 1200,
      "poster": "/media/projects/visual-reasoning/architecture-en.svg",
      "alt": "Architecture linking image perception, a scene graph, a question-to-program model and a symbolic executor",
      "caption": "System architecture from the thesis, with English labels.",
      "placeholder": "Architecture linking image perception, a scene graph, a question-to-program model and a symbolic executor",
      "fit": "contain",
      "shape": "landscape"
    },
    "details": [],
    "links": [
      {
        "label": "Source on GitHub",
        "url": "https://github.com/bgdj11/neurosymbolic-vqa"
      }
    ],
    "caseStudy": [
      {
        "heading": "Neuro-Symbolic Architecture",
        "layout": "wide",
        "paragraphs": [
          "The image and the question take separate paths. A perception pipeline builds a graph of objects and spatial relations, while T5-small translates the question into a typed program. A symbolic executor runs that program on the graph.",
          "When an answer is wrong, the intermediate steps help locate the error. Did the detector miss a cube, did the graph place it behind the wrong sphere, or did the parser ask for the wrong attribute?",
          "The evaluation uses the same reasoning task twice. Supplying the annotated graph isolates question parsing and execution. Building that graph from pixels adds the errors of detection, segmentation, attributes and spatial ordering."
        ],
        "navLabel": "Architecture",
        "equations": [
          {
            "tex": "\\hat a=\\operatorname{Exec}\\!\\left(\\hat z(q),\\,\\hat G(I)\\right)",
            "explanation": "The image I supplies the scene graph G. The question q supplies the program z. The executor returns an answer and retains the intermediate object sets."
          }
        ]
      },
      {
        "heading": "Finding Objects Before Answering Questions",
        "navLabel": "Object detection",
        "paragraphs": [
          "The perception branch is a substantial part of the system: it has to discover the right number of objects, separate touching silhouettes, assign attributes and recover spatial relations before a single program can execute. A missed object changes a count; an extra proposal can turn a unique selection into an ambiguous one.",
          "I adapted YOLOv8m to CLEVR by converting its scene annotations into a one-class detection dataset. Object centers and small/large size labels generate approximate square boxes, normalized to YOLO coordinates and clipped to the image. Shape, color and material are deliberately left for the attribute stage, so detection only has to answer where an object is."
        ],
        "table": {
          "caption": "Configuration in the released detector fine-tuning script. The generated boxes are approximate supervision, not measured instance boundaries.",
          "columns": [
            "Component",
            "Implementation"
          ],
          "rows": [
            [
              "Training data",
              "35,000 CLEVR images; labels also generated for 500 validation images"
            ],
            [
              "Box labels",
              "58 px for small objects; 92 px for large objects in 480 × 320 images"
            ],
            [
              "Detector",
              "YOLOv8m initialized from pretrained weights; one object class"
            ],
            [
              "Training configuration",
              "15 epochs, batch 64, image size 480, initial learning rate 0.005"
            ]
          ]
        },
        "media": [
          {
            "id": "visual-reasoning-scene",
            "src": "/media/projects/visual-reasoning/scene.webp",
            "width": 1080,
            "height": 729,
            "poster": "/media/projects/visual-reasoning/scene-thumb.webp",
            "alt": "Original CLEVR example scene",
            "caption": "The original synthetic scene used in the thesis pipeline figure.",
            "placeholder": "Original CLEVR example scene",
            "fit": "contain",
            "shape": "landscape"
          },
          {
            "id": "visual-reasoning-detection",
            "src": "/media/projects/visual-reasoning/detection-en.svg",
            "width": 1080,
            "height": 729,
            "poster": "/media/projects/visual-reasoning/detection-en.svg",
            "alt": "Detected objects with bounding boxes and labels",
            "caption": "Object detections with the original confidence values and English labels.",
            "placeholder": "Detected objects with bounding boxes and labels",
            "fit": "contain",
            "shape": "landscape"
          }
        ],
        "source": {
          "label": "CLEVR label generation and detector fine-tuning",
          "url": "https://github.com/bgdj11/neurosymbolic-vqa/blob/main/experiments/kaggle/yolo_finetune.py"
        }
      },
      {
        "heading": "Combining YOLO with FastSAM Proposals",
        "navLabel": "Hybrid proposals",
        "paragraphs": [
          "YOLO supplies semantic object proposals, while FastSAM supplies regions with tighter visual boundaries. The hybrid detector filters both sets by relative area, matches proposals by intersection over union, and uses the FastSAM box when the overlap passes the match threshold. The matched score combines 70% YOLO confidence and 30% FastSAM confidence.",
          "Unmatched YOLO boxes remain available. A FastSAM-only proposal must pass a higher confidence threshold and avoid overlap with an accepted detection. This fallback can recover objects missed by YOLO, while duplicate suppression limits double counting. A confidence-gap cut removes the low-confidence tail, and the default cap of ten detections follows the CLEVR scene setup."
        ],
        "equations": [
          {
            "tex": "\\operatorname{IoU}(B_1,B_2)=\\frac{|B_1\\cap B_2|}{|B_1\\cup B_2|}",
            "explanation": "Overlap links the two proposal sources. The released defaults use 0.3 for matching and duplicate checks, 0.9 for accepting a FastSAM-only proposal, and a 0.2 confidence gap for pruning."
          }
        ],
        "source": {
          "label": "HybridDetector matching, fallback and pruning",
          "url": "https://github.com/bgdj11/neurosymbolic-vqa/blob/main/perception/detector.py"
        }
      },
      {
        "heading": "Instance Masks, Occlusion & Relative Depth",
        "navLabel": "Masks & depth",
        "paragraphs": [
          "Each accepted box is cropped and segmented again with FastSAM. The largest candidate mask is selected, thresholded, then cleaned with morphological opening and closing using a 3 × 3 kernel. The crop mask is placed back into full-image coordinates, making masks from different objects directly comparable.",
          "MiDaS estimates relative inverse depth, where larger values indicate nearer regions. Mean depth within each detection provides an ordering for overlap resolution: nearer masks claim their pixels first, and those pixels are removed from masks farther back. A mask that loses all its pixels is marked as pruned. This makes occlusion handling an explicit step with inspectable outputs."
        ],
        "media": [
          {
            "id": "visual-reasoning-masks",
            "src": "/media/projects/visual-reasoning/masks.webp",
            "width": 1080,
            "height": 729,
            "poster": "/media/projects/visual-reasoning/masks-thumb.webp",
            "alt": "Instance masks separating the objects",
            "caption": "Instance masks isolate object regions before attribute estimation.",
            "placeholder": "Instance masks separating the objects",
            "fit": "contain",
            "shape": "landscape"
          },
          {
            "id": "visual-reasoning-depth",
            "src": "/media/projects/visual-reasoning/depth.webp",
            "width": 1080,
            "height": 729,
            "poster": "/media/projects/visual-reasoning/depth-thumb.webp",
            "alt": "Inverse depth estimate of the same scene",
            "caption": "Estimated depth helps order objects from front to back.",
            "placeholder": "Inverse depth estimate of the same scene",
            "fit": "contain",
            "shape": "landscape"
          }
        ],
        "source": {
          "label": "Depth-ordered mask overlap resolution",
          "url": "https://github.com/bgdj11/neurosymbolic-vqa/blob/main/perception/postprocess.py"
        }
      },
      {
        "heading": "Attributes Become an Executable Scene Graph",
        "navLabel": "Attributes & graph",
        "paragraphs": [
          "CLIP compares object crops against separate prompt sets for color, shape and material. Text embeddings are precomputed; similarities rank the candidate labels for each attribute. The released extractor also corrects selected ambiguous colors with HSV statistics and estimates small/large size from box area using a threshold that changes with vertical image position.",
          "The graph builder combines these values with a bounding box, image center and relative depth for every object. Pairwise comparisons produce directed adjacency lists for left, right, front and behind. For example, behind[3] = [2] says that object 2 is behind object 3. Thresholds leave near-ties undecided instead of forcing a relation.",
          "The thesis and current code represent different stages of this work. The thesis discusses depth-based spatial ordering and masked appearance; the current attribute extractor reads box crops, and front/behind uses the bottom of the bounding box as a ground-contact proxy. MiDaS still supports mask overlap resolution. These implementation changes are separate from the thesis evaluation reported below."
        ],
        "equations": [
          {
            "tex": "s(v,t)=\\frac{v^\\top t}{\\|v\\|\\,\\|t\\|}",
            "explanation": "Normalized image and text embeddings are compared by cosine similarity. Attribute-specific prompts turn visual appearance into the discrete vocabulary expected by the symbolic executor."
          }
        ],
        "media": [
          {
            "id": "visual-reasoning-scene_graph",
            "src": "/media/projects/visual-reasoning/scene-graph-en.svg",
            "width": 1075,
            "height": 898,
            "poster": "/media/projects/visual-reasoning/scene-graph-en.svg",
            "alt": "Graph representation of objects and spatial relations",
            "caption": "The original scene graph with object names and spatial labels translated into English.",
            "placeholder": "Graph representation of objects and spatial relations",
            "fit": "contain",
            "shape": "landscape"
          }
        ],
        "source": {
          "label": "Perception stages and scene-graph assembly",
          "url": "https://github.com/bgdj11/neurosymbolic-vqa/blob/main/scene_graph/builder.py"
        }
      },
      {
        "heading": "Tracing a question through the scene graph",
        "navLabel": "Interactive example",
        "sceneGraphExample": true,
        "paragraphs": [
          "The graph above calls the large brown object a cylinder. In the image it is a cube. That single mistake is enough to change a counting answer, even when the program selects the correct reference object.",
          "This interactive reconstruction uses the labels in the thesis figure. For clarity, the six objects are numbered from left to right and the horizontal edges are derived from their image centers. The question is an illustrative example. Select a program step to highlight its output in purple, then correct the shape of node 1."
        ],
        "source": {
          "label": "Scene graph lookups in the symbolic executor",
          "url": "https://github.com/bgdj11/neurosymbolic-vqa/blob/main/dsl/scene_graph.py"
        }
      },
      {
        "heading": "Which visual errors reach the answer?",
        "paragraphs": [
          "Detections were matched to annotated centers within 50 pixels across 1,000 CLEVR images. Recall reached 97.5%, precision 88.7% and F1 92.9%. The pipeline added an average of 0.80 spurious objects and missed 0.16 per image. Only 53% of scenes had the correct object count.",
          "On matched objects, green reached 97% color accuracy and brown reached 71%. Directional errors matter even when the target is perfectly classified. A missing “behind” edge makes the cube unreachable in the worked example, and one extra cube can change a count."
        ],
        "source": {
          "label": "Evaluation results",
          "url": "https://github.com/bgdj11/neurosymbolic-vqa/blob/c5ff2d867fe3f9ebc17fd11adbe4a3fafb69b31e/results/thesis_reported.json"
        },
        "navLabel": "Perception diagnostics",
        "table": {
          "caption": "Perception diagnostics from thesis Tables 6.5 and 6.7. Attribute accuracy is evaluated on matched objects.",
          "columns": [
            "Object attribute",
            "Accuracy",
            "Spatial relation",
            "Reported score"
          ],
          "rows": [
            [
              "Shape",
              "95.5%",
              "Left",
              "66.5%"
            ],
            [
              "Material",
              "94.4%",
              "Right",
              "66.7%"
            ],
            [
              "Size",
              "92.8%",
              "Front",
              "68.6%"
            ],
            [
              "Color",
              "87.8%",
              "Behind",
              "44.3%"
            ]
          ]
        }
      },
      {
        "heading": "Language to Executable Programs",
        "paragraphs": [
          "T5-small generates five candidate programs using beam search. The validator checks operators, references to earlier steps, types and attribute values. The executor runs the first program that passes.",
          "The repository also includes a two-object test that isolates symbolic execution. It asks “What color is the cube behind the cyan sphere?” The input below contains both directed edges. Reading behind[0] gives [1], while front[1] points back to [0].",
          "The shared DSL has 27 operators over object sets, integers, Booleans and attributes. A sequential operation consumes the preceding result. Explicit backward references let two filters form separate branches before comparing their counts. A well-typed program can still select the wrong reference object."
        ],
        "navLabel": "DSL & execution",
        "code": "{\n  \"objects\": [\n    {\"color\": \"cyan\", \"shape\": \"sphere\", \"size\": \"small\", \"material\": \"rubber\"},\n    {\"color\": \"blue\", \"shape\": \"cube\", \"size\": \"large\", \"material\": \"metal\"}\n  ],\n  \"relationships\": {\n    \"left\": [[], []], \"right\": [[], []],\n    \"behind\": [[1], []], \"front\": [[], [0]]\n  }\n}",
        "table": {
          "caption": "Execution trace for the two-object example",
          "columns": ["Operation", "Output", "Meaning"],
          "rows": [
            ["scene", "[0, 1]", "Both object IDs are candidates."],
            ["filter_color cyan | filter_shape sphere", "[0]", "Both attributes must match the same object."],
            ["unique", "0", "The reference resolves to one sphere."],
            ["relate behind", "[1]", "Look up the neighbors of object 0 in the behind list."],
            ["filter_shape cube | unique", "1", "One cube remains."],
            ["query_color", "blue", "Read the color stored on object 1."]
          ]
        },
        "source": {
          "label": "Question and symbolic reasoning example",
          "url": "https://github.com/bgdj11/neurosymbolic-vqa/blob/c5ff2d867fe3f9ebc17fd11adbe4a3fafb69b31e/examples/reasoning_demo.py"
        }
      },
      {
        "heading": "Training the question parser",
        "navLabel": "Supervised learning",
        "paragraphs": [
          "T5-small learns from pairs of CLEVR questions and serialized programs. During training the decoder sees the correct previous tokens. At inference five beam candidates pass through the DSL validator before execution.",
          "The supervised run used batches of 16 and a learning rate of 5 × 10⁻⁴. The retained history ends at 36,000 steps, about 0.823 epochs. Exact match measures agreement with the target program string, while validity measures whether a candidate satisfies the grammar and type checks."
        ],
        "equations": [
          {
            "tex": "\\mathcal L_{\\rm CE}=-\\frac1T\\sum_{t=1}^T\\log p_\\theta(z_t\\mid z_{<t},q)",
            "explanation": "For a target program of T tokens, each term rewards assigning probability to the next reference token."
          }
        ],
        "media": [
          {
            "id": "visual-reasoning-thesis_training_en",
            "src": "/media/projects/visual-reasoning/thesis_training_en.webp",
            "width": 1500,
            "height": 1101,
            "poster": "/media/projects/visual-reasoning/thesis_training_en-thumb.webp",
            "alt": "Training curves from the thesis with English axis labels",
            "caption": "CLEVR supervised training. Cross-entropy, exact program match and valid-program rate are plotted against optimizer steps.",
            "placeholder": "Training curves from the thesis with English axis labels",
            "fit": "contain",
            "shape": "landscape"
          }
        ]
      },
      {
        "heading": "CLEVR-Humans Language Adaptation",
        "paragraphs": [
          "CLEVR-Humans supplies human-written questions and answers without annotated programs. Starting from the CLEVR parser, the adaptation run samples four programs for each question at temperature 1.1 and executes them on the annotated scene.",
          "A correct answer earns 1.0, a runnable but wrong answer earns 0.2, a parse failure earns 0 and an execution failure earns −0.1. The implementation centers rewards within each question and regularizes the first decoder distribution toward a frozen reference with a KL weight of 0.05. The reward interpreter handles sequential programs.",
          "Answer supervision can reward an accidental shortcut when two different programs give the same answer on a scene. Human questions involving “between” or a superlative can also request an operation outside the DSL."
        ],
        "navLabel": "Language adaptation",
        "equations": [
          {
            "tex": "A_k=r_k-\\tfrac14\\sum_{j=1}^4r_j",
            "explanation": "A sampled program above the question’s mean reward has positive advantage. Its token predictions gain weight in the policy update."
          }
        ],
        "table": {
          "caption": "CLEVR-Humans validation · 7,202 questions, thesis Table 6.2",
          "columns": [
            "Checkpoint",
            "Valid programs",
            "Execution failures",
            "Annotated-graph accuracy"
          ],
          "rows": [
            [
              "Before adaptation",
              "90.5%",
              "25.5%",
              "41.4%"
            ],
            [
              "After adaptation",
              "92.6%",
              "0.6%",
              "57.1%"
            ]
          ]
        }
      },
      {
        "heading": "Evaluation & Error Analysis",
        "paragraphs": [
          "CLEVR tests compositional questions about synthetic scenes. CoGenT B changes the combinations of shape and color. With annotated graphs, answer accuracy stays above 99% on both sets. With reconstructed graphs it reaches 79% on each.",
          "Human phrasing changes the picture even when the objects and relations are supplied. Adaptation gains 15.7 percentage points with annotated graphs and 12.9 points end to end. The remaining 11.5-point gap reflects the cost of adding perception to the adapted parser."
        ],
        "chart": {
          "label": "Answer accuracy reported in the bachelor thesis",
          "unit": "%",
          "max": 100,
          "series": [
            "Reference scene graph",
            "Reconstructed from image"
          ],
          "rows": [
            {
              "label": "CLEVR",
              "values": [
                99.9,
                79
              ]
            },
            {
              "label": "CoGenT B",
              "values": [
                99.7,
                79
              ]
            },
            {
              "label": "CLEVR-Humans · before RL",
              "values": [
                41.4,
                32.7
              ]
            },
            {
              "label": "CLEVR-Humans · after RL",
              "values": [
                57.1,
                45.6
              ]
            }
          ],
          "note": "Thesis-reported results, not a new evaluation. CLEVR uses 1,000 questions for reference graphs and 10,000 questions across 1,000 images for the complete system, so these are not paired per-question comparisons. CoGenT GT uses 5,000 questions; CLEVR-Humans uses 7,202 validation questions."
        },
        "source": {
          "label": "Evaluation results",
          "url": "https://github.com/bgdj11/neurosymbolic-vqa/blob/c5ff2d867fe3f9ebc17fd11adbe4a3fafb69b31e/results/thesis_reported.json"
        },
        "navLabel": "Evaluation"
      }
    ],
    "documents": [
      {
        "title": "Research at a glance",
        "description": "English one-page summary of the method, findings and limitations.",
        "url": "/media/projects/visual-reasoning/one-page-summary.pdf",
        "preview": "/media/projects/visual-reasoning/summary-preview.webp",
        "format": "PDF · English"
      },
      {
        "title": "Bachelor thesis",
        "description": "The complete research, experimental analysis and references.",
        "url": "/media/projects/visual-reasoning/bachelor-thesis-sr.pdf",
        "preview": "/media/projects/visual-reasoning/thesis-preview.webp",
        "format": "PDF · Serbian"
      },
      {
        "title": "Presentation in English",
        "description": "Slides covering the architecture, experiments and main conclusions.",
        "url": "/media/projects/visual-reasoning/presentation-en.pdf",
        "preview": "/media/projects/visual-reasoning/presentation-en-slide-1.webp",
        "format": "PDF slides — English",
        "original": "/media/projects/visual-reasoning/presentation-en.pptx",
        "slides": true
      }
    ],
    "cardSummary": "A complete visual reasoning pipeline: CLEVR detector fine-tuning, hybrid YOLO/FastSAM proposals, masks, depth and attributes feed a scene graph that T5-generated programs can query."
  },
  photometricStereo,
  {
    "id": "botanica",
    "cardSummary": "Procedural plant generation with stochastic rewriting rules. Interactive controls reshape branches, foliage and colors, producing different plants from the same grammar.",
    "title": "Botanica Algorithmica",
    "category": "Graphics",
    "collection": "Graphics & Computer Vision",
    "featured": false,
    "summary": "A procedural plant generator built in Python and Pygame. I extended a branching L-system with weighted rewrite rules, separate leaf and fruit symbols, tapered stems, polygon geometry and animated foliage, then exposed those choices through an interactive editor.",
    "technologies": [
      "Python",
      "Pygame",
      "L-systems",
      "NumPy"
    ],
    "media": {
      "id": "botanica-regenerate",
      "src": "/media/projects/botanica/regenerate.gif",
      "width": 1360,
      "height": 750,
      "poster": "/media/projects/botanica/regenerate-poster.webp",
      "kind": "gif",
      "alt": "Recording of new plants being generated in the original Botanica application",
      "caption": "Original application recording: stochastic rewriting produces different plant forms.",
      "placeholder": "Recording of new plants being generated in the original Botanica application",
      "fit": "contain"
    },
    "details": [],
    "links": [
      {
        "label": "Source on GitHub",
        "url": "https://github.com/bgdj11/botanica-algorithmica"
      }
    ],
    "caseStudy": [
      {
        "heading": "Extending the L-System Grammar",
        "navLabel": "Stochastic grammar",
        "paragraphs": [
          "The starting idea is a string-rewriting L-system: begin with an axiom, replace its symbols in parallel, then interpret the expanded sentence as drawing instructions. I extended that structure with multiple weighted replacements for the same symbol, so one preset describes a family of plants rather than one fixed silhouette.",
          "The preset table stores each symbol, its replacement and its probability. A roulette selection samples a random number and walks the cumulative probabilities to choose the production. Symbols without a matching rule pass through unchanged. Repeating the rewrite increases branch depth and the number of places where leaves, fruit or flowers can appear."
        ],
        "code": "Example from the first preset:\nF → F[+F]F[-F]G   probability 0.5\nF → F[+F]G        probability 0.5\nG → GG           probability 0.7\nG → [+F-G-F][++GZ] probability 0.3",
        "source": {
          "label": "Weighted production presets",
          "url": "https://github.com/bgdj11/botanica-algorithmica/blob/main/scripts/presets/Presets.py"
        }
      },
      {
        "heading": "From Symbols to Branch Geometry",
        "navLabel": "Turtle & tapering",
        "paragraphs": [
          "A turtle interpreter tracks position and heading. F and X advance a stem; + and - turn it; [ saves the current branch state and ] restores it. I added G for leaves and Z for a fruit or flower, making decorative organs part of the generated structure.",
          "Turns vary within an angular range instead of using one rigid angle everywhere. Stems are split into short, slightly jittered segments, and nested branches reduce their width by a factor of 0.85. A separate width stack restores the parent thickness when a branch ends. Drawing several progressively narrower colored strokes gives the stems a layered appearance.",
          "An initial traversal estimates the plant bounds and chooses a scale to fit the canvas. Generation stores the chosen angles, segment positions, organ sizes and color variations; rendering can reuse these arrays without rerolling the whole plant every frame."
        ],
        "equations": [
          {
            "tex": "\\mathbf p_{k+1}=\\mathbf p_k+s\\begin{bmatrix}\\cos\\theta_k\\\\-\\sin\\theta_k\\end{bmatrix},\\qquad w_d=w_0(0.85)^d",
            "explanation": "The turtle advances in screen coordinates. Branch depth d controls tapering, while a stack preserves the position, angle and width of the parent branch."
          }
        ],
        "source": {
          "label": "Generation, branch stacks and layered stem drawing",
          "url": "https://github.com/bgdj11/botanica-algorithmica/blob/main/scripts/Botanica.py"
        }
      },
      {
        "heading": "Leaves, Flowers & Motion",
        "navLabel": "Procedural effects",
        "paragraphs": [
          "Leaves and fruit come from polygon presets in local coordinates. A rotation matrix changes orientation, scaling sets the organ size, and translation places it at the current branch position. The generator varies these parameters independently, so adjacent leaves do not look like identical stamps.",
          "Flowers are built from five circles arranged around a colored center. Their positions are collected during the branch traversal and drawn at the end so petals remain visible over the stems. Palettes loaded from CSV files, plus small per-organ RGB variations, provide different foliage, bark and blossom treatments.",
          "A sinusoidal contribution changes leaf rotation over time to create a gentle swaying effect. This is a visual animation applied to the generated polygons. The branching grammar still determines the plant structure."
        ],
        "media": [
          {
            "id": "botanica-development",
            "src": "/media/projects/botanica/development.gif",
            "width": 1360,
            "height": 750,
            "poster": "/media/projects/botanica/development-poster.webp",
            "kind": "gif",
            "alt": "The plant development control changing a generated plant",
            "caption": "Exploring development stages.",
            "placeholder": "The plant development control changing a generated plant",
            "fit": "contain"
          },
          {
            "id": "botanica-leaves",
            "src": "/media/projects/botanica/leaves.gif",
            "width": 1360,
            "height": 750,
            "poster": "/media/projects/botanica/leaves-poster.webp",
            "kind": "gif",
            "alt": "Changing leaf presets in the plant application",
            "caption": "Changing foliage while exploring the generated structure.",
            "placeholder": "Changing leaf presets in the plant application",
            "fit": "contain"
          }
        ],
        "source": {
          "label": "Leaf polygon presets",
          "url": "https://github.com/bgdj11/botanica-algorithmica/blob/main/scripts/presets/LeafPresets.py"
        }
      },
      {
        "heading": "Interactive Generation & Export",
        "navLabel": "Editor controls",
        "paragraphs": [
          "Pygame handles the canvas, sliders and buttons. Generate chooses a new preset and organ treatment; the iteration slider changes structural complexity, while the branch-width slider changes the stem weight. Other controls replace leaf geometry or recolor stems, leaves and fruit/flowers.",
          "Separating grammar, geometry and appearance makes it possible to explore a plant without changing every layer at once. The application exports the rendered canvas as a PNG. The examples below show how the same renderer supports sparse branching, dense canopies, fruit and flowering forms."
        ]
      },
      {
        "heading": "Gallery of Generated Plants",
        "paragraphs": [
          "Saved outputs from the application show different branching structures and decorative presets. Their individual seed and slider settings were not archived, so these are examples of generated forms rather than a controlled parameter comparison."
        ],
        "media": [
          {
            "id": "botanica-arched",
            "src": "/media/projects/botanica/arched.webp",
            "width": 908,
            "height": 750,
            "poster": "/media/projects/botanica/arched-thumb.webp",
            "alt": "Generated tree with a strongly arched trunk",
            "caption": "An asymmetric, arched silhouette.",
            "placeholder": "Generated tree with a strongly arched trunk",
            "fit": "contain",
            "shape": "landscape",
            "background": "#ddd8c8"
          },
          {
            "id": "botanica-branching",
            "src": "/media/projects/botanica/branching.webp",
            "width": 908,
            "height": 750,
            "poster": "/media/projects/botanica/branching-thumb.webp",
            "alt": "Generated branching leafy plant",
            "caption": "A more open branching structure.",
            "placeholder": "Generated branching leafy plant",
            "fit": "contain",
            "shape": "landscape",
            "background": "#ddd8c8"
          },
          {
            "id": "botanica-flowers",
            "src": "/media/projects/botanica/flowers.webp",
            "width": 908,
            "height": 750,
            "poster": "/media/projects/botanica/flowers-thumb.webp",
            "alt": "Generated plant with purple flowers",
            "caption": "Flower shapes layered over the branch structure.",
            "placeholder": "Generated plant with purple flowers",
            "fit": "contain",
            "shape": "landscape",
            "background": "#ddd8c8"
          },
          {
            "id": "botanica-fruit",
            "src": "/media/projects/botanica/fruit.webp",
            "width": 908,
            "height": 750,
            "poster": "/media/projects/botanica/fruit-thumb.webp",
            "alt": "Generated plant with bright fruit",
            "caption": "Fruit changes the visual rhythm without replacing the grammar.",
            "placeholder": "Generated plant with bright fruit",
            "fit": "contain",
            "shape": "landscape",
            "background": "#ddd8c8"
          },
          {
            "id": "botanica-slender",
            "src": "/media/projects/botanica/slender.webp",
            "width": 908,
            "height": 750,
            "poster": "/media/projects/botanica/slender-thumb.webp",
            "alt": "A thin upright generated plant",
            "caption": "A slender alternative from the same drawing system.",
            "placeholder": "A thin upright generated plant",
            "fit": "contain",
            "shape": "landscape",
            "background": "#ddd8c8"
          },
          {
            "id": "botanica-canopy",
            "src": "/media/projects/botanica/canopy.webp",
            "width": 908,
            "height": 750,
            "poster": "/media/projects/botanica/canopy-thumb.webp",
            "alt": "Generated tree with a broad canopy",
            "caption": "Broad canopy and dense foliage.",
            "placeholder": "Generated tree with a broad canopy",
            "fit": "contain",
            "shape": "landscape",
            "background": "#ddd8c8"
          }
        ],
        "navLabel": "Plant outputs"
      }
    ],
    "cardMedia": {
      "id": "botanica-regenerate",
      "src": "/media/projects/botanica/development.gif",
      "width": 1360,
      "height": 750,
      "poster": "/media/projects/botanica/regenerate-poster.webp",
      "kind": "gif",
      "alt": "Recording of new plants being generated in the original Botanica application",
      "caption": "Original application recording: stochastic rewriting produces different plant forms.",
      "placeholder": "Recording of new plants being generated in the original Botanica application",
      "fit": "contain"
    }
  },
  animationLab,
  shapesLab,
  {
    "id": "federated-actor-learning",
    "cardSummary": "A custom actor runtime for distributed model training. Compares coordinator-based aggregation with peer-to-peer gossip and explores how data differences affect learning.",
    "title": "Federated Actor Learning",
    "category": "AI",
    "featured": false,
    "summary": "A custom actor system for federated learning. Workers train locally, then combine updates through a central coordinator or by exchanging state with their peers.",
    "technologies": [
      "Python",
      "Asyncio",
      "NumPy",
      "PyTorch",
      "SQLite",
      "CRDTs"
    ],
    "media": {
      "id": "actor-comparison",
      "src": "/media/projects/diagrams/actor-comparison.svg",
      "width": 1000,
      "height": 650,
      "alt": "Coordinated actor roles compared with decentralized gossip peers",
      "placeholder": "Coordinated actor roles compared with decentralized gossip peers",
      "caption": "Architecture comparison based on the implementation.",
      "fit": "contain"
    },
    "details": [],
    "links": [
      {
        "label": "Source on GitHub",
        "url": "https://github.com/bgdj11/federated-actor-learning"
      }
    ],
    "caseStudy": [
      {
        "heading": "Custom Actor Runtime",
        "paragraphs": [
          "I built a Python actor runtime around asyncio mailboxes, then used it to implement two ways of coordinating federated training. An actor owns its state and processes received messages; ActorRef.tell sends the same application message whether the recipient is in the same process or on another machine.",
          "Local delivery enqueues the message directly. Remote delivery serializes the target actor ID and message, prefixes the payload with its byte length, and sends it over a reused TCP connection. Send/receive middleware can inspect or transform traffic, while lifecycle hooks start and stop actor-specific tasks."
        ],
        "navLabel": "Actor runtime",
        "source": {
          "label": "Remote messaging tests",
          "url": "https://github.com/bgdj11/federated-actor-learning/blob/6042860bc0c0167eb88237f288006ca5d722a2ce/tests/test_remote_messaging.py"
        }
      },
      {
        "heading": "What Each Participant Actually Learns",
        "navLabel": "Local model",
        "paragraphs": [
          "EuroSAT satellite images are first passed through a pretrained ResNet18 with its classification head removed. Each image becomes a fixed 512-dimensional feature vector. Federated training updates a NumPy linear softmax classifier on those vectors, rather than retraining the image encoder on every worker.",
          "Workers receive different class mixtures and synthetic feature shifts: rural classes with haze/noise in region A, urban classes with a color shift in B, and water/agricultural classes with a contrast shift in C. Region D contains all classes without a shift and is used for evaluation. These regions simulate non-identical local data distributions."
        ],
        "equations": [
          {
            "tex": "p(y\\mid x)=\\operatorname{softmax}(xW+b),\\qquad \\mathcal L_k=-\\frac{1}{n_k}\\sum_j\\log p(y_j\\mid x_j)",
            "explanation": "Each worker performs mini-batch SGD on cross-entropy using its own feature vectors and labels. Model parameters and sample counts travel between participants; the training records stay local."
          }
        ],
        "source": {
          "label": "Softmax classifier, SGD and model aggregation",
          "url": "https://github.com/bgdj11/federated-actor-learning/blob/main/fl/model.py"
        }
      },
      {
        "heading": "Coordinated Training",
        "paragraphs": [
          "The Provider registers workers and starts a round by sending TrainRequest with the current weights, local training settings and round identifier. Workers train for the requested local epochs and return ModelUpdate messages containing W, b, their sample count and training metrics.",
          "Once updates for the round are collected, the Provider asks the Aggregator to combine them. The aggregate is evaluated on region D, recorded in SQLite and distributed for the next round. Explicit round IDs keep this control flow separate from messages belonging to other rounds."
        ],
        "navLabel": "Coordinated training",
        "media": [
          {
            "id": "federated-coordinated",
            "src": "/media/projects/diagrams/coordinated-runtime.svg",
            "alt": "Coordinated training topology with provider, workers, aggregator and evaluator",
            "caption": "Coordinated mode: explicit rounds and a dedicated aggregation role. Explanatory diagram based on the source.",
            "placeholder": "Coordinated training topology with provider, workers, aggregator and evaluator",
            "fit": "contain",
            "width": 1000,
            "height": 650
          }
        ],
        "equations": [
          {
            "tex": "\\theta^{(t+1)}=\\sum_{k\\in S_t}\\frac{n_k}{\\sum_{j\\in S_t}n_j}\\,\\theta_k^{(t+1)}",
            "explanation": "FedAvg weights each local model by the number of training examples at that worker. Both W and b are averaged, so a worker with twice as many examples has twice the weight."
          },
          {
            "tex": "\\mathcal L_k^{\\mathrm{prox}}=\\mathcal L_k+\\frac{\\mu}{2}\\|\\theta-\\theta^{(t)}\\|_2^2",
            "explanation": "With mu greater than zero, FedProx penalizes local drift away from the model received at the start of the round. With mu equal to zero, the worker uses ordinary local SGD."
          }
        ]
      },
      {
        "heading": "Asynchronous Gossip & CRDT State",
        "paragraphs": [
          "In the second design, every peer runs its own training and gossip tasks. Seed endpoints bootstrap discovery; join messages and peer information carried with gossip expand the membership view. There is no Provider deciding when every participant must finish a round.",
          "After local training, a peer publishes weights and sample count under its own model/<peer-id> key in a last-writer-wins map. Peers exchange and merge this state, then form a sample-weighted aggregate from the most recent model they know for each participant. At any instant, two peers can be training from different, partially stale views.",
          "Lamport timestamps and replica identifiers give conflicting writes a deterministic order. Tombstones preserve deletions during merges, and a positive/negative counter supplies another replicated state primitive. These CRDT rules let repeated and reordered exchanges reconcile state; the statistical convergence of the classifier remains a separate question."
        ],
        "navLabel": "Gossip & CRDTs",
        "media": [
          {
            "id": "federated-gossip",
            "src": "/media/projects/diagrams/gossip-runtime.svg",
            "alt": "Three peers exchanging model state without a central coordinator",
            "caption": "Gossip mode: peers merge state and maintain local aggregates. Explanatory diagram, not a runtime trace.",
            "placeholder": "Three peers exchanging model state without a central coordinator",
            "fit": "contain",
            "width": 1000,
            "height": 650
          }
        ],
        "source": {
          "label": "Peer training and state exchange",
          "url": "https://github.com/bgdj11/federated-actor-learning/blob/6042860bc0c0167eb88237f288006ca5d722a2ce/fl/gossip_peer.py"
        }
      },
      {
        "heading": "Persistence & Recovery",
        "paragraphs": [
          "SQLite persists coordinated round records, evaluation metrics and gossip snapshots. A peer can restore its replicated map and counter after restarting instead of beginning with an empty local view. WAL mode supports the storage workflow alongside ongoing training.",
          "A Supervisor sends periodic HealthPing messages and expects HealthAck responses. Repeated missed acknowledgements trigger an actor restart inside the live Python process. This covers actor lifecycle recovery; a stopped operating-system process still needs an external restart."
        ],
        "navLabel": "Recovery",
        "source": {
          "label": "Persistence test cases",
          "url": "https://github.com/bgdj11/federated-actor-learning/blob/6042860bc0c0167eb88237f288006ca5d722a2ce/tests/test_persistence.py"
        }
      },
      {
        "heading": "Verification & Coordination Trade-offs",
        "paragraphs": [
          "The two modes expose different engineering choices: coordinated rounds make completion, aggregation and evaluation easy to follow; gossip allows peers to continue independently but requires handling stale views, membership changes and snapshot recovery.",
          "The repository includes unit and integration cases for actor delivery, remote transport, middleware, supervision, CRDT merges, persistence and cross-process gossip. The plots below inspect the input distributions; they are not a benchmark claiming that one coordination strategy converges faster."
        ],
        "navLabel": "Verification",
        "source": {
          "label": "Gossip integration test",
          "url": "https://github.com/bgdj11/federated-actor-learning/blob/6042860bc0c0167eb88237f288006ca5d722a2ce/tests/test_gossip_integration.py"
        }
      },
      {
        "heading": "Experimental Workload: Non-IID Features",
        "paragraphs": [
          "The workload is a linear softmax classifier over 512-dimensional ResNet18 features from EuroSAT. Sample-weighted aggregation and optional FedProx exercise the runtime with local learning, rather than serving as a new learning-algorithm claim.",
          "Regional partitions combine class selection with feature-vector transformations: A has 11,500 samples, B 7,000 and C 8,500. The 27,000-sample D control reuses the underlying feature source, so it is not an independent geographic holdout. “Haze”, “color shift” and “high contrast” describe feature transformations, not edits to satellite photographs.",
          "The authentic PCA and t-SNE figures use 500 samples per region. They visualize the setup; they are not accuracy or convergence measurements."
        ],
        "navLabel": "Non-IID workload",
        "media": [
          {
            "id": "federated-actor-learning-pca",
            "src": "/media/projects/federated-actor-learning/pca.webp",
            "width": 989,
            "height": 790,
            "poster": "/media/projects/federated-actor-learning/pca-thumb.webp",
            "alt": "PCA projection of four regional feature groups",
            "caption": "Saved notebook PCA projection: 2,000 samples across four regions.",
            "placeholder": "PCA projection of four regional feature groups",
            "fit": "contain",
            "shape": "landscape"
          },
          {
            "id": "federated-actor-learning-tsne",
            "src": "/media/projects/federated-actor-learning/tsne.webp",
            "width": 989,
            "height": 790,
            "poster": "/media/projects/federated-actor-learning/tsne-thumb.webp",
            "alt": "t-SNE projection of the same sampled regional features",
            "caption": "t-SNE offers a second view of local neighborhood structure; distances are not an accuracy score.",
            "placeholder": "t-SNE projection of the same sampled regional features",
            "fit": "contain",
            "shape": "landscape"
          },
          {
            "id": "federated-actor-learning-feature-magnitude",
            "src": "/media/projects/federated-actor-learning/feature-magnitude.webp",
            "width": 989,
            "height": 490,
            "poster": "/media/projects/federated-actor-learning/feature-magnitude-thumb.webp",
            "alt": "Feature magnitude distributions by region",
            "caption": "The transformations also change the distribution of feature-vector magnitudes.",
            "placeholder": "Feature magnitude distributions by region",
            "fit": "contain",
            "shape": "landscape"
          },
          {
            "id": "federated-actor-learning-similarity",
            "src": "/media/projects/federated-actor-learning/similarity.webp",
            "width": 753,
            "height": 590,
            "poster": "/media/projects/federated-actor-learning/similarity-thumb.webp",
            "alt": "Cosine similarity between regional feature centroids",
            "caption": "Centroid similarity summarizes regional differences while hiding variation within each group.",
            "placeholder": "Cosine similarity between regional feature centroids",
            "fit": "contain",
            "shape": "landscape"
          }
        ],
        "source": {
          "label": "Original visualization notebook",
          "url": "https://github.com/bgdj11/federated-actor-learning/blob/6042860bc0c0167eb88237f288006ca5d722a2ce/notebooks/visualize_domain_shift.ipynb"
        }
      }
    ],
    "cardMedia": {
      "id": "actor-comparison",
      "src": "/media/projects/diagrams/actor-cover.svg",
      "width": 1000,
      "height": 540,
      "alt": "Coordinated actor roles compared with decentralized gossip peers",
      "placeholder": "Coordinated actor roles compared with decentralized gossip peers",
      "caption": "Architecture comparison based on the implementation.",
      "fit": "contain"
    }
  },
  {
    "id": "vision-studies",
    "cardSummary": "Classical OpenCV pipelines for object counting in images and gameplay. Combines segmentation, contours and motion tracking to detect objects and count line crossings.",
    "title": "Classical Computer Vision",
    "category": "Vision",
    "collection": "Graphics & Computer Vision",
    "featured": false,
    "summary": "Two OpenCV experiments count ducks in still images and track Buzzy Beetles as they cross a line in gameplay footage.",
    "technologies": [
      "Python",
      "OpenCV",
      "NumPy",
      "Matplotlib",
      "Jupyter"
    ],
    "media": {
      "id": "classical-vision-duck-results",
      "src": "/media/projects/classical-vision/duck-edge-results.webp",
      "width": 1500,
      "height": 564,
      "poster": "/media/projects/classical-vision/duck-edge-results-thumb.webp",
      "alt": "Ten duck-counting examples with detected contours highlighted in magenta",
      "placeholder": "Duck-counting results with detected contours",
      "fit": "contain",
      "shape": "landscape"
    },
    "details": [],
    "links": [
      {
        "label": "Source on GitHub",
        "url": "https://github.com/bgdj11/soft-computing-vision-projects"
      }
    ],
    "caseStudy": [
      {
        "heading": "Two Classical Counting Pipelines",
        "paragraphs": [
          "These experiments solve two concrete counting problems with classical image processing. One counts illustrated ducks in still images; the other follows moving Buzzy Beetles and counts boundary crossings in game footage.",
          "Because the pipeline is explicit, its decisions can be inspected at every step: edges, masks, contours, tracked objects and the final count. The figures here are extracted from the executed notebooks."
        ],
        "navLabel": "Problems"
      },
      {
        "heading": "Duck Counting: Canny vs Otsu",
        "paragraphs": [
          "The edge-based pipeline crops/preprocesses the image, applies Gaussian blur and Canny edges, then uses morphology to build candidate contours. Contour area and a region of interest reject background structure. The alternative uses Otsu global thresholding, inversion, morphology and contour hierarchy before spatial filtering.",
          "Both methods assume a constrained image layout and separable object regions. Canny can retain background edges; thresholding can merge adjacent ducks or retain large background regions. The notebook figures show the intermediate representations and the final annotated counts."
        ],
        "media": [
          {
            "id": "classical-vision-duck-contours",
            "src": "/media/projects/classical-vision/duck-contours.webp",
            "width": 888,
            "height": 790,
            "poster": "/media/projects/classical-vision/duck-contours-thumb.webp",
            "alt": "Duck candidates selected from contours",
            "caption": "Selected contours after filtering. Original notebook output; Where Serbian labels appear, “detektovano” means detected, “predikcija” predicted, and “stvarno” actual.",
            "placeholder": "Duck candidates selected from contours",
            "fit": "contain",
            "shape": "landscape"
          },
          {
            "id": "classical-vision-duck-threshold-contours",
            "src": "/media/projects/classical-vision/duck-threshold-contours.webp",
            "width": 765,
            "height": 790,
            "poster": "/media/projects/classical-vision/duck-threshold-contours-thumb.webp",
            "alt": "Threshold-based duck detections within a region of interest",
            "caption": "Threshold-based detections and the region used for filtering. Original notebook output; Where Serbian labels appear, “detektovano” means detected, “predikcija” predicted, and “stvarno” actual.",
            "placeholder": "Threshold-based duck detections within a region of interest",
            "fit": "contain",
            "shape": "landscape"
          },
          {
            "id": "classical-vision-duck-edge-results",
            "src": "/media/projects/classical-vision/duck-edge-results.webp",
            "width": 1500,
            "height": 564,
            "poster": "/media/projects/classical-vision/duck-edge-results-thumb.webp",
            "alt": "Results of edge-based counting across all ten images",
            "caption": "Edge-based results across the complete image set. Original notebook output; Where Serbian labels appear, “detektovano” means detected, “predikcija” predicted, and “stvarno” actual.",
            "placeholder": "Results of edge-based counting across all ten images",
            "fit": "contain",
            "shape": "landscape"
          },
          {
            "id": "classical-vision-duck-threshold-results",
            "src": "/media/projects/classical-vision/duck-threshold-results.webp",
            "width": 1500,
            "height": 605,
            "poster": "/media/projects/classical-vision/duck-threshold-results-thumb.webp",
            "alt": "Threshold-based counting across all ten images",
            "caption": "Threshold-based results across the same ten images. Original notebook output; Where Serbian labels appear, “detektovano” means detected, “predikcija” predicted, and “stvarno” actual.",
            "placeholder": "Threshold-based counting across all ten images",
            "fit": "contain",
            "shape": "landscape"
          }
        ],
        "source": {
          "label": "Thresholding experiment notebook",
          "url": "https://github.com/bgdj11/soft-computing-vision-projects/blob/ea455f1ba54bb01db668930946afbf377923805b/duck_counter_method2_visualization.ipynb"
        },
        "navLabel": "Image counting",
        "comparison": [
          {
            "label": "Canny edges",
            "media": {
              "id": "classical-vision-duck-edges",
              "src": "/media/projects/classical-vision/duck-edges.webp",
              "width": 888,
              "height": 790,
              "poster": "/media/projects/classical-vision/duck-edges-thumb.webp",
              "alt": "Canny edge output for an illustrated duck-counting image",
              "caption": "Method 1: edges preserve outlines but also include background detail. Original notebook output; Where Serbian labels appear, “detektovano” means detected, “predikcija” predicted, and “stvarno” actual.",
              "placeholder": "Canny edge output for an illustrated duck-counting image",
              "fit": "contain",
              "shape": "landscape"
            }
          },
          {
            "label": "Otsu threshold",
            "media": {
              "id": "classical-vision-duck-threshold",
              "src": "/media/projects/classical-vision/duck-threshold.webp",
              "width": 765,
              "height": 790,
              "poster": "/media/projects/classical-vision/duck-threshold-thumb.webp",
              "alt": "Otsu binary threshold output",
              "caption": "Method 2: binary regions offer a different separation of ducks and background. Original notebook output; Where Serbian labels appear, “detektovano” means detected, “predikcija” predicted, and “stvarno” actual.",
              "placeholder": "Otsu binary threshold output",
              "fit": "contain",
              "shape": "landscape"
            }
          }
        ]
      },
      {
        "heading": "Small-Set Counting Errors",
        "chart": {
          "label": "Duck-counting errors on ten images",
          "unit": "",
          "max": 2.5,
          "series": [
            "MAE (objects/image)",
            "MSE (objects²/image)"
          ],
          "rows": [
            {
              "label": "Edges + morphology",
              "values": [
                0.8,
                2.2
              ]
            },
            {
              "label": "Threshold + contours",
              "values": [
                0.4,
                0.6
              ]
            }
          ],
          "note": "Lower is better. Values are saved notebook outputs for the same ten images. MAE is average count error; MSE penalizes larger misses more strongly. These are not percentages.",
          "display": "table"
        },
        "source": {
          "label": "Edge-based experiment and results",
          "url": "https://github.com/bgdj11/soft-computing-vision-projects/blob/ea455f1ba54bb01db668930946afbf377923805b/duck_counter_method1_visualization.ipynb"
        },
        "navLabel": "Measured errors"
      },
      {
        "heading": "Video Tracking: MOG2 + HSV",
        "paragraphs": [
          "For Buzzy Beetle video, MOG2 estimates the moving foreground. An HSV mask selects blue regions; intersecting the masks and filtering contours produces candidate detections. Distance-based association carries object identities between frames, and a vertical-boundary crossing increments the count once for each tracked identity.",
          "The sequence below separates masks, detections and counted crossings. Saved notebook results show 8 of 10 exact video counts, MAE 0.2 objects/video and MSE 0.2 objects²/video. These are measurements on the ten supplied videos, not a general tracking benchmark."
        ],
        "media": [
          {
            "id": "classical-vision-beetle-foreground",
            "src": "/media/projects/classical-vision/beetle-foreground.webp",
            "width": 1500,
            "height": 910,
            "poster": "/media/projects/classical-vision/beetle-foreground-thumb.webp",
            "alt": "Foreground subtraction masks for four video frames",
            "caption": "Foreground subtraction isolates movement but retains some artifacts. Original notebook output; Where Serbian labels appear, “detektovano” means detected, “predikcija” predicted, and “stvarno” actual.",
            "placeholder": "Foreground subtraction masks for four video frames",
            "fit": "contain",
            "shape": "landscape"
          },
          {
            "id": "classical-vision-beetle-color",
            "src": "/media/projects/classical-vision/beetle-color.webp",
            "width": 1500,
            "height": 910,
            "poster": "/media/projects/classical-vision/beetle-color-thumb.webp",
            "alt": "Blue-color masks for game video frames",
            "caption": "Color masking provides a second cue, including some unwanted background regions. Original notebook output; Where Serbian labels appear, “detektovano” means detected, “predikcija” predicted, and “stvarno” actual.",
            "placeholder": "Blue-color masks for game video frames",
            "fit": "contain",
            "shape": "landscape"
          },
          {
            "id": "classical-vision-beetle-detection",
            "src": "/media/projects/classical-vision/beetle-detection.webp",
            "width": 1500,
            "height": 931,
            "poster": "/media/projects/classical-vision/beetle-detection-thumb.webp",
            "alt": "Detected beetles with boxes across video frames",
            "caption": "Detections after combining masks and filtering contours. Original notebook output; Where Serbian labels appear, “detektovano” means detected, “predikcija” predicted, and “stvarno” actual.",
            "placeholder": "Detected beetles with boxes across video frames",
            "fit": "contain",
            "shape": "landscape"
          },
          {
            "id": "classical-vision-beetle-crossings",
            "src": "/media/projects/classical-vision/beetle-crossings.webp",
            "width": 1500,
            "height": 449,
            "poster": "/media/projects/classical-vision/beetle-crossings-thumb.webp",
            "alt": "Tracked beetles at boundary crossing events",
            "caption": "Selected crossing events from the notebook. Original notebook output; Where Serbian labels appear, “detektovano” means detected, “predikcija” predicted, and “stvarno” actual.",
            "placeholder": "Tracked beetles at boundary crossing events",
            "fit": "contain",
            "shape": "landscape"
          },
          {
            "id": "classical-vision-beetle-counts",
            "src": "/media/projects/classical-vision/beetle-counts.webp",
            "width": 1389,
            "height": 590,
            "poster": "/media/projects/classical-vision/beetle-counts-thumb.webp",
            "alt": "True and predicted counts for ten Buzzy Beetle videos",
            "caption": "Saved per-video comparison: eight exact predictions, two misses of one object. Original notebook output; Where Serbian labels appear, “detektovano” means detected, “predikcija” predicted, and “stvarno” actual.",
            "placeholder": "True and predicted counts for ten Buzzy Beetle videos",
            "fit": "contain",
            "shape": "landscape"
          }
        ],
        "source": {
          "label": "Tracking notebook and evaluation",
          "url": "https://github.com/bgdj11/soft-computing-vision-projects/blob/ea455f1ba54bb01db668930946afbf377923805b/buzzy_beetle_counter_visualization.ipynb"
        },
        "layout": "sequence",
        "navLabel": "Video tracking"
      },
      {
        "heading": "Assumptions & Failure Modes",
        "paragraphs": [
          "Simple methods can work well when their assumptions match the scene. They also make mistakes easy to locate: merged contours, background edges, unsuitable color thresholds or imperfect association between frames.",
          "The regions of interest, thresholds and matching rules are tuned to these examples. Applying the same pipeline to new scenes would require revisiting those assumptions, rather than treating the reported errors as a general object-counting benchmark."
        ],
        "navLabel": "Limitations"
      }
    ],
    "cardMedia": {
      "id": "duck-contours",
      "src": "/media/projects/classical-vision/beetle-frames.webp",
      "alt": "Binocular gameplay frames from the moving-character counting experiment",
      "placeholder": "Gameplay counting experiment",
      "fit": "contain"
    }
  },
  {
    "id": "checkmate",
    "cardSummary": "A hackathon browser extension for investigating potential scams. Connects page content with relevant Reddit discussions through semantic search and AI-assisted risk analysis.",
    "title": "CheckMate",
    "category": "AI",
    "collection": "AI & Other Projects",
    "featured": false,
    "summary": "A hackathon prototype that pairs a web page with related Reddit discussions to help investigate potential scams.",
    "contribution": "Backend and AI development lead in a 36-hour team hackathon",
    "technologies": [
      "Python",
      "FastAPI",
      "FAISS",
      "Embeddings",
      "LLMs",
      "Vue",
      "Browser extension"
    ],
    "media": {
      "id": "checkmate-pipeline",
      "src": "/media/projects/diagrams/checkmate-pipeline.svg",
      "width": 1000,
      "height": 660,
      "alt": "Evidence indexing, retrieval, page analysis and API integration",
      "placeholder": "Evidence indexing, retrieval, page analysis and API integration",
      "caption": "Architecture illustration, not an observed risk score.",
      "fit": "contain"
    },
    "details": [],
    "links": [
      {
        "label": "Source on GitHub",
        "url": "https://github.com/bgdj11/YandexAI-hackathon"
      }
    ],
    "caseStudy": [
      {
        "heading": "Problem & Contribution",
        "paragraphs": [
          "Built during the 36-hour AI Nation hackathon by Reputeo and Yandex, CheckMate combines discussion evidence with web-page content to support scam-risk investigation. I led backend and AI development within the team.",
          "The backend implements data preparation, embedding search and contextual analysis. The web interface and extension are integration surfaces with different completion states; the extension’s current service worker uses mock responses."
        ],
        "navLabel": "Contribution",
        "media": [
          {
            "id": "checkmate-logo",
            "src": "/media/projects/checkmate/logo.webp",
            "alt": "Original CheckMate logo",
            "placeholder": "CheckMate logo",
            "caption": "Original hackathon project identity.",
            "fit": "contain",
            "width": 378,
            "height": 311
          }
        ]
      },
      {
        "heading": "Evidence Index & Semantic Retrieval",
        "paragraphs": [
          "Preprocessing filters Reddit discussions and assembles posts with relevant comments into documents. The embedding pipeline uses text-embedding-3-large and a FAISS index; query embeddings retrieve semantically related discussion context rather than requiring exact keyword matches.",
          "Retrieved records are assembled into the analysis context. This is useful when a website or seller is discussed under varied wording, but retrieval quality still depends on filtering, document construction and coverage of the source discussions."
        ],
        "navLabel": "Retrieval",
        "source": {
          "label": "Semantic retrieval implementation",
          "url": "https://github.com/bgdj11/YandexAI-hackathon/blob/7e40f3bbba7e59d25e35c4944d009fcb92b3e50b/backend/embedding/search_embeddings.py"
        }
      },
      {
        "heading": "Page Signals & LLM Analysis",
        "paragraphs": [
          "HTML analysis extracts page text and metadata and applies heuristic signals alongside contextual LLM reasoning. The analysis function sends the query and retrieved evidence to a configured OpenAI-compatible model and requests structured output.",
          "The function name retained from an earlier implementation mentions Grok; that name alone does not establish the model used by the current configuration. A generated risk assessment is a reasoned prototype output, not a verified fraud label."
        ],
        "navLabel": "Analysis",
        "source": {
          "label": "Context construction and structured analysis",
          "url": "https://github.com/bgdj11/YandexAI-hackathon/blob/7e40f3bbba7e59d25e35c4944d009fcb92b3e50b/backend/embedding/llm_analysis.py"
        }
      },
      {
        "heading": "API, Web & Extension Integration",
        "paragraphs": [
          "FastAPI exposes the retrieval and analysis services; Vue supplies the query/results interface. The Manifest V3 extension collects page content and includes popup/content-script messaging.",
          "In the reviewed service worker, handleAnalyzeUrl calls generateMockAnalyzeHtmlResponse. The real /analyze-html request is commented out. The portfolio therefore treats the extension as an integration prototype, not a deployed live detector."
        ],
        "navLabel": "Integration",
        "source": {
          "label": "Extension mock mode and pending API call",
          "url": "https://github.com/bgdj11/YandexAI-hackathon/blob/7e40f3bbba7e59d25e35c4944d009fcb92b3e50b/scam-checker-extension/background/service-worker.js"
        }
      },
      {
        "heading": "Limitations",
        "paragraphs": [
          "No labeled detection benchmark or production deployment is demonstrated by the archived materials. Community discussions can be incomplete or unreliable, page heuristics are not definitive, and retrieved context can still lead to unsupported LLM judgments.",
          "A next evaluation would compare retrieval relevance and risk judgments against a labeled set, separately from connecting the extension to the live API. No generated UI mockup or fabricated risk-score measurement is presented here."
        ],
        "navLabel": "Limits"
      }
    ],
    "cardMedia": {
      "id": "checkmate-logo",
      "src": "/media/projects/checkmate/logo.webp",
      "alt": "Original CheckMate logo",
      "placeholder": "CheckMate logo",
      "caption": "Original hackathon project identity.",
      "fit": "contain",
      "width": 500,
      "height": 200
    }
  },
  {
    "id": "bunhub",
    "cardSummary": "An Angular/Spring platform covering social feeds, maps and live chat, with PostgreSQL transactions, cached analytics, RabbitMQ integrations, a custom queue service and background jobs.",
    "title": "BunHub",
    "category": "Other",
    "collection": "AI & Other Projects",
    "featured": false,
    "summary": "A full-stack social platform built with Angular, Spring Boot and PostgreSQL. Posts, feeds, geolocation and group chat connect to account activation, transactional data updates, cached analytics, asynchronous integrations and scheduled maintenance.",
    "technologies": [
      "Java",
      "Spring Boot",
      "Angular",
      "PostgreSQL",
      "RabbitMQ",
      "WebSockets"
    ],
    "media": {
      "id": "bunhub-system",
      "src": "/media/projects/diagrams/bunhub-system.svg",
      "width": 1000,
      "height": 690,
      "alt": "Angular, Spring application services, PostgreSQL, RabbitMQ and observability with actual connections",
      "placeholder": "Angular, Spring application services, PostgreSQL, RabbitMQ and observability with actual connections",
      "caption": "System architecture illustration. The custom in-memory queue is distinct from RabbitMQ.",
      "fit": "contain"
    },
    "details": [],
    "links": [
      {
        "label": "Source on GitHub",
        "url": "https://github.com/bgdj11/bun-hub"
      }
    ],
    "caseStudy": [
      {
        "heading": "A Social Application with Several Connected Systems",
        "navLabel": "Architecture",
        "paragraphs": [
          "BunHub combines a browser application with a Spring Boot backend organized into controllers, services, DTO mappers and repositories. Angular handles the views and client interactions; application services coordinate domain operations; PostgreSQL stores accounts, content, relationships, locations and conversations.",
          "The application covers registration and email activation, profiles, image posts, follows, a personalized feed, likes and comments, location-based discovery, group chat and administrative views. These features exercise different implementation paths: HTTP requests for durable changes, WebSockets for live delivery, and message queues for external integrations."
        ],
        "subsections": [
          {
            "heading": "Frontend and API boundary",
            "paragraphs": [
              "Feature modules and Angular services consume DTOs from the REST API. Mapping entities to DTOs keeps the public response shape separate from the persistence model and its relationships."
            ]
          },
          {
            "heading": "Supporting applications",
            "paragraphs": [
              "A care-organization app supplies location updates, demonstration advertising apps consume promotional events, and a separate queue-service implements an educational messaging alternative. Monitoring configuration exposes backend metrics."
            ]
          }
        ]
      },
      {
        "heading": "Accounts, Activation & Social Relationships",
        "navLabel": "Accounts & feeds",
        "paragraphs": [
          "Registration creates the account and sends an activation link by email. Authentication issues a JWT for subsequent requests, while role checks distinguish regular users and administrative operations. User services also manage profile changes, passwords and last-login timestamps.",
          "Following a user creates a persisted relationship used to assemble a feed from followed accounts. The dedicated FollowService performs its duplicate check and insertion inside a SERIALIZABLE transaction, after checking the per-user rate limiter. This puts concurrency handling around the database change instead of relying on the browser to prevent repeated clicks."
        ],
        "subsections": [
          {
            "heading": "Username availability",
            "paragraphs": [
              "A normalized-username Bloom filter provides a fast probabilistic precheck. It loads a snapshot on startup or initializes from database usernames, guards access with a read/write lock and saves state on shutdown. A possible match needs database verification; the filter does not replace a uniqueness constraint."
            ]
          },
          {
            "heading": "Request controls",
            "paragraphs": [
              "The project includes controls for repeated login, commenting and following actions. The follow limiter tracks a per-user count and time window in memory, so that state belongs to the running backend instance."
            ]
          }
        ],
        "source": {
          "label": "Transactional follows and request limiting",
          "url": "https://github.com/bgdj11/bun-hub/blob/main/only-buns-be/src/main/java/com/example/onlybunsbe/service/FollowService.java"
        }
      },
      {
        "heading": "Posts, Images & Location-Based Discovery",
        "navLabel": "Content & maps",
        "paragraphs": [
          "Creating a post accepts structured post data and an uploaded image. ImageService creates the image record, the mapper assembles the post entity, a new location is persisted when needed, and PostService saves the result. The response is mapped back to a DTO and the affected trend caches are invalidated.",
          "Likes and comments have their own records and timestamps, which also support activity statistics. Post updates check ownership before changing the description. The social feed and public discovery views reuse the same content model rather than maintaining separate copies of posts.",
          "For nearby discovery, the client sends a latitude, longitude and radius. The service computes Haversine distances and keeps posts within that radius; a second endpoint filters by the visible map bounds. Care locations received from the external organization app form another map layer. The current service filters loaded posts in memory, which makes the spatial logic explicit but leaves indexed database queries as a scaling improvement."
        ],
        "source": {
          "label": "Post creation, mutations and geographic filtering",
          "url": "https://github.com/bgdj11/bun-hub/blob/main/only-buns-be/src/main/java/com/example/onlybunsbe/service/PostService.java"
        }
      },
      {
        "heading": "Persisted Conversations with Live Delivery",
        "navLabel": "Group chat",
        "paragraphs": [
          "A group has an administrator, membership records and messages. Creating a group transactionally saves both the group and its administrator membership. Membership stores a join timestamp, allowing history queries to distinguish recent messages before joining from messages received afterward.",
          "Message submission enters through HTTP: the controller checks the submitted sender membership, saves the message, maps it to a DTO and triggers a WebSocket broadcast. The browser can therefore display new messages immediately while PostgreSQL retains the conversation history across reconnects.",
          "The current broadcast reaches every open session. Binding the sender to the authenticated principal and scoping delivery and history to authorized members remain necessary improvements before treating these conversations as private."
        ],
        "media": [
          {
            "id": "bunhub-chat",
            "src": "/media/projects/diagrams/bunhub-chat.svg",
            "width": 1000,
            "height": 650,
            "alt": "POST membership check and persistence followed by broadcast to all open WebSocket sessions",
            "placeholder": "POST membership check and persistence followed by broadcast to all open WebSocket sessions",
            "caption": "Actual message flow, including the broadcast limitation. It is not a diagram of an idealized secure implementation.",
            "fit": "contain"
          }
        ],
        "source": {
          "label": "Message persistence and WebSocket delivery",
          "url": "https://github.com/bgdj11/bun-hub/blob/main/only-buns-be/src/main/java/com/example/onlybunsbe/controller/ChatController.java"
        }
      },
      {
        "heading": "RabbitMQ Integrations & a Custom Queue Service",
        "navLabel": "Messaging systems",
        "paragraphs": [
          "RabbitMQ separates external integrations from the main application request. Care organizations publish location updates consumed by the backend. Promotional post messages go through a fanout exchange, so each subscribed advertising application receives its own copy of the event.",
          "The repository also implements a standalone queue service. A ConcurrentHashMap stores named queues and each ConcurrentLinkedDeque supplies FIFO send/receive behavior: producers append at the tail, consumers poll from the head. HTTP endpoints expose creation, deletion, sending, polling and inspection.",
          "The backend includes a scheduled client that polls the custom location queue every five seconds. This provides a second integration path for studying messaging mechanics. Its queues live in memory and polling removes messages, so the custom service has different persistence and delivery behavior from RabbitMQ."
        ],
        "source": {
          "label": "Named FIFO queues and concurrent storage",
          "url": "https://github.com/bgdj11/bun-hub/blob/main/queue-service/src/main/java/com/queue_service/queue_service/customqueue/InMemoryMessageQueue.java"
        }
      },
      {
        "heading": "Transactions, Cache Invalidation & Trend Queries",
        "navLabel": "Data consistency",
        "paragraphs": [
          "Service-level transactions group related database changes, such as saving a new group together with its first membership. Read-only transactions support retrieval paths. DTO mapping defines what leaves those service boundaries, while selected entities use Hibernate/Ehcache caching.",
          "TrendsService aggregates total posts, posts from the last thirty days, the five most-liked posts from the last week, the ten most-liked posts overall and recent top likers. Repository queries and bounded result pages calculate the rankings; named caches retain the summaries and lists.",
          "Post, like and comment mutations invalidate the trend caches. That connection matters because a successful write must eventually appear in both the detail view and the derived rankings. These are process-local application/entity caches; they are not described as a distributed cache cluster."
        ],
        "source": {
          "label": "Trend aggregation, caching and invalidation",
          "url": "https://github.com/bgdj11/bun-hub/blob/main/only-buns-be/src/main/java/com/example/onlybunsbe/service/TrendsService.java"
        }
      },
      {
        "heading": "Background Maintenance & Observability",
        "navLabel": "Jobs & monitoring",
        "paragraphs": [
          "Scheduled services handle work outside an interactive request: deleting unactivated accounts, compressing older stored images and notifying inactive users with recent activity. The image task runs daily and selects images older than thirty days, keeping maintenance separate from uploading or reading a post.",
          "Micrometer exposes an active_users gauge backed by recent authenticated activity. A scheduled cleanup expires inactive entries, and Prometheus/Grafana configuration provides a monitoring path. Application logs complement the metrics when following requests through services and integrations.",
          "The repository includes authentication, application-context and concurrency exercises. In particular, the concurrent follow test needs a final invariant assertion before it can verify race handling. Further testing should cover that invariant together with recipient-scoped chat delivery and database behavior under concurrent updates."
        ],
        "source": {
          "label": "Active-user metric and activity tracking",
          "url": "https://github.com/bgdj11/bun-hub/blob/main/only-buns-be/src/main/java/com/example/onlybunsbe/infrastructure/monitoring/ActiveUserTracker.java"
        }
      }
    ],
    "contribution": "Academic team project at the University of Novi Sad.",
    "cardMedia": {
      "id": "bunhub-system",
      "src": "/media/projects/diagrams/bunhub-cover.svg",
      "width": 1000,
      "height": 600,
      "alt": "Angular, Spring application services, PostgreSQL, RabbitMQ and observability with actual connections",
      "placeholder": "Angular, Spring application services, PostgreSQL, RabbitMQ and observability with actual connections",
      "caption": "System architecture illustration. The custom in-memory queue is distinct from RabbitMQ.",
      "fit": "contain"
    }
  },
  {
    "id": "space-shooter",
    "cardSummary": "A C++/SFML game with a custom update loop, texture cache, sprite animator, AABB collisions and particle systems. Wave managers, projectiles and timed abilities share those systems.",
    "title": "Space Shooter",
    "category": "Games",
    "collection": "Graphics & Computer Vision",
    "featured": false,
    "summary": "A C++ arcade shooter built directly on SFML. I implemented the game loop, entity and wave management, sprite-sheet animator, texture cache, collision handling, weapon timers and two particle systems, with SFML providing the window and rendering primitives.",
    "technologies": [
      "C++",
      "SFML",
      "Sprite animation",
      "Collision detection"
    ],
    "media": {
      "id": "space-shooter-cover",
      "src": "/media/projects/space-shooter/gameplay.gif",
      "width": 1280,
      "height": 720,
      "kind": "gif",
      "alt": "Screenshot captured from the original Space Shooter game",
      "placeholder": "Space Shooter screenshot",
      "fit": "contain"
    },
    "details": [],
    "links": [
      {
        "label": "Source on GitHub",
        "url": "https://github.com/bgdj11/space-shooter"
      }
    ],
    "caseStudy": [
      {
        "heading": "Building the Game on SFML",
        "navLabel": "Runtime architecture",
        "paragraphs": [
          "The application uses a hand-written event/update/draw loop. Window events handle closing and resizing; elapsed frame time is passed into the player, enemies, weapons, animation and effects. Rendering then draws the background, entities and active effects in a deliberate order.",
          "GameObject supplies shared state and behavior for game entities. Player and enemy classes own their projectiles and effects, while EnemyManager controls which wave is active. The design uses explicit C++ classes and collections, with custom code connecting movement, damage, animation and lifetime."
        ],
        "table": {
          "caption": "Responsibilities implemented above the SFML primitives.",
          "columns": [
            "System",
            "Responsibility"
          ],
          "rows": [
            [
              "Main loop",
              "Events, elapsed time, collision dispatch and rendering order"
            ],
            [
              "GameObject / Player / enemies",
              "Entity state, movement, health and per-object updates"
            ],
            [
              "SpriteManager / Animator",
              "Texture reuse and sprite-sheet frame selection"
            ],
            [
              "Collider",
              "Axis-aligned bounding-box overlap"
            ],
            [
              "EnemyManager",
              "Wave transitions, enemy collections and asteroid spawning"
            ],
            [
              "ParticleSystem / BigParticleSystem",
              "Point trails and expanding impact/explosion effects"
            ]
          ]
        },
        "source": {
          "label": "Game loop and collision dispatch",
          "url": "https://github.com/bgdj11/space-shooter/blob/main/SpaceShooter/Main.cpp"
        }
      },
      {
        "heading": "Time, Input & Entity Lifetime",
        "navLabel": "Updates & lifetime",
        "paragraphs": [
          "Movement multiplies velocity by delta time. Weapon and shield timers advance in seconds, letting an ability distinguish when it may start, how long it remains active and when it can be used again. Player movement is constrained to the current view, and a resize handler maintains the square play-area aspect ratio using viewport margins.",
          "Projectiles, enemies and explosions have active/status flags. A hit or an expired lifetime marks an object inactive; owning collections remove inactive entries during their update cycle. Shared pointers manage the lifetime of dynamically created enemies, projectiles and effects across the game systems."
        ],
        "source": {
          "label": "Player update, input and ability timers",
          "url": "https://github.com/bgdj11/space-shooter/blob/main/SpaceShooter/Player.cpp"
        }
      },
      {
        "heading": "Collisions, Weapons & Wave Control",
        "navLabel": "Combat systems",
        "paragraphs": [
          "Collider compares the separation of two rectangle centers with their combined half-widths and half-heights. Overlap on both axes produces a hit. The collision dispatcher then applies damage, changes projectile or enemy status and spawns the appropriate impact effect.",
          "Bullets use moving projectile entities, the laser maintains an active beam collider, and the rocket has its own motion and effect logic. Shield activation changes the player state and animation for its active interval. These mechanics share collision and timing code but keep their distinct behavior in separate classes.",
          "EnemyManager progresses through an introductory formation, a wave containing a boss, and an asteroid stage. Enemy subclasses define movement and firing behavior; the manager handles spawning, updating, removal and transitions as each stage completes."
        ],
        "equations": [
          {
            "tex": "|x_a-x_b|<\\frac{w_a+w_b}{2}\\quad\\land\\quad|y_a-y_b|<\\frac{h_a+h_b}{2}",
            "explanation": "The AABB test used by Collider is inexpensive and easy to share across weapons and enemies. Its rectangular approximation can include transparent corners of a sprite."
          }
        ],
        "source": {
          "label": "Wave progression and enemy management",
          "url": "https://github.com/bgdj11/space-shooter/blob/main/SpaceShooter/EnemyManager.cpp"
        }
      },
      {
        "heading": "Sprite Animation & Custom Particle Effects",
        "navLabel": "Animation & particles",
        "paragraphs": [
          "SpriteManager keeps loaded textures available for reuse. Animator divides a texture into rows and columns, accumulates delta time, advances the frame after a configurable interval and updates the texture rectangle. Selecting a row lets an entity switch visual state, such as the player shield.",
          "ParticleSystem stores point particles with position, velocity, color and remaining lifetime, rebuilding an SFML vertex array for drawing. BigParticleSystem gives explosion particles their own size and shrink rate, draws them as outlined circles, and disperses them with randomized velocities.",
          "Impact and destruction events configure those same primitives with different particle counts, colors, sizes and speeds. A boss explosion layers two bursts, while a projectile impact uses a much smaller burst. The original captures below show these systems working together."
        ],
        "media": [
          {
            "id": "space-shooter-gameplay",
            "src": "/media/projects/space-shooter/gameplay.gif",
            "width": 900,
            "height": 506,
            "poster": "/media/projects/space-shooter/gameplay.gif",
            "kind": "gif",
            "alt": "Original Space Shooter gameplay with waves and weapon effects",
            "placeholder": "Original Space Shooter gameplay with waves and weapon effects",
            "fit": "contain",
            "caption": "Original gameplay recording: enemy waves and weapon effects."
          },
          {
            "id": "space-shooter-combat",
            "src": "/media/projects/space-shooter/combat.gif",
            "width": 900,
            "height": 506,
            "poster": "/media/projects/space-shooter/combat-poster.webp",
            "kind": "gif",
            "alt": "Space Shooter combat recording showing projectiles and effects",
            "caption": "Original second gameplay recording, optimized as animated WebP. Enemy waves, projectiles and impact effects are rendered by the desktop game.",
            "placeholder": "Space Shooter combat recording showing projectiles and effects",
            "fit": "contain"
          }
        ],
        "source": {
          "label": "Explosion particles, motion and size decay",
          "url": "https://github.com/bgdj11/space-shooter/blob/main/SpaceShooter/BigParticleSystem.cpp"
        }
      }
    ],
    "cardMedia": {
      "id": "space-shooter-cover",
      "src": "/media/projects/space-shooter/gameplay.gif",
      "width": 1280,
      "height": 720,
      "kind": "gif",
      "alt": "Screenshot captured from the original Space Shooter game",
      "placeholder": "Space Shooter screenshot",
      "fit": "contain"
    }
  }
]

function withDeploymentBase<T>(value: T): T {
  if (typeof value === 'string' && value.startsWith('/')) return publicAsset(value) as T
  if (Array.isArray(value)) return value.map(withDeploymentBase) as T
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, withDeploymentBase(item)])) as T
  }
  return value
}

export const projects: Project[] = rawProjects.map(withDeploymentBase)
