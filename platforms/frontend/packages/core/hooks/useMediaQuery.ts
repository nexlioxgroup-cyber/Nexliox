import { useState, useEffect } from 'react';

// Common breakpoints
export const BREAKPOINTS = {
  xs: 0,      // Extra small devices (portrait phones, less than 576px)
  sm: 576,    // Small devices (landscape phones, 576px and up)
  md: 768,    // Medium devices (tablets, 768px and up)
  lg: 992,    // Large devices (desktops, 992px and up)
  xl: 1200,   // Extra large devices (large desktops, 1200px and up)
  xxl: 1400,  // Extra extra large devices (larger desktops, 1400px and up)
};

// Hook to check if screen matches a specific media query
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    const media = window.matchMedia(query);
    if (media.matches !== matches) {
      setMatches(media.matches);
    }
    
    const listener = () => setMatches(media.matches);
    media.addEventListener('change', listener);
    
    return () => media.removeEventListener('change', listener);
  }, [matches, query]);

  return matches;
}

// Hook for responsive design with common breakpoints
export function useBreakpoint() {
  const isXs = useMediaQuery(`(min-width: ${BREAKPOINTS.xs}px) and (max-width: ${BREAKPOINTS.sm - 1}px)`);
  const isSm = useMediaQuery(`(min-width: ${BREAKPOINTS.sm}px) and (max-width: ${BREAKPOINTS.md - 1}px)`);
  const isMd = useMediaQuery(`(min-width: ${BREAKPOINTS.md}px) and (max-width: ${BREAKPOINTS.lg - 1}px)`);
  const isLg = useMediaQuery(`(min-width: ${BREAKPOINTS.lg}px) and (max-width: ${BREAKPOINTS.xl - 1}px)`);
  const isXl = useMediaQuery(`(min-width: ${BREAKPOINTS.xl}px) and (max-width: ${BREAKPOINTS.xxl - 1}px)`);
  const isXxl = useMediaQuery(`(min-width: ${BREAKPOINTS.xxl}px)`);

  // Get the current breakpoint name
  const currentBreakpoint = isXxl ? 'xxl' : isXl ? 'xl' : isLg ? 'lg' : isMd ? 'md' : isSm ? 'sm' : 'xs';

  return {
    isXs,
    isSm,
    isMd,
    isLg,
    isXl,
    isXxl,
    currentBreakpoint,
    // Common responsive queries
    isMobile: isXs || isSm,
    isTablet: isMd,
    isDesktop: isLg || isXl || isXxl,
    isPortrait: window.innerHeight > window.innerWidth,
    isLandscape: window.innerHeight <= window.innerWidth,
  };
}

// Hook for custom responsive values
export function useResponsiveValue<T>(values: { [key: string]: T }, defaultValue: T): T {
  const { currentBreakpoint } = useBreakpoint();
  
  // Check for exact match first
  if (values[currentBreakpoint]) {
    return values[currentBreakpoint];
  }
  
  // Fallback to closest smaller breakpoint
  const breakpoints = Object.keys(values);
  const breakpointOrder = ['xs', 'sm', 'md', 'lg', 'xl', 'xxl'];
  
  // Find the largest breakpoint that's smaller than or equal to current
  for (let i = breakpointOrder.length - 1; i >= 0; i--) {
    const breakpoint = breakpointOrder[i];
    if (breakpoints.includes(breakpoint) && 
        breakpointOrder.indexOf(breakpoint) <= breakpointOrder.indexOf(currentBreakpoint)) {
      return values[breakpoint];
    }
  }
  
  return defaultValue;
}

// Hook for responsive font sizes
export function useResponsiveFontSize(
  xs: number,
  sm: number,
  md: number,
  lg: number,
  xl: number,
  xxl: number
): number {
  const { currentBreakpoint } = useBreakpoint();
  
  const fontSizeMap = {
    xs,
    sm,
    md,
    lg,
    xl,
    xxl,
  };
  
  return fontSizeMap[currentBreakpoint as keyof typeof fontSizeMap] || xs;
}

// Hook for responsive spacing
export function useResponsiveSpacing(
  xs: number,
  sm: number,
  md: number,
  lg: number,
  xl: number,
  xxl: number
): number {
  const { currentBreakpoint } = useBreakpoint();
  
  const spacingMap = {
    xs,
    sm,
    md,
    lg,
    xl,
    xxl,
  };
  
  return spacingMap[currentBreakpoint as keyof typeof spacingMap] || xs;
}