import type { MediaAsset, Project } from './portfolio'

const repo = 'https://github.com/bgdj11/federated-actor-learning'
const source = (label: string, path: string) => ({ label, url: repo + '/blob/main/' + path })
const folder = '/media/projects/federated-actor-learning/'

function sample(file: string, label: string): MediaAsset {
  return { id: file, src: folder + 'eurosat/' + file + '.jpg', alt: label, placeholder: label, width: 64, height: 64 }
}

const samples = [
  sample('PermanentCrop_9', 'Permanent crop'), sample('River_9', 'River'), sample('Industrial_17', 'Industrial'),
  sample('Forest_4', 'Forest'), sample('Residential_1', 'Residential'),
  sample('Highway_12', 'Highway'), sample('AnnualCrop_4', 'Annual crop'), sample('SeaLake_15', 'Sea or lake'),
  sample('HerbaceousVegetation_13', 'Herbaceous vegetation'), sample('Pasture_10', 'Pasture'),
]

function plot(id: string, alt: string, caption: string): MediaAsset {
  return { id, src: folder + id + '.webp', alt, caption, placeholder: alt, fit: 'contain' }
}

function topology(id: string, alt: string): MediaAsset {
  return { id, src: '/media/projects/diagrams/' + id + '.svg', alt, placeholder: alt, fit: 'contain', width: 1000, height: 600 }
}

