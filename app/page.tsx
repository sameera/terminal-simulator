"use client"

import { useState } from "react"
import { TerminalEmulator } from "@/components/terminal-emulator"
import { Button } from "@/components/ui/button"
import { Play, Terminal, Info, Settings } from "lucide-react"

const exampleScript = `[prompt:visitor@portfolio:~$ ]
$ whoami
I am a Full Stack Developer passionate about building interactive UIs.

[wait:500]
$ ls -F projects/
[shimmer:Scanning directory...:800]
terminal-emulator/  quantum-engine/  ai-dashboard/

[wait:800]
$ cat projects/terminal-emulator/README.md
# Terminal Emulator
A React-based terminal component that supports scripted animations.

[wait:1500]
[clear]
[prompt:visitor@portfolio:~/projects$ ]`

const defaultPrompts = ["$", ">", "#", "%", ">>>", "->"]

export default function Home() {
  const [script, setScript] = useState(exampleScript)
  const [isEmulating, setIsEmulating] = useState(false)
  const [promptChar, setPromptChar] = useState("$")
  const [hidePrompt, setHidePrompt] = useState(false)
  const [customPrompt, setCustomPrompt] = useState("")
  const [centerVertical, setCenterVertical] = useState(false)

  const handleEmulate = () => {
    if (script.trim()) {
      setIsEmulating(true)
    }
  }

  const handleExit = () => {
    setIsEmulating(false)
  }

  const effectivePrompt = hidePrompt ? "" : (customPrompt || promptChar)

  if (isEmulating) {
    return <TerminalEmulator script={script} onExit={handleExit} defaultPrompt={effectivePrompt} centerVertical={centerVertical} />
  }

  return (
    <main className="min-h-screen bg-zinc-950 text-white p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <div className="p-2 bg-emerald-500/20 rounded-lg">
            <Terminal className="w-8 h-8 text-emerald-400" />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-white">
              Terminal Emulator
            </h1>
            <p className="text-zinc-400 text-sm md:text-base">
              Create realistic terminal animations for your videos
            </p>
          </div>
        </div>

        {/* Script syntax guide */}
        <div className="mb-6 p-4 bg-zinc-900 border border-zinc-800 rounded-lg">
          <div className="flex items-center gap-2 mb-3 text-emerald-400">
            <Info className="w-4 h-4" />
            <span className="font-semibold text-sm">Script Syntax</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
            <div className="space-y-2">
              <div className="flex gap-2">
                <code className="text-emerald-400 font-mono">{"$ command"}</code>
                <span className="text-zinc-400">Type command with animation</span>
              </div>
              <div className="flex gap-2">
                <code className="text-emerald-400 font-mono">{"[wait:1000]"}</code>
                <span className="text-zinc-400">Wait 1 second</span>
              </div>
              <div className="flex gap-2">
                <code className="text-emerald-400 font-mono">{"[clear]"}</code>
                <span className="text-zinc-400">Clear terminal history</span>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex gap-2">
                <code className="text-emerald-400 font-mono">{"[shimmer:text:2000]"}</code>
                <span className="text-zinc-400">Shimmer effect for 2s</span>
              </div>
              <div className="flex gap-2">
                <code className="text-emerald-400 font-mono">{"[prompt:user$ ]"}</code>
                <span className="text-zinc-400">Change prompt string</span>
              </div>
              <div className="flex gap-2">
                <code className="text-emerald-400 font-mono">{"text"}</code>
                <span className="text-zinc-400">Immediate output line</span>
              </div>
            </div>
          </div>
        </div>

        {/* Settings */}
        <div className="mb-6 p-4 bg-zinc-900 border border-zinc-800 rounded-lg">
          <div className="flex items-center gap-2 mb-4 text-emerald-400">
            <Settings className="w-4 h-4" />
            <span className="font-semibold text-sm">Settings</span>
          </div>
          
          <div className="space-y-4">
            {/* Hide prompt toggle */}
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="hidePrompt"
                checked={hidePrompt}
                onChange={(e) => setHidePrompt(e.target.checked)}
                className="w-4 h-4 rounded border-zinc-600 bg-zinc-800 text-emerald-500 focus:ring-emerald-500 focus:ring-offset-0"
              />
              <label htmlFor="hidePrompt" className="text-sm text-zinc-300">
                Hide prompt character entirely
              </label>
            </div>

            {/* Center vertically toggle */}
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="centerVertical"
                checked={centerVertical}
                onChange={(e) => setCenterVertical(e.target.checked)}
                className="w-4 h-4 rounded border-zinc-600 bg-zinc-800 text-emerald-500 focus:ring-emerald-500 focus:ring-offset-0"
              />
              <label htmlFor="centerVertical" className="text-sm text-zinc-300">
                Center terminal vertically
              </label>
            </div>

            {/* Prompt selection */}
            {!hidePrompt && (
              <div className="space-y-3">
                <label className="block text-sm text-zinc-300">
                  Default prompt character
                </label>
                <div className="flex flex-wrap gap-2">
                  {defaultPrompts.map((p) => (
                    <button
                      key={p}
                      onClick={() => {
                        setPromptChar(p)
                        setCustomPrompt("")
                      }}
                      className={`px-3 py-1.5 font-mono text-sm rounded border transition-colors ${
                        promptChar === p && !customPrompt
                          ? "bg-emerald-600 border-emerald-500 text-white"
                          : "bg-zinc-800 border-zinc-700 text-zinc-300 hover:border-zinc-600"
                      }`}
                    >
                      {p.trim() || '(space)'}
                    </button>
                  ))}
                </div>
                
                {/* Custom prompt input */}
                <div className="flex items-center gap-2">
                  <span className="text-sm text-zinc-400">or custom:</span>
                  <input
                    type="text"
                    value={customPrompt}
                    onChange={(e) => setCustomPrompt(e.target.value)}
                    placeholder="e.g. user@host:~$ "
                    className="flex-1 max-w-xs px-3 py-1.5 bg-zinc-800 border border-zinc-700 rounded text-sm font-mono text-emerald-400 placeholder-zinc-600 focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500"
                  />
                </div>
                
                {/* Preview */}
                <div className="pt-2">
                  <span className="text-xs text-zinc-500">Preview: </span>
                  <span className="font-mono text-sm terminal-prompt">
                    {customPrompt || promptChar}
                  </span>
                  <span className="font-mono text-sm text-white">command</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Script input */}
        <div className="mb-6">
          <label
            htmlFor="script"
            className="block text-sm font-medium text-zinc-300 mb-2"
          >
            Enter your script
          </label>
          <textarea
            id="script"
            value={script}
            onChange={(e) => setScript(e.target.value)}
            className="w-full h-80 p-4 bg-black border border-zinc-700 rounded-lg font-mono text-sm text-emerald-400 placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 resize-none"
            placeholder={`$ command\nOutput text\n[wait:500]\n[shimmer:Loading...:1000]`}
            spellCheck={false}
          />
        </div>

        {/* Emulate button */}
        <Button
          onClick={handleEmulate}
          disabled={!script.trim()}
          className="w-full md:w-auto bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-6 px-8 text-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Play className="w-5 h-5 mr-2" />
          Start Emulation
        </Button>

        {/* Footer hint */}
        <p className="mt-4 text-zinc-500 text-sm">
          Press <kbd className="px-2 py-1 bg-zinc-800 rounded text-zinc-300">ESC</kbd> during emulation to exit
        </p>
      </div>
    </main>
  )
}
