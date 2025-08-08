import { NextResponse } from "next/server"

// This is a mock API route to simulate creating an E2B sandbox.
// In a real application, this would use the E2B SDK.
export async function POST(request: Request) {
  const { prompt } = await request.json()

  // Generate a unique ID for the new sandbox session.
  const sandboxId = `sandbox_${crypto.randomUUID()}`

  console.log(`Simulating E2B sandbox creation for prompt: "${prompt}"`)
  console.log(`Generated Sandbox ID: ${sandboxId}`)

  // In a real scenario, you would use the E2B SDK here to start a sandbox.
  // e.g., const sandbox = await Sandbox.create({ template: 'react' });
  // The sandboxId would be sandbox.id

  return NextResponse.json({ sandboxId })
}
