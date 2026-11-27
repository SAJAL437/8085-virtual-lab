# 8085 Virtual Lab – Interactive 8085 Microprocessor Simulator

An interactive, web-based educational platform designed to understand and simulate the working of the Intel 8085 microprocessor.

## Project Overview

8085 Virtual Lab is a software-based microprocessor learning and simulation platform. It provides an interactive environment for exploring 8085 architecture, registers, flags, memory operations, arithmetic and logical instructions, and instruction execution.

The project combines a Python-based simulation backend with a modern React frontend to make microprocessor concepts easier to understand.

## Key Features

- **3D Architecture:** Interactive visualization of the 8085 microprocessor architecture.
- **Register Visualizer:** Explore and modify 8-bit registers and register pairs.
- **Flag Visualizer:** Understand Sign, Zero, Auxiliary Carry, Parity and Carry flags.
- **Arithmetic Simulator:** Simulate ADD, SUB, INR and DCR instructions.
- **Logical Simulator:** Simulate ANA, ORA, XRA, CMA and CMP instructions.
- **Instruction Explorer:** Load and execute supported 8085 machine instructions.
- **Memory Explorer:** View and modify memory locations.
- **Execution Visualizer:** Explore instruction execution and CPU state.
- **Learning Centre:** Learn important 8085 concepts through interactive quizzes.

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React 19 |
| Build Tool | Vite |
| Styling | Tailwind CSS |
| Animations | Framer Motion, GSAP |
| 3D Visualization | Three.js, React Three Fiber, Drei |
| Icons | Lucide React |
| Backend | Python, Flask |
| API Communication | REST API |
| Cross-Origin Support | Flask-CORS |

## Project Structure

```text
8085 Arithmetic Simulator/
│
├── backend/
│   ├── api.py
│   ├── cpu_engine.py
│   ├── arithmetic.py
│   ├── logical.py
│   ├── flags.py
│   ├── memory.py
│   ├── register_manager.py
│   ├── instruction_decoder.py
│   ├── fetch_cycle.py
│   ├── execution_cycle.py
│   └── program_runner.py
│
├── 8085-virtual-lab/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── dist/
│
└── README.md
```

## Installation and Setup

### Prerequisites

- Python 3.12+
- Node.js and npm
- Visual Studio Code

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd "8085 Arithmetic Simulator"
```

### 2. Setup Backend

```bash
cd backend
pip install Flask Flask-CORS
python api.py
```

Backend runs at:

`http://127.0.0.1:5000`

### 3. Setup Frontend

Open another terminal:

```bash
cd 8085-virtual-lab
npm install
npm run dev
```

Open the local URL displayed by Vite in your browser.

## Backend API

The Flask backend provides endpoints for:

- CPU session creation
- CPU state retrieval
- Register updates
- Program loading
- Single-step execution
- Program execution
- CPU reset
- Memory reading and writing
- Execution history
- Backend health checking

## Testing

The project has been tested for:

- Arithmetic and logical instruction execution
- Register and flag synchronization
- Memory read and write operations
- CPU reset functionality
- Invalid hexadecimal input handling
- Boundary value testing
- Backend connection and reconnection
- Mobile responsiveness
- Browser console errors
- Frontend production build

## Production Build

To generate the frontend production build:

```bash
cd 8085-virtual-lab
npm run build
```

The generated production files are stored in the `dist/` directory.

## Project Type

Educational Software Project – 8085 Microprocessor Simulation.

## Future Enhancements

- Support for additional 8085 instructions.
- Custom machine-code program editor.
- Enhanced execution-cycle visualization.
- Improved learning modules and quizzes.
- Online deployment and accessibility.

---

**8085 Virtual Lab**  
An interactive approach to learning microprocessor architecture and instruction execution.