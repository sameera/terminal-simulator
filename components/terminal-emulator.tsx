"use client"

import { useState, useEffect, useRef, useCallback } from "react"

interface TerminalLine {
  type: "prompt" | "output"
  content: string
  prompt?: string
}

interface ParsedCommand {
  type: "wait" | "type" | "output" | "shimmer" | "prompt-change" | "clear"
  content?: string
  duration?: number
  prompt?: string
}

interface TerminalEmulatorProps {
  script: string
  onExit: () => void
  defaultPrompt?: string
  centerVertical?: boolean
}

function parseScript(script: string, defaultPrompt: string): ParsedCommand[] {
  const lines = script.split("\n")
  const commands: ParsedCommand[] = []
  let currentPrompt = defaultPrompt

  for (const line of lines) {
    const trimmed = line.trim()
    if (!trimmed && line !== "") continue

    // [clear]
    if (trimmed === "[clear]") {
      commands.push({ type: "clear" })
      continue
    }

    // [prompt:new-prompt]
    const promptMatch = trimmed.match(/^\[prompt:(.+)\]$/)
    if (promptMatch) {
      currentPrompt = promptMatch[1]
      commands.push({ type: "prompt-change", prompt: currentPrompt })
      continue
    }

    // [wait:ms]
    const waitMatch = trimmed.match(/^\[wait:(\d+)\]$/)
    if (waitMatch) {
      commands.push({ type: "wait", duration: parseInt(waitMatch[1], 10) })
      continue
    }

    // [shimmer:text:ms]
    const shimmerMatch = trimmed.match(/^\[shimmer:(.+):(\d+)\]$/)
    if (shimmerMatch) {
      commands.push({
        type: "shimmer",
        content: shimmerMatch[1],
        duration: parseInt(shimmerMatch[2], 10),
      })
      continue
    }

    // $ command
    if (trimmed.startsWith("$")) {
      const commandText = trimmed.slice(1).trim()
      commands.push({
        type: "type",
        content: commandText,
        prompt: currentPrompt,
      })
      continue
    }

    // Default: Output
    commands.push({
      type: "output",
      content: line,
    })
  }

  return commands
}

export function TerminalEmulator({ 
  script, 
  onExit, 
  defaultPrompt = "$",
  centerVertical = false 
}: TerminalEmulatorProps) {
  const [displayedLines, setDisplayedLines] = useState<TerminalLine[]>([])
  const [currentTyping, setCurrentTyping] = useState("")
  const [currentPrompt, setCurrentPrompt] = useState(defaultPrompt)
  const [showCursor, setShowCursor] = useState(true)
  const [isTyping, setIsTyping] = useState(false)
  const [isExecuting, setIsExecuting] = useState(false)
  const [shimmerText, setShimmerText] = useState<string | null>(null)
  const [isComplete, setIsComplete] = useState(false)
  const terminalRef = useRef<HTMLDivElement>(null)

  // Cursor blink effect
  useEffect(() => {
    const interval = setInterval(() => {
      setShowCursor((prev) => !prev)
    }, 530)
    return () => clearInterval(interval)
  }, [])

  // Auto-scroll to bottom
  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight
    }
  }, [displayedLines, currentTyping, shimmerText, isExecuting])

  useEffect(() => {
    let isCancelled = false
    const sleep = (ms: number) => new Promise(resolve => setTimeout(() => {
      if (!isCancelled) resolve(true)
    }, ms))

    const run = async () => {
      // Reset state for a fresh run
      setDisplayedLines([])
      setCurrentTyping("")
      setIsComplete(false)
      setShimmerText(null)
      setIsExecuting(false)
      setIsTyping(false)

      const commands = parseScript(script, defaultPrompt)
      let prompt = defaultPrompt
      setCurrentPrompt(prompt)

      for (let i = 0; i < commands.length; i++) {
        if (isCancelled) return
        const cmd = commands[i]

        switch (cmd.type) {
          case "prompt-change":
            prompt = cmd.prompt || "$"
            setCurrentPrompt(prompt)
            break

          case "clear":
            setDisplayedLines([])
            break

          case "type":
            setIsExecuting(true)
            setIsTyping(true)
            setCurrentPrompt(cmd.prompt || prompt)
            setCurrentTyping("")

            const text = cmd.content || ""
            for (let charIdx = 0; charIdx <= text.length; charIdx++) {
              if (isCancelled) return
              setCurrentTyping(text.slice(0, charIdx))
              await sleep(50 + Math.random() * 100)
            }

            if (!isCancelled) {
              setDisplayedLines(prev => [...prev, { type: "prompt", content: text, prompt: cmd.prompt || prompt }])
              setCurrentTyping("")
              setIsTyping(false)
            }
            break

          case "output":
            setDisplayedLines(prev => [...prev, { type: "output", content: cmd.content || "" }])
            await sleep(50)
            break

          case "shimmer":
            setShimmerText(cmd.content || "")
            await sleep(cmd.duration || 2000)
            if (!isCancelled) {
              setDisplayedLines(prev => [...prev, { type: "output", content: cmd.content || "" }])
              setShimmerText(null)
            }
            break

          case "wait":
            await sleep(cmd.duration || 0)
            break
        }

        // Determine if we should return to the prompt
        const nextCmd = commands[i + 1]
        if (!isCancelled && (!nextCmd || nextCmd.type === "type" || nextCmd.type === "prompt-change" || nextCmd.type === "clear" || nextCmd.type === "wait")) {
          setIsExecuting(false)
        }
      }

      if (!isCancelled) {
        setIsComplete(true)
      }
    }

    run()

    return () => {
      isCancelled = true
    }
  }, [script, defaultPrompt])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onExit()
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [onExit])

  return (
    <div
      className={`fixed inset-0 bg-black p-4 md:p-8 overflow-hidden cursor-text flex flex-col ${
        centerVertical ? "justify-center" : ""
      }`}
      onClick={() => terminalRef.current?.focus()}
    >
      <div
        ref={terminalRef}
        className={`font-mono text-base md:text-lg leading-relaxed focus:outline-none ${
          centerVertical ? "max-h-full overflow-y-auto" : "h-full overflow-y-auto"
        }`}
        tabIndex={0}
      >
        {/* History */}
        {displayedLines.map((line, index) => (
          <div key={index} className="min-h-[1.5em]">
            {line.type === "prompt" ? (
              <div className="flex">
                <span className="terminal-prompt">{line.prompt}</span>
                <span className="terminal-text">{line.content}</span>
              </div>
            ) : (
              <span className="terminal-text">{line.content}</span>
            )}
          </div>
        ))}

        {/* Active Shimmer */}
        {shimmerText && (
          <div className="min-h-[1.5em]">
            <span className="terminal-shimmer">{shimmerText}</span>
          </div>
        )}

        {/* Active Line (Prompt + typing/cursor) */}
        {!shimmerText && (!isExecuting || isTyping || isComplete) && (
          <div className="min-h-[1.5em] flex">
            <span className="terminal-prompt">{currentPrompt}</span>
            <span className="terminal-text">{currentTyping}</span>
            <span
              className={`terminal-cursor ${showCursor ? "opacity-100" : "opacity-0"}`}
            >
              █
            </span>
          </div>
        )}
      </div>

      <div className="fixed bottom-4 right-4 text-gray-600 text-sm font-mono">
        Press ESC to exit
      </div>
    </div>
  )
}
