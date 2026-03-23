# GenAI: Chat-to-Chart Visualization Platform

GenAI is a powerful full-stack application that leverages Large Language Models (LLMs) to transform natural language queries into interactive database charts and visualizations. Built with a modern tech stack (React, Node.js, and Ollama), it provides a seamless experience for data exploration.

---

## 🏗️ Project Architecture

GenAI is organized into two primary components:

### 1. [Backend](./backend) (Node.js & Express)
- **AI Integration**: Powered by **Ollama** for natural language to SQL generation and chart mapping.
- **Database**: Uses **MySQL** with **Knex.js** for query execution and schema management.
- **Schema Perception**: Automatically interprets your database structure to generate relevant queries.

### 2. [Frontend](./frontend) (React & Vite)
- **Dynamic Charts**: Powered by **Chart.js** and **react-chartjs-2**.
- **Modern UI**: Styled with **Tailwind CSS**, featuring dark/light theme support.
- **Responsive Experience**: Adaptive layout for both desktop and mobile usage.

---

## 🚀 Quick Start

### 📋 Prerequisites
- **Node.js**: v18+ (latest LTS recommended)
- **MySQL Server**: Running instance with appropriate database created.
- **Ollama Cloud API Key**: Required for AI-powered features.

### 🛠️ Installation & Setup

#### 1. Backend Setup
```bash
cd backend
npm install
# Copy the example environment file and add your keys
cp .env.example .env
# Start the server
npm run start
```

#### 2. Frontend Setup
```bash
cd frontend
npm install
# Start the development server
npm run dev
```

---

## ⚙️ Core Features

- **Natural Language Querying**: "Show me loyalty points by customer" automatically generates SQL and renders a chart.
- **Auto-Mapping**: The AI suggests the best chart type (Bar, Line, Pie, etc.) based on the data shape.
- **Manual Layout Switcher**: Users can manually switch between different chart types for the same data.
- **Dark/Light Themes**: Full UI support for both aesthetic preferences.
- **Safety Checks**: Automatic shielding against destructive SQL operations.

---

## 📁 Repository Structure

```
genai/
├── backend/            # Express server & AI logic
│   ├── src/
│   │   ├── controllers/# Business logic for AI & database
│   │   └── routes/     # API endpoint definitions
│   └── database/       # Migrations & database setup
└── frontend/           # React dashboard
    ├── src/
    │   ├── components/ # Chat, Charts, and UI components
    │   └── assets/     # Styles & images
```

---

## 📄 License
MIT License. Feel free to use and modify for your own projects!
