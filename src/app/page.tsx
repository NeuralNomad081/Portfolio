import Hero from "@/components/Hero";
import Ticker from "@/components/Ticker";
import Skills from "@/components/Skills";
import Experience from "@/components/Experience";
import Projects from "@/components/Projects";
import Contact from "@/components/Contact";

export default function Home() {
  return (
    <main className="min-h-screen">
      <Hero />
      <Ticker />
      <Skills />
      <Experience />
      <Projects />
      <Contact />
    </main>
  );
}
