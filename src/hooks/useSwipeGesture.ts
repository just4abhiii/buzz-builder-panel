import { useEffect, useRef, useCallback } from "react";

interface SwipeGestureOptions {
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  onSwipeUp?: () => void;
  onSwipeDown?: () => void;
  threshold?: number;
  velocityThreshold?: number;
  enabled?: boolean;
  elementRef?: React.RefObject<HTMLElement>;
}

export const useSwipeGesture = ({
  onSwipeLeft,
  onSwipeRight,
  onSwipeUp,
  onSwipeDown,
  threshold = 120, // Increased from 50 to prevent accidental swipes
  velocityThreshold = 0.3, // Added velocity check
  enabled = true,
  elementRef,
}: SwipeGestureOptions) => {
  const touchStart = useRef<{ x: number; y: number; time: number } | null>(null);
  const touchEnd = useRef<{ x: number; y: number; time: number } | null>(null);
  const isScrolling = useRef<boolean | null>(null);

  const handleTouchStart = useCallback((e: TouchEvent) => {
    if (!enabled) return;
    
    // Reset state
    touchEnd.current = null;
    isScrolling.current = null;
    
    touchStart.current = {
      x: e.targetTouches[0].clientX,
      y: e.targetTouches[0].clientY,
      time: Date.now(),
    };
  }, [enabled]);

  const handleTouchMove = useCallback((e: TouchEvent) => {
    if (!enabled || !touchStart.current) return;
    
    const currentX = e.targetTouches[0].clientX;
    const currentY = e.targetTouches[0].clientY;
    
    // Determine scroll vs swipe on first move
    if (isScrolling.current === null) {
      const distanceX = Math.abs(currentX - touchStart.current.x);
      const distanceY = Math.abs(currentY - touchStart.current.y);
      
      // If vertical movement is greater, it's scrolling - don't trigger swipe
      isScrolling.current = distanceY > distanceX;
    }
    
    // If scrolling, don't track as swipe
    if (isScrolling.current) return;
    
    touchEnd.current = {
      x: currentX,
      y: currentY,
      time: Date.now(),
    };
  }, [enabled]);

  const handleTouchEnd = useCallback(() => {
    if (!enabled || !touchStart.current || !touchEnd.current || isScrolling.current) {
      touchStart.current = null;
      touchEnd.current = null;
      isScrolling.current = null;
      return;
    }

    const distanceX = touchStart.current.x - touchEnd.current.x;
    const distanceY = touchStart.current.y - touchEnd.current.y;
    const timeElapsed = touchEnd.current.time - touchStart.current.time;
    
    // Calculate velocity (pixels per millisecond)
    const velocityX = Math.abs(distanceX) / timeElapsed;
    const velocityY = Math.abs(distanceY) / timeElapsed;
    
    const isHorizontalSwipe = Math.abs(distanceX) > Math.abs(distanceY);
    
    // Only trigger if meets both distance AND velocity threshold
    if (isHorizontalSwipe && velocityX > velocityThreshold) {
      if (distanceX > threshold) {
        onSwipeLeft?.();
      } else if (distanceX < -threshold) {
        onSwipeRight?.();
      }
    } else if (!isHorizontalSwipe && velocityY > velocityThreshold) {
      if (distanceY > threshold) {
        onSwipeUp?.();
      } else if (distanceY < -threshold) {
        onSwipeDown?.();
      }
    }

    touchStart.current = null;
    touchEnd.current = null;
    isScrolling.current = null;
  }, [enabled, threshold, velocityThreshold, onSwipeLeft, onSwipeRight, onSwipeUp, onSwipeDown]);

  useEffect(() => {
    const element = elementRef?.current || document;
    
    element.addEventListener("touchstart", handleTouchStart as EventListener, { passive: true });
    element.addEventListener("touchmove", handleTouchMove as EventListener, { passive: true });
    element.addEventListener("touchend", handleTouchEnd as EventListener, { passive: true });

    return () => {
      element.removeEventListener("touchstart", handleTouchStart as EventListener);
      element.removeEventListener("touchmove", handleTouchMove as EventListener);
      element.removeEventListener("touchend", handleTouchEnd as EventListener);
    };
  }, [handleTouchStart, handleTouchMove, handleTouchEnd, elementRef]);
};

// Haptic feedback utility
export const triggerHaptic = (type: "light" | "medium" | "heavy" = "light") => {
  // Check if Vibration API is supported
  if ("vibrate" in navigator) {
    switch (type) {
      case "light":
        navigator.vibrate(10);
        break;
      case "medium":
        navigator.vibrate(20);
        break;
      case "heavy":
        navigator.vibrate([30, 10, 30]);
        break;
    }
  }
};

export default useSwipeGesture;
