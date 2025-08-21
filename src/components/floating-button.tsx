"use client";

import { useState, useRef, useEffect, type MouseEvent, useTransition, useCallback } from 'react';
import { Copy, ClipboardPaste } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from '@/components/ui/tooltip';

interface FloatingButtonProps {
  text: string;
  setText: (text: string) => void;
}

export function FloatingButton({ text, setText }: FloatingButtonProps) {
  const { toast } = useToast();
  const [mode, setMode] = useState<'copy' | 'paste'>('copy');
  const [position, setPosition] = useState<{ x: number; y: number } | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isPending, startTransition] = useTransition();

  const buttonRef = useRef<HTMLButtonElement>(null);
  const dragStartOffset = useRef({ x: 0, y: 0 });
  const dragStartPoint = useRef({ x: 0, y: 0 });

  useEffect(() => {
    setPosition({ x: window.innerWidth - 120, y: window.innerHeight - 120 });
  }, []);

  const handleAction = useCallback(async () => {
    if (mode === 'copy') {
      try {
        if (!text) {
             toast({
                variant: "destructive",
                title: "Nothing to copy",
                description: "The scratchpad is empty.",
            });
            return;
        }
        await navigator.clipboard.writeText(text);
        toast({
          title: "Copied to clipboard!",
          description: "The content from the scratchpad is now on your clipboard.",
        });
        setMode('paste');
      } catch (err) {
        toast({
          variant: "destructive",
          title: "Copy failed",
          description: "Could not copy text to clipboard. Please check permissions.",
        });
      }
    } else {
      try {
        const clipboardText = await navigator.clipboard.readText();
        setText(clipboardText);
        toast({
          title: "Pasted from clipboard!",
          description: "The scratchpad has been updated with your clipboard content.",
        });
        setMode('copy');
      } catch (err) {
        toast({
          variant: "destructive",
          title: "Paste failed",
          description: "Could not read from clipboard. Please check permissions.",
        });
      }
    }
  }, [mode, text, setText, toast]);

  const handleMouseDown = (e: MouseEvent<HTMLButtonElement>) => {
    if (buttonRef.current) {
      setIsDragging(true);
      dragStartPoint.current = { x: e.clientX, y: e.clientY };
      const rect = buttonRef.current.getBoundingClientRect();
      dragStartOffset.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
      e.preventDefault();
    }
  };

  const handleMouseUp = useCallback((e: globalThis.MouseEvent) => {
    if (isDragging) {
      setIsDragging(false);
      const dx = e.clientX - dragStartPoint.current.x;
      const dy = e.clientY - dragStartPoint.current.y;
      if (Math.sqrt(dx * dx + dy * dy) < 5) {
        startTransition(() => handleAction());
      }
    }
  }, [isDragging, handleAction]);

  useEffect(() => {
    const handleMouseMove = (e: globalThis.MouseEvent) => {
      if (isDragging && buttonRef.current) {
        buttonRef.current.style.cursor = 'grabbing';
        const buttonWidth = buttonRef.current.offsetWidth;
        const buttonHeight = buttonRef.current.offsetHeight;
        let newX = e.clientX - dragStartOffset.current.x;
        let newY = e.clientY - dragStartOffset.current.y;
        newX = Math.max(16, Math.min(newX, window.innerWidth - buttonWidth - 16));
        newY = Math.max(16, Math.min(newY, window.innerHeight - buttonHeight - 16));
        setPosition({ x: newX, y: newY });
      } else if (buttonRef.current) {
        buttonRef.current.style.cursor = 'pointer';
      }
    };
    
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, handleMouseUp]);


  if (!position) {
    return null;
  }

  const tooltipText = mode === 'copy' ? 'Click to copy, drag to move' : 'Click to paste, drag to move';

  return (
    <div
      className="fixed z-50"
      style={{
        left: `${position.x}px`,
        top: `${position.y}px`,
        transition: isDragging ? 'none' : 'transform 0.1s ease-out',
        transform: isDragging ? 'scale(1.05)' : 'scale(1)',
      }}
    >
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              ref={buttonRef}
              onMouseDown={handleMouseDown}
              disabled={isPending}
              className={cn(
                "h-20 w-20 rounded-full shadow-2xl transition-colors duration-300 ease-in-out focus-visible:ring-offset-0",
                "bg-primary hover:bg-primary/90 text-primary-foreground",
                "flex items-center justify-center cursor-pointer",
                isPending && 'animate-pulse'
              )}
              aria-label={tooltipText}
            >
               <div className="relative h-8 w-8 flex items-center justify-center overflow-hidden">
                  <Copy className={cn("absolute h-8 w-8 transition-all duration-300", mode === 'copy' ? 'opacity-100 scale-100 rotate-0' : 'opacity-0 scale-50 -rotate-90')} />
                  <ClipboardPaste className={cn("absolute h-8 w-8 transition-all duration-300", mode === 'paste' ? 'opacity-100 scale-100 rotate-0' : 'opacity-0 scale-50 rotate-90')} />
              </div>
            </Button>
          </TooltipTrigger>
          <TooltipContent side="top" align="center">
            <p>{isPending ? "Working..." : tooltipText}</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    </div>
  );
}
