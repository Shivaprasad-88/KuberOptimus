# KubeOptimus - Kubernetes Resource Optimizer

A professional tool for analyzing Kubernetes workload metrics and suggesting optimal resource configurations using local heuristic analysis.

## Features

- **Local Heuristic Analysis**: Analyzes CPU/Memory usage (Avg, Max, P95) using standard Kubernetes best-practice algorithms.
- **Privacy First**: Works entirely offline. No data is sent to external APIs.
- **Resource Suggestions**: Provides optimal CPU/Memory requests and limits.
- **Scaling Decisions**: Recommends whether to scale pods up or down.
- **YAML Generation**: Generates Kubernetes manifests (HPA/Deployment) for easy application.
- **Technical Dashboard**: A polished, information-dense UI built with React and Tailwind CSS.

## Getting Started in VS Code

### 1. Prerequisites

- [Node.js](https://nodejs.org/) (v18 or later recommended)
- [npm](https://www.npmjs.com/) (comes with Node.js)

### 2. Installation

1. Open the project folder in VS Code.
2. Open the integrated terminal (`Ctrl+` ` or `Cmd+` `).
3. Install the dependencies:
   ```bash
   npm install
   ```

### 3. Running the App

1. Start the development server:
   ```bash
   npm run dev
   ```
2. Open your browser and navigate to `http://localhost:3000`.

## Project Structure

- `src/App.tsx`: Main application dashboard.
- `src/services/optimizerService.ts`: Local heuristic optimization logic.
- `src/components/ui/`: Reusable UI components (shadcn/ui).
- `src/index.css`: Global styles and Tailwind configuration.

## Technologies Used

- **React 19**: Frontend framework.
- **Vite**: Build tool and dev server.
- **Tailwind CSS 4**: Styling.
- **Expert Heuristic Engine**: Local rule-based optimization logic.
- **shadcn/ui**: Component library.
- **motion/react**: Animations.
- **Lucide React**: Icons.
