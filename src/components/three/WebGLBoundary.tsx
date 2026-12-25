"use client";

import React, { Component, useEffect, useState } from "react";

interface ErrorBoundaryState {
  hasError: boolean;
}

class SceneErrorBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch() {
    // Gracefully degrade to fallback UI when WebGL fails
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

export function useCanRenderWebGL() {
  const [state, setState] = useState<{ ready: boolean; supported: boolean; reducedMotion: boolean }>({
    ready: false,
    supported: false,
    reducedMotion: false,
  });

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let supported = false;
    try {
      const canvas = document.createElement("canvas");
      const gl =
        canvas.getContext("webgl2") ||
        canvas.getContext("webgl") ||
        canvas.getContext("experimental-webgl");
      supported = Boolean(gl);
    } catch {
      supported = false;
    }
    setState({ ready: true, supported, reducedMotion: reduced });
  }, []);

  return state;
}

export function WebGLBoundary({
  children,
  fallback,
}: {
  children: React.ReactNode;
  fallback: React.ReactNode;
}) {
  return <SceneErrorBoundary fallback={fallback}>{children}</SceneErrorBoundary>;
}
