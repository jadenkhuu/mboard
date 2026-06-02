import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles.css';

const root = ReactDOM.createRoot(document.getElementById('root')!);

if (typeof createImageBitmap === 'undefined' || !HTMLCanvasElement.prototype.getContext) {
  root.render(
    <main className="min-h-screen flex items-center justify-center p-6">
      <div className="bg-paper rounded-2xl shadow-soft border border-border p-8 max-w-md text-center">
        <div className="text-3xl mb-3">◐</div>
        <h1 className="text-lg font-semibold mb-2">mboard needs a modern browser</h1>
        <p className="text-sm text-inkMuted">
          Image processing runs entirely in your browser using Canvas and <code className="text-xs">createImageBitmap</code>.
          Please open this page in a recent version of Chrome, Firefox, Safari, or Edge.
        </p>
      </div>
    </main>,
  );
} else {
  root.render(
    <React.StrictMode>
      <App />
    </React.StrictMode>,
  );
}
