"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface GradientTextProps {
  children: React.ReactNode;
  className?: string;
  colors?: string[];
  animationSpeed?: number;
  showBorder?: boolean;
}

export default function GradientText({
  children,
  className,
  colors = ["#2563EB", "#9333ea", "#2563EB"], // Trust Blue -> Purple -> Trust Blue
  animationSpeed = 8,
  showBorder = false,
}: GradientTextProps) {
  const gradientStyle = {
    backgroundImage: `linear-gradient(to right, ${colors.join(", ")})`,
    backgroundSize: "200% auto",
  };

  return (
    <div className={cn("relative mx-auto flex max-w-fit flex-row items-center justify-center rounded-[1.25rem] font-medium backdrop-blur transition-shadow duration-500 overflow-hidden cursor-default", className)}>
      {showBorder && (
          <div
            className="absolute inset-0 bg-cover z-0 pointer-events-none animate-gradient"
            style={{
                ...gradientStyle,
                backgroundSize: "300% 100%",
            }}
          >
            <div
                className="absolute inset-0 bg-black rounded-[1.25rem] z-[-1]"
                style={{
                    width: "calc(100% - 2px)",
                    height: "calc(100% - 2px)",
                    left: "50%",
                    top: "50%",
                    transform: "translate(-50%, -50%)",
                }}
            ></div>
          </div>
      )}
      
      <motion.div
        className="inline-block relative z-2 text-transparent bg-clip-text"
        style={gradientStyle}
        animate={{
          backgroundPosition: ["0% center", "200% center"],
        }}
        transition={{
          duration: animationSpeed,
          ease: "linear",
          repeat: Infinity,
        }}
      >
        {children}
      </motion.div>
    </div>
  );
}
