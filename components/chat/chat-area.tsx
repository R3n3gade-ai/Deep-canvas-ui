"use client"

import type React from "react"
import { useState, useEffect, useRef } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
  Star,
  Paperclip,
  Settings,
  Mic,
  Camera,
  Send,
  PanelRightOpen,
  PanelLeftOpen,
  PanelRightClose,
  LoaderCircle,
  ScreenShare,
  X,
} from "lucide-react"
import ChatMessage from "./chat-message"
import type { ChatMessage as ChatMessageType } from "@/lib/types"
import { ThemeToggle } from "../theme-toggle"
import ThemeAwareLogo from "../theme-aware-logo"
import { cn } from "@/lib/utils"

type ChatAreaProps = {
  isLeftPanelOpen: boolean
  toggleLeftPanel: () => void
  isRightPanelOpen: boolean
  toggleRightPanel: () => void
  isSandboxPanelOpen: boolean
  toggleSandboxPanel: () => void
  onNewSandbox: (sandboxId: string) => void
}

export default function ChatArea({
  isLeftPanelOpen,
  toggleLeftPanel,
  isRightPanelOpen,
  toggleRightPanel,
  isSandboxPanelOpen,
  toggleSandboxPanel,
  onNewSandbox,
}: ChatAreaProps) {
  const [prompt, setPrompt] = useState("")
  const [messages, setMessages] = useState<ChatMessageType[]>([
    {
      id: "initial-message",
      sender: "ai",
      text: "Hello! I am Metatron. Ask me to 'create a login form' to see the agent sandbox in action.",
      timestamp: Date.now(),
    },
  ])
  const [isTyping, setIsTyping] = useState(false)
  const chatContainerRef = useRef<HTMLDivElement>(null)

  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null)
  const [screenStream, setScreenStream] = useState<MediaStream | null>(null)
  const cameraPreviewRef = useRef<HTMLVideoElement>(null)
  const screenPreviewRef = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight
    }
  }, [messages])

  const stopStream = (stream: MediaStream | null, setter: (stream: MediaStream | null) => void) => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop())
      setter(null)
    }
  }

  const handleCameraToggle = async () => {
    if (cameraStream) {
      stopStream(cameraStream, setCameraStream)
    } else {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true })
        setCameraStream(stream)
      } catch (err) {
        console.error("Error accessing camera:", err)
      }
    }
  }

  const handleScreenShareToggle = async () => {
    if (screenStream) {
      stopStream(screenStream, setScreenStream)
    } else {
      try {
        const stream = await navigator.mediaDevices.getDisplayMedia({ video: { cursor: "always" }, audio: false })
        stream.getVideoTracks()[0].addEventListener("ended", () => {
          setScreenStream(null)
        })
        setScreenStream(stream)
      } catch (err) {
        console.error("Error accessing screen share:", err)
      }
    }
  }

  useEffect(() => {
    if (cameraPreviewRef.current && cameraStream) {
      cameraPreviewRef.current.srcObject = cameraStream
    }
  }, [cameraStream])

  useEffect(() => {
    if (screenPreviewRef.current && screenStream) {
      screenPreviewRef.current.srcObject = screenStream
    }
  }, [screenStream])

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!prompt.trim() || isTyping) return

    const userMessage: ChatMessageType = {
      id: crypto.randomUUID(),
      sender: "user",
      text: prompt,
      timestamp: Date.now(),
    }
    setMessages((prev) => [...prev, userMessage])
    const currentPrompt = prompt
    setPrompt("")
    setIsTyping(true)

    try {
      if (currentPrompt.toLowerCase().includes("login form")) {
        const response = await fetch("/api/e2b/run", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ prompt: currentPrompt }),
        })
        if (!response.ok) throw new Error("Failed to create sandbox")

        const { sandboxId } = await response.json()

        const aiMessage: ChatMessageType = {
          id: crypto.randomUUID(),
          sender: "ai",
          text: `Okay, I've created a sandbox (ID: ${sandboxId}) for your request: "${currentPrompt}". You can see my work in the Sandbox panel.`,
          timestamp: Date.now(),
        }
        setMessages((prev) => [...prev, aiMessage])
        onNewSandbox(sandboxId)
      } else {
        const aiMessage: ChatMessageType = {
          id: crypto.randomUUID(),
          sender: "ai",
          text: `I can help with that, but to see the sandbox, try asking me to "create a login form".`,
          timestamp: Date.now(),
        }
        setMessages((prev) => [...prev, aiMessage])
      }
    } catch (error) {
      console.error(error)
      const aiMessage: ChatMessageType = {
        id: crypto.randomUUID(),
        sender: "ai",
        text: "Sorry, I encountered an error trying to set up the environment. Please try again.",
        timestamp: Date.now(),
      }
      setMessages((prev) => [...prev, aiMessage])
    } finally {
      setIsTyping(false)
    }
  }

  return (
    <div className="flex-1 flex flex-col bg-background">
      <header className="h-14 border-b flex items-center justify-between px-4">
        <div className="w-48 flex justify-start">
          {!isLeftPanelOpen && (
            <Button variant="ghost" size="icon" onClick={toggleLeftPanel} className="text-muted-foreground">
              <PanelLeftOpen className="w-5 h-5" />
            </Button>
          )}
        </div>
        <div className="flex-1 flex justify-center">
          <ThemeAwareLogo />
        </div>
        <div className="w-48 flex justify-end">
          <ThemeToggle />
          {!isRightPanelOpen && (
            <Button variant="ghost" size="icon" onClick={toggleRightPanel} className="text-muted-foreground ml-2">
              <PanelRightOpen className="w-5 h-5" />
            </Button>
          )}
        </div>
      </header>
      <div ref={chatContainerRef} className="flex-1 overflow-y-auto p-6 space-y-6">
        {messages.map((msg) => (
          <ChatMessage key={msg.id} sender={msg.sender} text={msg.text} />
        ))}
        {isTyping && (
          <div className="flex justify-start">
            <div className="max-w-xl px-4 py-2.5 rounded-2xl bg-secondary text-muted-foreground rounded-bl-none flex items-center">
              <LoaderCircle className="w-5 h-5 animate-spin" />
            </div>
          </div>
        )}
      </div>
      <div className="p-4 border-t bg-card">
        <div className="flex gap-2 pb-2">
          {cameraStream && (
            <div className="relative w-40 h-28 bg-black rounded-lg">
              <video ref={cameraPreviewRef} autoPlay muted className="w-full h-full object-cover rounded-md" />
              <Button
                variant="destructive"
                size="icon"
                className="absolute top-1 right-1 h-6 w-6"
                onClick={handleCameraToggle}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          )}
          {screenStream && (
            <div className="relative w-40 h-28 bg-black rounded-lg">
              <video ref={screenPreviewRef} autoPlay muted className="w-full h-full object-contain rounded-md" />
              <Button
                variant="destructive"
                size="icon"
                className="absolute top-1 right-1 h-6 w-6"
                onClick={handleScreenShareToggle}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          )}
        </div>
        <form onSubmit={handleSendMessage} className="bg-secondary p-3 rounded-lg">
          <div className="relative">
            <Input
              placeholder="Enter your prompt"
              className="bg-transparent border-none focus-visible:ring-0 focus-visible:ring-offset-0 text-foreground placeholder:text-muted-foreground w-full pr-24"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              disabled={isTyping}
            />
            <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center space-x-2">
              <Button
                type="submit"
                variant="ghost"
                size="icon"
                className="text-muted-foreground hover:text-foreground"
                disabled={isTyping || !prompt.trim()}
              >
                {isTyping ? <LoaderCircle className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="bg-accent-primary text-primary-foreground hover:bg-accent-secondary"
                onClick={toggleSandboxPanel}
              >
                {isSandboxPanelOpen ? <PanelRightClose className="w-5 h-5" /> : <PanelRightOpen className="w-5 h-5" />}
              </Button>
            </div>
          </div>
          <div className="flex items-center justify-between mt-3 pt-3 border-t">
            <div className="flex items-center space-x-2">
              <Button type="button" variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground">
                <Star className="w-5 h-5" />
              </Button>
              <Button type="button" variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground">
                <Paperclip className="w-5 h-5" />
              </Button>
              <Button type="button" variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground">
                <Settings className="w-5 h-5" />
              </Button>
              <Button type="button" variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground">
                <Mic className="w-5 h-5" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={handleCameraToggle}
                className={cn(
                  "text-muted-foreground hover:text-foreground",
                  cameraStream && "text-accent-primary hover:text-accent-primary/80",
                )}
              >
                <Camera className="w-5 h-5" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={handleScreenShareToggle}
                className={cn(
                  "text-muted-foreground hover:text-foreground",
                  screenStream && "text-accent-primary hover:text-accent-primary/80",
                )}
              >
                <ScreenShare className="w-5 h-5" />
              </Button>
            </div>
            <div className="w-48" />
          </div>
        </form>
      </div>
    </div>
  )
}
