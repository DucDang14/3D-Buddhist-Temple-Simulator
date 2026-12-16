import { Component } from 'react';
import type { ReactNode } from 'react';
export default class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    return this.state.failed ? <div className="scene-error" role="alert"><h2>The temple could not open</h2><p>Please enable WebGL / hardware acceleration or try another browser.</p><button onClick={() => location.reload()}>Try again</button></div> : this.props.children;
  }
}
