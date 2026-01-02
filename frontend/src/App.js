import React from 'react';
import ChatInterface from './components/Chat/ChatContainer';

function App() {
  return (
    <div className="min-h-screen bg-gray-100 py-8">
      {/* The Global Route Optimizer Interface */}
      <ChatInterface />
      
      <footer className="mt-8 text-center text-gray-400 text-xs">
        Global Route Optimizer v1.0 • Powered by Gemini 3 & AWS
      </footer>
    </div>
  );
}

export default App;