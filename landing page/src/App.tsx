import { Canvas } from '@react-three/fiber';
import { CustomCursor } from './components/CustomCursor';
import { Hero } from './components/Hero';
import { Navigation } from './components/Navigation';
import { NoiseOverlay } from './components/NoiseOverlay';
import { ParticleBackground } from './components/ParticleBackground';
import { ScrollIndicator } from './components/ScrollIndicator';
import { StatsBar } from './components/StatsBar';
import { VideoLayer } from './components/VideoLayer';
import { AboutVideoSection } from './components/AboutVideoSection';
import { FeatureTree } from './components/FeatureTree';
import { FarmersToolkit } from './components/FarmersToolkit';
import { InteractivePriceBand } from './components/InteractivePriceBand';
import { RoleSelector } from './components/RoleSelector';
import { TrustStrip } from './components/TrustStrip';
import { FinalCTA } from './components/FinalCTA';
import { Footer } from './components/Footer';

export default function App({ 
  onLoginClick,
  onNavigate 
}: { 
  onLoginClick?: (role?: string) => void,
  onNavigate?: (tab: string) => void 
}) {
  return (
    <main className="relative min-h-screen w-full overflow-x-hidden bg-[#000D00] text-white antialiased selection:bg-[#2E7D32] selection:text-white">
      <CustomCursor />
      
      {/* Background Layers */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <Canvas camera={{ position: [0, 0, 5], fov: 75 }}>
          <ParticleBackground />
        </Canvas>
      </div>
      
      <div className="fixed inset-0 z-10 pointer-events-none">
        <VideoLayer />
      </div>
      
      <div className="fixed inset-0 z-30 pointer-events-none">
        <NoiseOverlay />
      </div>

      {/* Content Layers */}
      <div className="relative z-40 min-h-screen flex flex-col">
        <Navigation onLoginClick={onLoginClick} onNavigate={onNavigate} />
        <Hero onLoginClick={onLoginClick} />
        <ScrollIndicator />
      </div>

      <div className="relative z-40">
        <AboutVideoSection />
        <FeatureTree />
        <FarmersToolkit />
        <InteractivePriceBand />
        
        <div className="bg-gradient-to-b from-[#020F02] to-[#000D00]">
          <RoleSelector onLoginClick={onLoginClick} />
          <StatsBar />
          <TrustStrip />
          <FinalCTA onLoginClick={onLoginClick} />
          <Footer onLoginClick={onLoginClick} onNavigate={onNavigate} />
        </div>
      </div>
    </main>
  );
}
