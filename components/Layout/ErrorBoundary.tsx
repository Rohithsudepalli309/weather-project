'use client';

import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false
  };

  public static getDerivedStateFromError(_error: Error): State {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error in 3D Scene:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        this.props.fallback || (
          <div className="w-full h-full flex items-center justify-center bg-slate-900" style={{ backgroundColor: '#0f172a' }}>
             <div className="text-center p-6 bg-white/5 rounded-2xl backdrop-blur">
                <p className="text-gray-300 mb-2">3D Visuals Disabled</p>
                <button 
                  onClick={() => this.setState({ hasError: false })}
                  className="text-xs text-blue-400 hover:text-blue-300"
                >
                  Retry
                </button>
             </div>
          </div>
        )
      );
    }

    return this.props.children;
  }
}
