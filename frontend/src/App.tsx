import { useState } from 'react';
import { MainLayout } from './components/layout/MainLayout';
import { HeaderNav } from './components/HeaderNav';
import { StatusBar } from './components/StatusBar/StatusBar';
import { GeneratorPanel } from './components/GeneratorPanel/GeneratorPanel';
import { PatternGrid } from './components/PatternGrid/PatternGrid';
import { PatternInfo } from './components/PatternInfo/PatternInfo';
import { MixerPanel } from './components/MixerPanel/MixerPanel';
import { ExpansionBrowser, ProjectGuideViewer } from './components';
import { SettingsPanel } from './components/SettingsPanel';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer/Footer';
import { EulaDialog } from './components/EulaDialog/EulaDialog';
import { useLocalStorage } from './hooks/useLocalStorage';
import type { Pattern } from './types';
import './styles/global.css';

type PageType = 'generator' | 'expansions' | 'guide' | 'settings';

export default function App() {
  const [currentPage, setCurrentPage] = useLocalStorage<PageType>('current-page', 'generator');
  const [pattern, setPattern] = useState<Pattern | null>(null);
  const [generatorLoading, setGeneratorLoading] = useState(false);
  const [generatorError, setGeneratorError] = useState<string | null>(null);

  return (
    <ErrorBoundary>
      <EulaDialog />
      <div style={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
        <HeaderNav currentPage={currentPage} onPageChange={setCurrentPage} />
        <div style={{ flex: 1, overflow: 'auto' }}>
          {currentPage === 'expansions' ? (
            <ExpansionBrowser />
          ) : currentPage === 'guide' ? (
            <ProjectGuideViewer />
          ) : currentPage === 'settings' ? (
            <SettingsPanel />
          ) : (
            <MainLayout
              statusBar={<StatusBar />}
            leftPane={
              <GeneratorPanel
                onPatternGenerated={(p) => {
                  setPattern(p);
                  setGeneratorLoading(false);
                  setGeneratorError(null);
                }}
                onError={setGeneratorError}
              />
            }
            centerPane={
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', height: '100%' }}>
                {generatorError && (
                  <div
                    style={{
                      padding: '12px 16px',
                      backgroundColor: 'rgba(239, 68, 68, 0.1)',
                      border: '1px solid var(--color-error)',
                      borderRadius: '6px',
                      color: 'var(--color-error)',
                      fontSize: '14px',
                    }}
                  >
                    ⚠️ {generatorError}
                  </div>
                )}
                <PatternGrid pattern={pattern} isLoading={generatorLoading} />
                {pattern && <PatternInfo pattern={pattern} />}
              </div>
            }
            rightPane={<MixerPanel isMcpAvailable={false} />}
          />
          )}
        </div>
        <Footer />
      </div>
    </ErrorBoundary>
  );
}
