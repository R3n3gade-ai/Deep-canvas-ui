"use client"

type SandboxPreviewProps = {
  url: string
}

export default function SandboxPreview({ url }: SandboxPreviewProps) {
  return (
    <iframe
      src={url}
      title="Sandbox Preview"
      sandbox="allow-scripts allow-same-origin"
      width="100%"
      height="100%"
      className="border-0 bg-background"
    />
  )
}
