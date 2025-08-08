"use client"

import { useState } from "react"
import LeftPanel from "@/components/chat/left-panel"
import ChatArea from "@/components/chat/chat-area"
import RightPanel from "@/components/chat/right-panel"
import SandboxPanel from "@/components/sandbox/sandbox-panel"

export default function Home() {
  const [isLeftPanelOpen, setIsLeftPanelOpen] = useState(true)
  const [isRightPanelOpen, setIsRightPanelOpen] = useState(true)
  const [isSandboxPanelOpen, setIsSandboxPanelOpen] = useState(false)
  const [currentSandboxId, setCurrentSandboxId] = useState<string | null>(null)

  const toggleLeftPanel = () => setIsLeftPanelOpen(!isLeftPanelOpen)
  const toggleRightPanel = () => setIsRightPanelOpen(!isRightPanelOpen)

  const toggleSandboxPanel = () => {
    setIsSandboxPanelOpen(!isSandboxPanelOpen)
    if (!isSandboxPanelOpen) {
      setIsRightPanelOpen(true)
    }
  }

  const handleNewSandbox = (sandboxId: string) => {
    setCurrentSandboxId(sandboxId)
    if (!isSandboxPanelOpen) {
      setIsSandboxPanelOpen(true)
    }
    if (!isRightPanelOpen) {
      setIsRightPanelOpen(true)
    }
  }

  return (
    <main className="flex h-screen bg-background text-foreground">
      <LeftPanel togglePanel={toggleLeftPanel} />
      <ChatArea
        isLeftPanelOpen={isLeftPanelOpen}
        toggleLeftPanel={toggleLeftPanel}
        isRightPanelOpen={isRightPanelOpen}
        toggleRightPanel={toggleRightPanel}
        isSandboxPanelOpen={isSandboxPanelOpen}
        toggleSandboxPanel={toggleSandboxPanel}
        onNewSandbox={handleNewSandbox}
      />
      {isRightPanelOpen &&
        (isSandboxPanelOpen ? (
          <SandboxPanel togglePanel={toggleRightPanel} sandboxId={currentSandboxId} />
        ) : (
          <RightPanel togglePanel={toggleRightPanel} />
        ))}
    </main>
  )
}
