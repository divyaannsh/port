import Portfolio from './redesign/Portfolio';
import ChatBot from './components/ChatBot';

// Redesign (Dec 2026): lightweight, no WebGL. Content still comes from src/data/portfolio.js.
export default function App() {
  return (
    <Portfolio>
      <ChatBot />
    </Portfolio>
  );
}
