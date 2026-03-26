#!/bin/bash
# Generate visual dependency graph using Nx and Graphviz

set -e

CYAN='\033[0;36m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RESET='\033[0m'

echo -e "${CYAN}Generating dependency graph...${RESET}"

# Check if graphviz is installed
if ! command -v dot &> /dev/null; then
    echo -e "${YELLOW}Warning: graphviz not installed. Installing via brew...${RESET}"
    brew install graphviz || {
        echo -e "${YELLOW}Could not install graphviz. Install manually: brew install graphviz${RESET}"
        echo -e "${YELLOW}For now, generating simple text graph...${RESET}"

        # Fallback: simple text representation
        cat > docs/dependency-graph.txt << 'EOF'
Astro Ecosystem Dependency Graph
=================================

astro-core (v1.5.0) [CANONICAL SOURCE]
    │
    ├──> astro-launchpad
    │    ├── apps/web (Next.js 15)
    │    ├── backend/api-gateway-v2 (GraphQL)
    │    ├── backend/indexer
    │    └── contracts/* (Rust)
    │
    └──> astro-swap
         ├── frontend (Vite + React)
         ├── sdk (TypeScript)
         └── contracts/* (Rust)

Key:
  [CANONICAL SOURCE] = Source of truth
  ──> = Depends on
EOF
        echo -e "${GREEN}✓ Text graph generated: docs/dependency-graph.txt${RESET}"
        exit 0
    }
fi

# Create docs directory if it doesn't exist
mkdir -p docs

# Generate DOT file
cat > /tmp/astro-deps.dot << 'EOF'
digraph AstroEcosystem {
    rankdir=LR;
    node [shape=box, style=filled, fontname="Inter"];

    // Nodes
    core [label="astro-core\n(v1.5.0)\n[SOURCE OF TRUTH]", fillcolor="#4CAF50", fontcolor=white];
    launchpad [label="astro-launchpad\n(Next.js 15)", fillcolor="#2196F3", fontcolor=white];
    swap [label="astro-swap\n(DEX)", fillcolor="#FF9800", fontcolor=white];

    launchpad_web [label="apps/web\n(Frontend)", fillcolor="#64B5F6"];
    launchpad_api [label="api-gateway-v2\n(GraphQL)", fillcolor="#64B5F6"];
    launchpad_indexer [label="indexer\n(Events)", fillcolor="#64B5F6"];
    launchpad_contracts [label="contracts/*\n(Rust)", fillcolor="#64B5F6"];

    swap_frontend [label="frontend\n(Vite)", fillcolor="#FFB74D"];
    swap_sdk [label="sdk\n(TypeScript)", fillcolor="#FFB74D"];
    swap_contracts [label="contracts/*\n(Rust)", fillcolor="#FFB74D"];

    // Dependencies
    core -> launchpad [label="v1.5.0", color="#4CAF50"];
    core -> swap [label="v1.5.0", color="#4CAF50"];

    // Launchpad internal
    launchpad -> launchpad_web;
    launchpad -> launchpad_api;
    launchpad -> launchpad_indexer;
    launchpad -> launchpad_contracts;
    core -> launchpad_contracts [label="shared math", style=dashed];

    // Swap internal
    swap -> swap_frontend;
    swap -> swap_sdk;
    swap -> swap_contracts;
    core -> swap_contracts [label="shared math", style=dashed];

    // Cross-repo integration
    launchpad_contracts -> swap_contracts [label="graduation\nflow", color="#FF5722", style=dashed];

    // Legend
    subgraph cluster_legend {
        label="Legend";
        style=filled;
        fillcolor=lightyellow;

        legend1 [label="Source of Truth", fillcolor="#4CAF50", fontcolor=white];
        legend2 [label="Consumer Repo", fillcolor="#2196F3", fontcolor=white];
        legend3 [label="Solid = Direct Dep", shape=plaintext];
        legend4 [label="Dashed = Shared Code", shape=plaintext];
    }
}
EOF

# Generate PNG
dot -Tpng /tmp/astro-deps.dot -o docs/dependency-graph.png

# Generate SVG (better for web)
dot -Tsvg /tmp/astro-deps.dot -o docs/dependency-graph.svg

# Generate PDF
dot -Tpdf /tmp/astro-deps.dot -o docs/dependency-graph.pdf

echo -e "${GREEN}✓ Dependency graphs generated:${RESET}"
echo -e "  PNG: ${CYAN}docs/dependency-graph.png${RESET}"
echo -e "  SVG: ${CYAN}docs/dependency-graph.svg${RESET}"
echo -e "  PDF: ${CYAN}docs/dependency-graph.pdf${RESET}"

# Optionally open the image
if [[ "$OSTYPE" == "darwin"* ]]; then
    echo -e "${YELLOW}Opening graph...${RESET}"
    open docs/dependency-graph.png
fi
