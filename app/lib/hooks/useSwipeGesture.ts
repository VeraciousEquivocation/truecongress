import { useState, useCallback, useRef, useEffect } from "react";

export interface SwipeState {
  direction: "left" | "right" | null;
  progress: number; // 0 to 1
  isDragging: boolean;
  offsetX: number;
}

export interface UseSwipeGestureOptions {
  threshold?: number; // px to commit swipe (default 100)
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  disabled?: boolean;
}

export interface SwipeHandlers {
  onMouseDown: (e: React.MouseEvent) => void;
  onTouchStart: (e: React.TouchEvent) => void;
}

export function useSwipeGesture(options: UseSwipeGestureOptions = {}) {
  const { threshold = 100, onSwipeLeft, onSwipeRight, disabled = false } = options;

  const [state, setState] = useState<SwipeState>({
    direction: null,
    progress: 0,
    isDragging: false,
    offsetX: 0,
  });

  const startX = useRef(0);
  const currentX = useRef(0);
  const isDragging = useRef(false);

  // Check for reduced motion preference
  const prefersReducedMotion = useRef(false);
  useEffect(() => {
    prefersReducedMotion.current = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
  }, []);

  const updateState = useCallback((offsetX: number) => {
    const direction = offsetX > 0 ? "right" : offsetX < 0 ? "left" : null;
    const progress = Math.min(Math.abs(offsetX) / threshold, 1);
    setState({
      direction,
      progress,
      isDragging: true,
      offsetX,
    });
  }, [threshold]);

  const handleMove = useCallback((clientX: number) => {
    if (!isDragging.current || disabled) return;

    currentX.current = clientX;
    const offsetX = currentX.current - startX.current;
    updateState(offsetX);
  }, [disabled, updateState]);

  const handleEnd = useCallback(() => {
    if (!isDragging.current || disabled) return;

    isDragging.current = false;
    const offsetX = currentX.current - startX.current;
    const committed = Math.abs(offsetX) >= threshold;

    if (committed) {
      if (offsetX > 0 && onSwipeRight) {
        onSwipeRight();
      } else if (offsetX < 0 && onSwipeLeft) {
        onSwipeLeft();
      }
    }

    // Reset state
    setState({
      direction: null,
      progress: 0,
      isDragging: false,
      offsetX: 0,
    });
  }, [disabled, threshold, onSwipeLeft, onSwipeRight]);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    handleMove(e.clientX);
  }, [handleMove]);

  const handleMouseUp = useCallback(() => {
    handleEnd();
    document.removeEventListener("mousemove", handleMouseMove);
    document.removeEventListener("mouseup", handleMouseUp);
  }, [handleEnd, handleMouseMove]);

  const handleTouchMove = useCallback((e: TouchEvent) => {
    if (e.touches.length === 1) {
      handleMove(e.touches[0].clientX);
    }
  }, [handleMove]);

  const handleTouchEnd = useCallback(() => {
    handleEnd();
    document.removeEventListener("touchmove", handleTouchMove);
    document.removeEventListener("touchend", handleTouchEnd);
  }, [handleEnd, handleTouchMove]);

  const onMouseDown = useCallback((e: React.MouseEvent) => {
    if (disabled) return;

    isDragging.current = true;
    startX.current = e.clientX;
    currentX.current = e.clientX;

    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
  }, [disabled, handleMouseMove, handleMouseUp]);

  const onTouchStart = useCallback((e: React.TouchEvent) => {
    if (disabled || e.touches.length !== 1) return;

    isDragging.current = true;
    startX.current = e.touches[0].clientX;
    currentX.current = e.touches[0].clientX;

    document.addEventListener("touchmove", handleTouchMove, { passive: true });
    document.addEventListener("touchend", handleTouchEnd);
  }, [disabled, handleTouchMove, handleTouchEnd]);

  // Compute transform style
  const getStyle = useCallback((): React.CSSProperties => {
    if (!state.isDragging || prefersReducedMotion.current) {
      return {
        transform: "translateX(0) rotate(0deg)",
        transition: "transform 0.3s ease-out",
      };
    }

    const rotation = (state.offsetX / threshold) * 10; // Max 10 degrees
    return {
      transform: `translateX(${state.offsetX}px) rotate(${rotation}deg)`,
      transition: "none",
    };
  }, [state.isDragging, state.offsetX, threshold]);

  const handlers: SwipeHandlers = {
    onMouseDown,
    onTouchStart,
  };

  return {
    handlers,
    state,
    style: getStyle(),
  };
}
