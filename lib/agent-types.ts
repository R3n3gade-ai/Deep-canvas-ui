export type AgentConfig = {
  id: string
  name: string
  apiKey: string
  model: string
  prompt: string
  role: string
  tools: string[] // Array of tool IDs
}
