import React, { StrictMode, Component } from 'react';
import { createRoot } from 'react-dom/client';
import { AlertTriangle } from 'lucide-react';
import './index.css';
import App from './App.jsx';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('SmartHostel Frontend Runtime Error:', error, errorInfo);
  }

  handleReset = () => {
    localStorage.removeItem('smart_hostel_token');
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#141518] flex items-center justify-center p-6 text-[#ededed]">
          <div className="max-w-md w-full bg-[#191b1f] border border-[#ededed]/[0.08] rounded-2xl p-6 text-center space-y-4">
            <div className="w-10 h-10 rounded-lg bg-[#e5484d]/10 border border-[#e5484d]/25 text-[#e5484d] mx-auto flex items-center justify-center">
              <AlertTriangle className="w-5 h-5" strokeWidth={1.5} />
            </div>
            <h2 className="text-lg font-medium text-[#ededed]">Display error</h2>
            <p className="text-sm text-[#a1a1a6]">
              An unexpected error occurred while rendering this screen.
            </p>
            <div className="p-3 bg-[#141518] rounded-lg text-left border border-[#ededed]/[0.08] overflow-x-auto text-xs font-mono text-[#e5484d]">
              {this.state.error?.message || String(this.state.error)}
            </div>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                onClick={() => window.location.reload()}
                className="px-4 py-2 bg-[#22252a] hover:bg-[#2a2e35] border border-[#ededed]/[0.08] text-[#ededed] text-xs font-medium rounded-lg transition-colors duration-150 cursor-pointer"
              >
                Reload page
              </button>
              <button
                onClick={this.handleReset}
                className="px-4 py-2 bg-[#ededed] hover:bg-white text-[#141518] text-xs font-medium rounded-lg transition-colors duration-150 cursor-pointer"
              >
                Reset session
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>
);
