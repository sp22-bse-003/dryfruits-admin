import { Sparkles } from "lucide-react"

interface LogoProps {
  className?: string
  iconSize?: number
  textSize?: string
  variant?: "light" | "dark"
}

export function Logo({ className = "", iconSize = 24, textSize = "text-xl", variant = "light" }: LogoProps) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      {/* Icon with gradient background */}
      <div className="relative">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 rounded-lg blur-sm opacity-75"></div>
        <div className="relative bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 p-1.5 rounded-lg shadow-lg">
          <Sparkles className="text-white" size={iconSize} strokeWidth={2.5} />
        </div>
      </div>
      
      {/* Text logo */}
      <div className="flex flex-col leading-none">
        <span className={`font-bold ${textSize} ${
          variant === "dark" 
            ? "text-white" 
            : "bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent"
        }`}>
          DryFruits
        </span>
        <span className={`text-[0.6em] font-semibold tracking-wider -mt-1 ${
          variant === "dark" ? "text-slate-400" : "text-slate-600"
        }`}>
          .PK
        </span>
      </div>
    </div>
  )
}
