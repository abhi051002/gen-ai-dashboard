# Chart AI Dashboard (Frontend)

The frontend provides a real-time chat interface to interact with your data and generate high-quality visualizations instantly using LLMs.

---

## 🔥 Features

- **Natural Language Chat**: Directly ask questions to your data (e.g., "Show loyalty points by customer").
- **Interactive Visualizations**: High-performance charts (Bar, Line, Pie, Doughnut) powered by **Chart.js**.
- **Dynamic Theme System**: Sleek glassmorphism and ambient glow for both dark and light modes.
- **Model Selection**: Switch between multiple Ollama models (GPT-OSS, DeepSeek, Qwen) in real-time.
- **Live SQL View**: Every generated chart allows users to view and copy the underlying SQL.

---

## 🛠️ Tech Stack

- **Framework**: React 19.2 (Vite)
- **Styling**: Tailwind CSS 4.2.1
- **Charting**: Chart.js 4.5.1 & react-chartjs-2 5.3.1
- **API Communication**: Axios 1.13.6

---

## 🚀 Getting Started

1. **Install Dependencies**
   ```bash
   npm install
   ```
2. **Launch Dev Server**
   ```bash
   npm run dev
   ```
3. **Build for Production**
   ```bash
   npm run build
   ```

---

## 📁 Key Components

| Component | Description |
|---|---|
| `App.jsx` | Main application entry point & layout. |
| `ChatPage.jsx` | Full-screen chat interface & AI orchestration. |
| `ChartCard.jsx` | Unified container for charts, SQL labels, and type switchers. |
| `LoadingSkeleton.jsx` | Polished loading animation while waiting for AI responses. |
| `api.js` | Axios-based service for backend communication. |

---

## 🎨 UI & UX Design

- **Font**: Inter (Google Fonts)
- **Ambient Glow**: Radial gradients for a state-of-the-art interactive feel.
- **Micro-Animations**: Fade-in-up transitions for messages and charts.
- **Responsive**: Fully optimized for mobile and small viewport usage.

---

## 🌏 API Configuration

Base URL for all requests is proxying (or direct) via `/api/ai`. Configure Vite proxy in `vite.config.js` if necessary for local development.
