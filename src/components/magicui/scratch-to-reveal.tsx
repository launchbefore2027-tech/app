"use client";

import { cn } from "@/lib/utils";
import { motion, useAnimation } from "motion/react";
import React, { useEffect, useRef, useState } from "react";

interface ScratchToRevealProps {
  children: React.ReactNode;
  width: number;
  height: number;
  minScratchPercentage?: number;
  className?: string;
  onComplete?: () => void;
  onReveal?: (revealed: boolean) => void;
  gradientColors?: [string, string, string];
}

export const ScratchToReveal: React.FC<ScratchToRevealProps> = ({
  width,
  height,
  minScratchPercentage = 50,
  onComplete,
  onReveal,
  children,
  className,
  gradientColors = ["#A97CF8", "#F38CB8", "#FDCC92"],
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isScratching, setIsScratching] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const isCompleteRef = useRef(false);

  const scratchControls = useAnimation();

  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const moveCountRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (canvas && ctx) {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.src = "/8mlj915c.png";
      img.onload = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      };
      img.onerror = () => {
        console.error("Failed to load scratch card image");
        ctx.fillStyle = "#F7DFBA";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      };
    }
  }, [gradientColors, width, height]);

  useEffect(() => {
    const handleDocumentMouseMove = (event: MouseEvent) => {
      if (!isScratching) return;
      scratch(event.clientX, event.clientY, false);
    };

    const handleDocumentTouchMove = (event: TouchEvent) => {
      if (!isScratching) return;
      // Prevent scrolling when scratching on mobile
      if (event.cancelable) {
        event.preventDefault();
      }
      const touch = event.touches[0];
      scratch(touch.clientX, touch.clientY, true);
    };

    const handleDocumentMouseUp = () => {
      setIsScratching(false);
      // Reset scale when scratching stops
      scratchControls.start({
        scale: [1.05, 1],
        transition: { duration: 0.2, ease: "easeOut" }
      });
      lastPointRef.current = null;
      checkCompletion();
    };

    const handleDocumentTouchEnd = () => {
      setIsScratching(false);
      // Reset scale when scratching stops
      scratchControls.start({
        scale: [1.05, 1],
        transition: { duration: 0.2, ease: "easeOut" }
      });
      lastPointRef.current = null;
      checkCompletion();
    };

    if (isScratching) {
      document.addEventListener("mousemove", handleDocumentMouseMove);
      document.addEventListener("touchmove", handleDocumentTouchMove, { passive: false });
      document.addEventListener("mouseup", handleDocumentMouseUp);
      document.addEventListener("touchend", handleDocumentTouchEnd);
      document.addEventListener("touchcancel", handleDocumentTouchEnd);
    }

    return () => {
      document.removeEventListener("mousemove", handleDocumentMouseMove);
      document.removeEventListener("touchmove", handleDocumentTouchMove);
      document.removeEventListener("mouseup", handleDocumentMouseUp);
      document.removeEventListener("touchend", handleDocumentTouchEnd);
      document.removeEventListener("touchcancel", handleDocumentTouchEnd);
    };
  }, [isScratching]);

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    setIsScratching(true);
    // Trigger scale animation when scratching starts
    scratchControls.start({
      scale: [1, 1.05],
      transition: { duration: 0.2, ease: "easeOut" }
    });
    const canvas = canvasRef.current;
    if (canvas) {
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      const currentX = (e.clientX - rect.left) * scaleX;
      const currentY = (e.clientY - rect.top) * scaleY;
      lastPointRef.current = {
        x: currentX,
        y: currentY,
      };

      // Draw an initial point so a pure click registers a scratch
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.globalCompositeOperation = "destination-out";
        ctx.beginPath();
        ctx.arc(currentX, currentY, 45, 0, Math.PI * 2); // 90 / 2
        ctx.fill();
        checkCompletion();
      }
    }
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLCanvasElement>) => {
    setIsScratching(true);
    // Trigger scale animation when scratching starts
    scratchControls.start({
      scale: [1, 1.05],
      transition: { duration: 0.2, ease: "easeOut" }
    });
    const canvas = canvasRef.current;
    if (canvas && e.touches[0]) {
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      const currentX = (e.touches[0].clientX - rect.left) * scaleX;
      const currentY = (e.touches[0].clientY - rect.top) * scaleY;
      lastPointRef.current = {
        x: currentX,
        y: currentY,
      };

      // Draw an initial point so a pure tap registers a scratch
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.globalCompositeOperation = "destination-out";
        ctx.beginPath();
        ctx.arc(currentX, currentY, 25, 0, Math.PI * 2); // 50 / 2
        ctx.fill();
        checkCompletion();
      }
    }
  };

  const scratch = (clientX: number, clientY: number, isTouchEvent: boolean = false) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (canvas && ctx) {
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      const currentX = (clientX - rect.left) * scaleX;
      const currentY = (clientY - rect.top) * scaleY;

      ctx.globalCompositeOperation = "destination-out";
      ctx.beginPath();
      
      const scratchWidth = isTouchEvent ? 50 : 90;
      
      if (lastPointRef.current) {
        // Draw a line from the previous scratch point to the current scratch point
        ctx.moveTo(lastPointRef.current.x, lastPointRef.current.y);
        ctx.lineTo(currentX, currentY);
        ctx.lineWidth = scratchWidth;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.stroke();
      } else {
        // Fallback for single tap/touch
        ctx.arc(currentX, currentY, scratchWidth / 2, 0, Math.PI * 2);
        ctx.fill();
      }
      
      lastPointRef.current = { x: currentX, y: currentY };

      // Check completion continuously while scratching to prevent "getting stuck" 
      // if the user doesn't release the mouse button
      moveCountRef.current += 1;
      if (moveCountRef.current >= 4) {
        moveCountRef.current = 0;
        checkCompletion();
      }
    }
  };

  const startAnimation = () => {
    // Notify parent that reveal has happened
    if (onReveal) {
      onReveal(true);
    }
    
    // Shake animation
    scratchControls.start({
      scale: 1, // Override any scale down from mouseup
      x: [0, -5, 5, -5, 5, -3, 3, 0],
      y: [0, -3, 3, -3, 3, -2, 2, 0],
      rotate: [0, -3, 3, -3, 3, -2, 2, 0],
      transition: { duration: 0.4 },
    });

    // Guarantee onComplete fires exactly when the animation finishes
    // using setTimeout prevents Framer Motion promise suspension deadlocks
    setTimeout(() => {
      if (onComplete) {
        onComplete();
      }
    }, 400);
  };

  const checkCompletion = () => {
    if (isCompleteRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (canvas && ctx) {
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const pixels = imageData.data;
      const totalPixels = pixels.length / 4;
      let clearPixels = 0;

      for (let i = 3; i < pixels.length; i += 4) {
        if (pixels[i] === 0) clearPixels++;
      }

      const percentage = (clearPixels / totalPixels) * 100;

      if (percentage >= minScratchPercentage) {
        isCompleteRef.current = true;
        setIsComplete(true);
        // Don't clear the canvas - let the user continue scratching to reveal more
        startAnimation();
      }
    }
  };

  return (
    <motion.div
      className={cn("relative select-none", className)}
      style={{
        width,
        height,
        cursor:
          "url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIzMiIgaGVpZ2h0PSIzMiIgdmlld0JveD0iMCAwIDMyIDMyIj4KICA8cmVjdCB4PSI4IiB5PSI4IiB3aWR0aD0iMTYiIGhlaWdodD0iMTYiIHN0eWxlPSJmaWxsOiNmZmY7c3Ryb2tlOiMwMDA7c3Ryb2tlLXdpZHRoOjFweDsiIC8+Cjwvc3ZnPg=='), auto",
      }}
      animate={scratchControls}
    >
      {/* Reward content - always visible behind scratch surface */}
      <div className="w-full h-full">
        {children}
      </div>
      
      {/* Scratch canvas overlay - stays visible while scratching */}
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        className="absolute left-0 top-0 z-10"
        onMouseDown={handleMouseDown}
        onTouchStart={handleTouchStart}
      />
    </motion.div>
  );
};
