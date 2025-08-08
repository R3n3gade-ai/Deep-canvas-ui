import { NextResponse } from "next/server"
import type { SandboxState } from "@/lib/types"

// This is a mock API route to simulate fetching the state of a sandbox.
// In a real application, this would use the E2B SDK to get live information.
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const sandboxId = searchParams.get("id")

  if (!sandboxId) {
    return NextResponse.json({ error: "Sandbox ID is required" }, { status: 400 })
  }

  // This is all mock data. A real implementation would fetch this from the live sandbox.
  const mockState: SandboxState = {
    sandboxId,
    status: "running",
    // In a real E2B integration, this would be a secure proxy URL to the running app.
    // For this demo, we use a data URL to show a simple "Hello World".
    previewUrl: `data:text/html,
      <body style="background-color: #111; color: #eee; display: flex; justify-content: center; align-items: center; height: 100vh; font-family: sans-serif;">
        <h1>Login Form Preview</h1>
        <p>Live preview from sandbox ${sandboxId}</p>
      </body>
    `,
    terminalOutput: [
      "npm create vite@latest my-react-app -- --template react",
      "cd my-react-app",
      "npm install",
      "npm run dev",
      "VITE v5.3.1  ready in 320 ms",
      "➜  Local:   http://localhost:5173/",
      "➜  Network: use --host to expose",
    ],
    fileSystem: [
      {
        id: "1",
        name: "src",
        type: "directory",
        children: [
          { id: "2", name: "App.css", type: "file", content: "/* CSS for App component */" },
          {
            id: "3",
            name: "App.jsx",
            type: "file",
            content: "import './App.css';\n\nfunction App() { return <h1>Hello World</h1>; }\n\nexport default App;",
          },
          {
            id: "4",
            name: "main.jsx",
            type: "file",
            content:
              "import React from 'react';\nimport ReactDOM from 'react-dom/client';\nimport App from './App.jsx';\n\nReactDOM.createRoot(document.getElementById('root')).render(<App />);",
          },
        ],
      },
      { id: "5", name: "package.json", type: "file", content: '{ "name": "my-react-app", "version": "1.0.0" }' },
      {
        id: "6",
        name: "index.html",
        type: "file",
        content:
          '<!doctype html><html><body><div id="root"></div><script type="module" src="/src/main.jsx"></script></body></html>',
      },
    ],
  }

  return NextResponse.json(mockState)
}
