import React, { useState, useEffect } from 'react';
import { ChatScreen } from './components/ChatScreen';
import { VirtualRoom } from './components/VirtualRoom';
import { ControlScreen } from './components/ControlScreen';
import { VaultScreen } from './components/VaultScreen';
import { BottomNav } from './components/BottomNav';
import { FeaturesDrawer } from './components/FeaturesDrawer';
import { storageService } from './services/storageService';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'vyshu' | 'room' | 'control' | 'vault'>('room');
  const [isFeaturesHubOpen, setIsFeaturesHubOpen] = useState(false);
  const [initialFeatureTab, setInitialFeatureTab] = useState<any>('languages');
  const [chatPromptQuery, setChatPromptQuery] = useState<string | undefined>(undefined);

  useEffect(() => {
    storageService.setOnboardingComplete(true);
  }, []);

  const handleOpenHub = (tabName: string = 'languages') => {
    setInitialFeatureTab(tabName);
    setIsFeaturesHubOpen(true);
  };

  return (
    <div className="flex flex-col h-screen w-screen bg-[#05050f] text-slate-100 overflow-hidden select-none">
      {/* Active Screen View */}
      <div className={`flex-1 flex flex-col overflow-hidden ${activeTab === 'room' ? 'pb-0' : 'pb-16'}`}>
        {activeTab === 'vyshu' && (
          <ChatScreen
            onOpenFeatures={handleOpenHub}
            onOpenVirtualRoom={() => setActiveTab('room')}
            externalPrompt={chatPromptQuery}
            onClearExternalPrompt={() => setChatPromptQuery(undefined)}
          />
        )}

        {activeTab === 'room' && (
          <VirtualRoom
            onOpenFeatures={handleOpenHub}
            onSwitchToChat={() => setActiveTab('vyshu')}
          />
        )}

        {activeTab === 'control' && <ControlScreen />}

        {activeTab === 'vault' && <VaultScreen />}
      </div>

      {/* Persistent Bottom Navigation - hidden in Android Room for pure edge-to-edge launcher immersion */}
      {activeTab !== 'room' && (
        <BottomNav
          currentTab={activeTab}
          onSelectTab={(tab) => setActiveTab(tab)}
          onOpenHub={() => handleOpenHub('languages')}
        />
      )}

      {/* Multi-Tool Feature Hub Drawer */}
      <FeaturesDrawer
        isOpen={isFeaturesHubOpen}
        onClose={() => setIsFeaturesHubOpen(false)}
        initialTab={initialFeatureTab}
        onAskVyshu={(query) => {
          setActiveTab('vyshu');
          setChatPromptQuery(query);
        }}
      />
    </div>
  );
};

export default App;
