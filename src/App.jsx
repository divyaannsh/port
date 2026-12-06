import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Marquee from './components/Marquee';
import { About, Experience, Projects, Hackathons, Skills, Testimonials, DemoReel, Contact } from './components/Sections';
import Footer from './components/Footer';
import ChatBot from './components/ChatBot';

// The old WebGL robot/city scene was dropped for a calmer premium look;
// the ambient aurora + grain now live in global.css (body::before / ::after).
export default function App() {
  return (
    <>
      <Navbar />
      <main style={{ position: 'relative', zIndex: 1 }}>
        <Hero />
        <Marquee />
        <About />
        <Experience />
        <Projects />
        <Hackathons />
        <Skills />
        <Testimonials />
        <DemoReel />
        <Contact />
      </main>
      <Footer />
      <ChatBot />
    </>
  );
}
