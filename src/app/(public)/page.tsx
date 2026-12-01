import Header from '@/components/public/header';
import ScrollProgress from '@/components/public/scroll-progress';
import { ThemeProvider } from '@/components/public/theme';
import Hero from '@/components/public/hero';
import About from '@/components/public/about';
import Skills from '@/components/public/skills';
import Projects from '@/components/public/projects';
import Experience from '@/components/public/experience';
import Education from '@/components/public/education';
import Contact from '@/components/public/contact';
import Footer from '@/components/public/footer';

export default function Home() {
  return (
    <ThemeProvider>
      <ScrollProgress />
      <Header />
      <main id="contenu" tabIndex={-1}>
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
