export type Category = "systems" | "ai" | "web";

export interface Project {
  name: string;
  artwork?: string;
  descPt: string;
  descEn: string;
  tags: string[];
  category: Category;
  language: string;
  href: string; // code repo
  live?: string; // live product (overrides primary CTA target)
  featured?: boolean;
  visual?: {
    src: string;
    kind:
      | "nexo-logo"
      | "farol-logo"
      | "screenshot"
      | "brand-logo"
      | "cover"
      | "figure";
  };
  coverTitle?: string;
  award?: string;
  repositories?: {
    labelPt: string;
    labelEn: string;
    href: string;
  }[];
}

// Curated — prioritizing well-built, technically deep projects.
export const projects: Project[] = [
  {
    name: "Nexo",
    artwork: "projects/film-0.webp",
    visual: { src: "projects/nexo-logo.webp", kind: "nexo-logo" },
    descPt:
      "Plataforma de IA que transforma repositórios do GitHub em documentação interativa — análise automatizada, visualização de tech stack e podcasts explicando qualquer codebase. Premiado no MLH International Hacktown.",
    descEn:
      "AI platform that turns GitHub repositories into interactive documentation — automated analysis, tech-stack visualizations and podcasts explaining any codebase. MLH International Hacktown winner.",
    tags: ["TypeScript", "AI", "MLH Winner"],
    category: "ai",
    language: "TypeScript",
    href: "https://github.com/Hacktown-BSB/Nexo",
    featured: true,
    award: "MLH Hacktown Winner",
  },
  {
    name: "Farol",
    artwork: "projects/film-1.webp",
    visual: { src: "projects/farol-logo.png", kind: "farol-logo" },
    descPt:
      "Central de carreira local-first: coleta vagas remotas em seis portais, pontua cada uma contra o perfil do usuário, acompanha o pipeline de candidaturas, gera currículos direcionados em PDF e calcula o roadmap de estudos. Servidor em 127.0.0.1, dados em SQLite, nada sai da máquina.",
    descEn:
      "Local-first career hub: scrapes remote jobs from six boards, scores each one against the user's profile, tracks the application pipeline, generates targeted PDF resumes and computes a study roadmap. Server bound to 127.0.0.1, SQLite storage, nothing leaves the machine.",
    tags: ["Python", "FastAPI", "Local-first"],
    category: "web",
    language: "Python",
    href: "https://github.com/Bappoz/Farol",
    featured: true,
  },
  {
    name: "Perceptor",
    artwork: "projects/film-2.webp",
    visual: { src: "projects/perceptor.png", kind: "figure" },
    descPt:
      "Biblioteca de visão computacional em Rust. Cada algoritmo é uma função pura sobre os pixels, fácil de testar e medir sozinha, e um pipeline ECS liga essas funções da câmera ao resultado.",
    descEn:
      "A computer vision library in Rust. Every algorithm is a pure function over pixels, easy to test and benchmark on its own, and an ECS pipeline connects them from camera to result.",
    tags: ["Rust", "Computer Vision", "ECS"],
    category: "systems",
    language: "Rust",
    href: "https://github.com/Bappoz/perceptor",
    featured: true,
  },
  {
    name: "bpmn-flow + ebb",
    visual: { src: "projects/bpmn-preview.webp", kind: "screenshot" },
    descPt:
      "Ecossistema BPMN 2.0 nativo em TypeScript. O bpmn-flow fornece parser, validação, viewer e um motor determinístico por tokens; o ebb leva esse núcleo à orquestração durável, com journal reproduzível, replay e bifurcação de instâncias, persistência em SQLite, CLI e console web. O ebb também executa agentes de IA a partir do diagrama, com limite de voltas e de gasto, e confere se uma sessão real seguiu o que foi desenhado.",
    descEn:
      "A TypeScript-native BPMN 2.0 ecosystem. bpmn-flow provides the parser, validation, viewer and deterministic token engine; ebb takes that core into durable orchestration with a reproducible journal, instance replay and forking, SQLite persistence, a CLI and a web console. ebb also runs AI agents from the diagram, with run and cost limits, and checks whether a real session followed what was drawn.",
    tags: ["TypeScript", "BPMN 2.0", "Durable Execution"],
    category: "web",
    language: "TypeScript",
    href: "https://github.com/Bappoz/bpmn-flow",
    live: "https://bappoz.github.io/bpmn-flow/",
    repositories: [
      {
        labelPt: "Motor bpmn-flow",
        labelEn: "bpmn-flow engine",
        href: "https://github.com/Bappoz/bpmn-flow",
      },
      {
        labelPt: "Orquestrador ebb",
        labelEn: "ebb orchestrator",
        href: "https://github.com/Bappoz/ebb",
      },
      {
        labelPt: "Agentes no diagrama (demo)",
        labelEn: "Agents on the diagram (demo)",
        href: "https://bappoz.github.io/ebb/",
      },
    ],
    featured: true,
  },
  {
    name: "Crusty",
    visual: { src: "projects/crusty.png", kind: "brand-logo" },
    descPt:
      "Compilador de um subconjunto de C escrito em Rust, do texto ao assembly x86-64: lexer, parser, análise semântica, código intermediário e geração de código. Feito em grupo na disciplina de Compiladores 1.",
    descEn:
      "A compiler for a subset of C written in Rust, from source text to x86-64 assembly: lexer, parser, semantic analysis, intermediate code and code generation. Built as a team for the Compilers 1 course.",
    tags: ["Rust", "Compiler"],
    category: "systems",
    language: "Rust",
    href: "https://github.com/Bappoz/Crusty",
    live: "https://bappoz.github.io/Crusty/playground/",
    featured: true,
  },
  {
    name: "BLOOM",
    visual: { src: "projects/bloom-logo.png", kind: "brand-logo" },
    descPt:
      "Projeto desenvolvido no Jump Start 2026 da SAE Brasil em parceria com a Toyota. Reúne a base de conhecimento e documentação do projeto e seu protótipo funcional.",
    descEn:
      "Project developed at SAE Brazil and Toyota's Jump Start 2026. It brings together the project's knowledge base and documentation with its functional prototype.",
    tags: ["SAE Brasil", "Toyota", "Jump Start 2026"],
    category: "web",
    language: "TypeScript",
    href: "https://github.com/Jump-Start-2026-SAE-Grupo-Supra/Prototype-BLOOM",
    repositories: [
      {
        labelPt: "Protótipo",
        labelEn: "Prototype",
        href: "https://github.com/Jump-Start-2026-SAE-Grupo-Supra/Prototype-BLOOM",
      },
      {
        labelPt: "Documentação",
        labelEn: "Documentation",
        href: "https://github.com/Jump-Start-2026-SAE-Grupo-Supra/BLOOM-knowledge-base",
      },
    ],
    featured: true,
  },
  {
    name: "InflaTrack",
    visual: { src: "projects/inflatrack.svg", kind: "brand-logo" },
    descPt:
      "Mostra ao pequeno lojista quanto a inflação do setor dele subiu, a previsão do próximo mês e o reajuste que preserva a margem. Junta fontes públicas como IBGE e Banco Central num pipeline de dados com previsão por XGBoost. Feito em grupo na disciplina de Banco de Dados 2.",
    descEn:
      "Tells small retailers how much inflation hit their sector, next month's forecast and the price change that protects their margin. It joins public sources such as IBGE and Brazil's Central Bank in a data pipeline with XGBoost forecasts. Built as a team for the Databases 2 course.",
    tags: ["dbt", "DuckDB", "XGBoost", "Next.js"],
    category: "ai",
    language: "Python / TypeScript",
    href: "https://github.com/Bappoz/inflatrack",
    live: "https://inflatrack.vercel.app/",
  },
  {
    name: "Mercado Lerdo",
    visual: {
      src: "https://raw.githubusercontent.com/Bappoz/mercado-lerdo/main/docs/assets/logo.png",
      kind: "brand-logo",
    },
    descPt:
      "Jogo para aprender engenharia de software operando um sistema real: investigue falhas sob carga com métricas, logs e terminal e evolua o código ou a infraestrutura para corrigir cada cenário.",
    descEn:
      "A game for learning software engineering by operating a real system: investigate failures under load with metrics, logs and a terminal, then improve the code or infrastructure to resolve each scenario.",
    tags: ["Software Engineering", "Simulation", "Game"],
    category: "web",
    language: "Go / TypeScript",
    href: "https://github.com/Bappoz/mercado-lerdo",
  },
  {
    name: "Omarchy AI Usage",
    coverTitle: "AI Usage",
    descPt:
      "Plugin nativo para Omarchy que mostra, junto à borda da tela, o consumo e os limites de uso do Claude Code e do Codex.",
    descEn:
      "A native Omarchy plugin that displays Claude Code and Codex usage and quota limits in a compact surface attached to the screen edge.",
    tags: ["Omarchy", "Quickshell", "Claude Code", "Codex"],
    category: "ai",
    language: "QML / Python",
    href: "https://github.com/Bappoz/omarchy-ai-usage",
  },
  {
    name: "Crianex",
    visual: { src: "projects/crianex-logo.webp", kind: "brand-logo" },
    descPt:
      "Projeto da disciplina de Engenharia de Requisitos (REQ-T2), construído em Svelte. Produto completo com processo de requisitos documentado.",
    descEn:
      "Requirements Engineering course project (REQ-T2), built in Svelte. A complete product with a documented requirements process.",
    tags: ["Svelte", "Product", "Requirements"],
    category: "web",
    language: "Svelte",
    href: "https://github.com/mdsreq-fga-unb/REQ-2026.1-T02-Crianex-",
    live: "https://mdsreq-fga-unb.github.io/REQ-2026.1-T02-Crianex-/",
    featured: true,
  },
  {
    name: "utxo-blockchain",
    coverTitle: "UTXO",
    descPt:
      "Um nó de blockchain em Rust com o modelo UTXO do Bitcoin: carteiras, mineração, rede entre computadores e reorganização quando duas cadeias disputam. No navegador dá para minerar, provocar um fork e ver qual cadeia vence.",
    descEn:
      "A blockchain node in Rust using Bitcoin's UTXO model: wallets, mining, a peer-to-peer network and reorganization when two chains compete. In the browser you can mine, trigger a fork and watch which chain wins.",
    tags: ["Rust", "WebAssembly", "P2P"],
    category: "systems",
    language: "Rust",
    href: "https://github.com/Bappoz/utxo-blockchain",
    live: "https://bappoz.github.io/utxo-blockchain/",
    featured: true,
  },
  {
    name: "sumo-dojo",
    coverTitle: "DOJO",
    visual: { src: "media/dojo-340.webp", kind: "figure" },
    descPt:
      "Um robô de sumô que aprende a lutar no navegador. Física, rede neural e treino por evolução escritos em Rust, sem biblioteca de IA. O robô treinado sai em C, para levar a um ESP32.",
    descEn:
      "A sumo robot that learns to fight in the browser. Physics, neural network and evolutionary training written in Rust, with no AI library. The trained robot is exported as C, to take to an ESP32.",
    tags: ["Rust", "WebAssembly", "Robotics", "Machine Learning"],
    category: "ai",
    language: "Rust",
    href: "https://github.com/Bappoz/sumo-dojo",
    live: "https://bappoz.github.io/sumo-dojo/",
  },
  {
    name: "Colibri",
    visual: { src: "projects/colibri.png", kind: "brand-logo" },
    descPt:
      "Engine 2D/3D em Rust construída do zero: renderização de software, rasterização paralela, matemática 3D própria e entidades geracionais. Evolui por etapas testáveis em direção a uma arquitetura ECS.",
    descEn:
      "A 2D/3D Rust engine built from scratch: software rendering, parallel rasterization, custom 3D math and generational entities. Evolving through testable stages toward an ECS architecture.",
    tags: ["Rust", "Graphics", "Engine"],
    category: "systems",
    language: "Rust",
    href: "https://github.com/Bappoz/Colibri",
    live: "https://bappoz.github.io/Colibri/",
  },
  {
    name: "image-compressor-quadtree",
    visual: { src: "projects/quadtree.webp", kind: "figure" },
    coverTitle: "Quadtree",
    descPt:
      "Compressor de imagens em escala de cinza sobre Quadtree: blocos homogêneos viram folhas com a cor média, heterogêneos são subdivididos por limiar de variância. Inclui busca espacial por pixel em O(profundidade) — com limiar 20, ~98% de redução mantendo PSNR acima de 30 dB. Trabalho de Estruturas de Dados 2.",
    descEn:
      "Grayscale image compressor built on a Quadtree: homogeneous blocks collapse into leaves holding the average color, heterogeneous ones are split by a variance threshold. Includes O(depth) spatial pixel lookup — at threshold 20, ~98% size reduction while keeping PSNR above 30 dB. Data Structures 2 course project.",
    tags: ["Python", "Data Structures", "Algorithms"],
    category: "systems",
    language: "Python",
    href: "https://github.com/Bappoz/image-compressor-quadtree",
  },
  {
    name: "chess_readme_status",
    visual: { src: "projects/chess.webp", kind: "cover" },
    coverTitle: "Chess Stats",
    descPt:
      "Ferramenta que gera cards de status com estatísticas de xadrez da Chess.com (rapid, blitz, bullet, daily) com múltiplos templates.",
    descEn:
      "A tool that generates status cards with Chess.com stats (rapid, blitz, bullet, daily) across multiple templates.",
    tags: ["JavaScript", "Tooling", "SVG"],
    category: "web",
    language: "JavaScript",
    href: "https://github.com/Bappoz/chess_readme_status",
  },
  {
    name: "Glioma Segmentation and Graduation",
    visual: { src: "projects/glioma.webp", kind: "figure" },
    coverTitle: "Glioma",
    descPt:
      "Pipeline de duas etapas acopladas que (A) segmenta as sub-regiões do tumor (necrose/NCR, edema/ED, tumor ativo/ET) e (B) gradua a lesão (LGG × HGG) a partir da máscara segmentada.",
    descEn:
      "A coupled two-stage pipeline that (A) segments tumor sub-regions (necrosis/NCR, edema/ED, active tumor/ET) and (B) grades the lesion (LGG vs. HGG) based on the segmented mask.",
    tags: ["Python", "Computer Vision", "Machine Learning", "Math"],
    category: "ai",
    language: "Python",
    href: "https://github.com/Bappoz/glioma-seg-grad",
  },
];