export const federatedLearning: Project = {
  id: 'federated-actor-learning',
  title: 'Federated Learning for Satellite Image Classification',
  subtitle: 'Computer vision / Distributed systems',
  category: 'Vision',
  featured: false,
  cardSummary: 'I built a Python actor system to train a land cover classifier on EuroSAT images. Three workers use frozen ResNet-18 features and exchange model updates through a coordinator or peer-to-peer gossip.',
  summary: 'One worker sees forests and pasture, another sees roads and buildings, and a third sees crops and water. How can they build a single classifier without exchanging their images? I implemented two ways to share what they learn, using a custom Python actor system.',
  contribution: 'EuroSAT RGB · 27,000 Sentinel-2 images · 10 classes',
  technologies: ['Python', 'PyTorch', 'torchvision', 'NumPy', 'asyncio', 'TCP', 'SQLite'],
  media: samples[0],
  previews: samples.slice(1),
  details: [],
  links: [{ label: 'Source on GitHub', url: repo }, { label: 'EuroSAT dataset', url: 'https://zenodo.org/records/7711810' }],
  caseStudy: [
    {
      heading: 'From satellite pixels to a shared classifier', navLabel: 'Vision pipeline',
      paragraphs: [
        'I resized each 64 × 64 RGB tile to 224 × 224 and normalized its channels with the ImageNet mean and standard deviation. I loaded ResNet-18 with ImageNet weights, removed its final classification layer and kept the global average pooling step.',
        'The encoder runs once in evaluation mode with gradients disabled. Pooling turns each of the 512 feature maps into one number. I cached those vectors and their labels before splitting them across workers, so each round only trains the small classification layer.',
      ],
      federatedPipeline: true,
      source: source('ResNet-18 feature extraction', 'scripts/extract_features.py'),
    },
    {
      heading: 'Three workers see different data', navLabel: 'Regional splits',
      paragraphs: [
        'I grouped classes to simulate three clients with different local data distributions. I also changed their feature vectors to simulate variation between sensors. A scales features by 0.8 and adds Gaussian noise, B adds a fixed random offset per channel, and C scales features by 1.2. The photographs above show the original inputs.',
        'The evaluator uses a fourth set, D, with all 27,000 unmodified vectors. It measures loss, accuracy and per-class accuracy on the same source images. This checks the combined classifier across all classes but cannot establish how well it generalizes to a new location.',
      ],
      media: [
        plot('pca', 'PCA projection of the four feature groups', 'PCA projects 500 vectors from each group onto the two directions of greatest variance.'),
        plot('similarity', 'Cosine similarity matrix of feature centroids', 'The urban and water/crop groups have the least similar mean vectors (0.910). The rural group is closest to the control (0.987).'),
        plot('tsne', 't-SNE of sampled features', 't-SNE shows which of the 2,000 sampled vectors share local neighborhoods.'),
        plot('feature-magnitude', 'Distributions of feature vector norms', 'The scale changes in A and C affect vector lengths as well as class composition.'),
      ],
      source: source('Regional partitioning and feature shifts', 'scripts/split_regions.py'),
    },
    {
      heading: 'What travels between workers?', navLabel: 'Local training',
      paragraphs: [
        'Each worker receives the same starting weights and trains a ten-class softmax layer in NumPy. I implemented the forward pass, cross-entropy gradients and mini-batch SGD directly. Every worker scores all ten classes, even when it only has examples from three or four.',
        'A model update contains 5,120 weights and 10 biases, plus the sample count and training metrics. Neither the cached feature vectors nor the ResNet-18 parameters travel with the update.',
      ],
      equations: [
        { tex: 'p=\\operatorname{softmax}(xW+b),\\quad W\\in\\mathbb{R}^{512\\times 10}', explanation: 'Each column of W scores one land cover class. The largest probability determines the predicted label.' },
        { tex: '\\nabla_W L=\\frac{1}{m}X^\\top(P-Y)', explanation: 'For a batch of m images, subtract the one-hot labels Y from the predicted probabilities P and project the errors back through the feature matrix X.' },
      ],
      source: source('Classifier and gradients', 'fl/model.py'),
    },
    {
      heading: 'How the actors communicate', navLabel: 'Actor runtime',
      paragraphs: [
        'I built the same messaging interface for both training modes. Each actor owns its state and processes messages from an asyncio mailbox. ActorRef.tell puts local messages straight into the recipient’s queue.',
        'For a remote actor, the runtime serializes the target ID and message, prepends a four-byte length and reuses a TCP connection. The receiver reads the length first so it can reconstruct each message even when one model update arrives in several chunks.',
      ],
      source: source('Actor runtime and TCP transport', 'actor/actor_system.py'),
    },
    {
      heading: 'Coordinated rounds with FedAvg', navLabel: 'Coordinator',
      paragraphs: [
        'The Provider sends a TrainRequest with the round ID, global weights and local training settings. Each worker replies with a ModelUpdate. The Aggregator averages the weights and biases by sample count, then returns one model to the Provider.',
        'The Evaluator checks that model on D. The Provider records the round in SQLite and starts the next round from the combined weights. Round IDs keep late messages separate from current updates.',
      ],
      media: [topology('coordinated-runtime', 'Provider, workers, aggregator and evaluator in a coordinated round')],
      equations: [
        { tex: '\\theta^{(t+1)}=\\sum_{k\\in S_t}\\frac{n_k}{\\sum_{j\\in S_t} n_j}\\,\\theta_k^{(t+1)}', explanation: 'With all three workers, A contributes 10,500 of 27,000 examples, or 38.9% of each averaged parameter.' },
        { tex: 'L_k^{\\mathrm{prox}}=L_k+\\frac{\\mu}{2}\\lVert\\theta-\\theta^{(t)}\\rVert_2^2', explanation: 'Optional FedProx adds a penalty when local weights drift away from the starting model. Setting μ to zero restores the usual SGD update.' },
      ],
      source: source('Worker training loop', 'fl/worker.py'),
    },
    {
      heading: 'Peer-to-peer gossip without double counting', navLabel: 'Gossip & CRDTs',
      paragraphs: [
        'In the second mode, peers discover one another through seed addresses and join messages. Each runs separate training and gossip loops. A peer writes its model and sample count under its own key in a replicated last-writer-wins map.',
        'Suppose C receives A’s update directly and again through B. Both copies refer to the same key, so C includes A only once in its weighted average. Lamport timestamps and replica IDs resolve competing versions consistently, even when messages arrive out of order.',
        'Each peer computes FedAvg from its current view. Two peers can temporarily use different models. The CRDT reconciles their records as updates propagate, while convergence of the classifier depends on training.',
      ],
      media: [topology('gossip-runtime', 'Three peers exchanging and merging model state')],
      source: source('Peer training and state exchange', 'fl/gossip_peer.py'),
    },
    {
      heading: 'Recovery and integration tests', navLabel: 'Recovery & tests',
      paragraphs: [
        'Coordinated runs store round history in SQLite. Gossip peers save snapshots of the replicated map, the positive/negative counter and local metrics. On restart a peer can reload the last saved view before merging new messages.',
        'A supervisor restarts an unresponsive actor after repeated missed health checks. Restarting an entire process still requires an external launcher. I tested remote delivery, state merges, persistence and gossip across processes.',
      ],
      source: source('Cross-process gossip tests', 'tests/test_gossip_integration.py'),
    },
  ],
}
