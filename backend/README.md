# GenAI Backend API Service

This is the Node.js backend for the GenAI platform. It manages communication between the database, the LLM, and the frontend client.

---

## 🛠️ Main Components
- **Framework**: Express.js
- **Query Builder**: Knex.js (MySQL)
- **AI Client**: Ollama Cloud API
- **Live Server**: Nodemon (for development)

---

## 🚀 Installation & Usage

1. **Install Dependencies**
   ```bash
   npm install
   ```
2. **Setup Environment**
   Create a `.env` file in the root directory (use `.env.example` as a template).
   ```env
   PORT=3000
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_password
   DB_NAME=genai_db
   OLLAMA_API_KEY=your_key
   ```
3. **Database Setup**
   Ensure your MySQL server is running and the database is created.
4. **Run Server**
   ```bash
   npm run start  # Runs with nodemon
   node index.js  # Direct execution
   ```

---

## 📡 API Endpoints

### `GET /api/ai/models`
Returns a curated list of supported Ollama models (e.g., GPT-OSS 20B, DeepSeek V3.1).

### `POST /api/ai/query`
Executes a natural language question against the database.
- **Request Body**: `{ "question": "...", "model": "..." }`
- **Response**: `{ success, question, generated_sql, total, data }`

### `POST /api/ai/chart`
Provides both query execution and a suggested Chart.js-ready configuration.
- **Request Body**: `{ "question": "...", "model": "..." }`
- **Response**: `{ success, question, generated_sql, total, mapping, chart }`

---

## 🛡️ Security Features
- **SQL Sanitization**: All generated SQL is scanned for destructive commands (e.g., DROP, TRUNCATE, DELETE, ALTER).
- **Execution Limit**: SELECT queries are capped at 100 results by default to maintain performance.
- **Environment Driven**: Sensitive keys are entirely managed through `.env`.

---

## 📁 Repository Map (Backend)

| Path | Purpose |
|---|---|
| `/src/controllers` | AI & SQL orchestration logic |
| `/src/database` | Database connection & Knex configuration |
| `/src/routes` | API endpoint definitions |
| `/src/utils` | Chart mapping & helper functions |
| `schema.json` | Minified schema representation for AI context |
