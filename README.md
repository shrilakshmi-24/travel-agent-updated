# Travel AI Agent

A full-stack AI travel planner using React, Node.js, and Google Gemini.

## Setup

1.  **Server**:
    ```bash
    cd server
    npm install
    cp .env.example .env # (Or just edit .env)
    # Add your GEMINI_API_KEY in .env
    npm start
    ```
    Server runs on `http://localhost:5000`.

2.  **Client**:
    ```bash
    cd client
    npm install
    npm run dev
    ```
    Client runs on `http://localhost:5173`.

## Features
- AI Chat Interface
- Specialized System Instruction for Travel Planning
- Markdown Rendering
- Persisted Context during session
