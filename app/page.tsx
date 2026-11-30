import Header from '@/components/site/header';
import ScrollProgress from '@/components/site/scroll-progress';
import { ThemeProvider } from '@/components/site/theme';
import Hero from '@/sections/hero';
import About from '@/sections/about';
import Skills from '@/sections/skills';
import Projects from '@/sections/projects';
import Experience from '@/sections/experience';
import Education from '@/sections/education';
import Contact from '@/sections/contact';
import Footer from '@/components/site/footer';

export default function Home() {
  return (
    <ThemeProvider>
      <ScrollProgress />
      <Header />
      <main>
        <Hero />
        <About />
        <Skills />
        <Projects />
        <Experience />
        <Education />
        <Contact />
      </main>
      <Footer />
    </ThemeProvider>
  );
}
