import { Component, type ReactNode } from 'react'

/** Keeps the page alive if a subtree (e.g. WebGL context creation) throws; renders `fallback` instead. */
export class ErrorBoundary extends Component<{ onError?: (e: unknown) => void; fallback?: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch(error: unknown) {
    this.props.onError?.(error)
  }
  render() {
    return this.state.failed ? (this.props.fallback ?? null) : this.props.children
  }
}
