import React from 'react';

interface VirtualRoomProps {
  onOpenFeatures?: (tab?: any) => void;
  onSwitchToChat?: () => void;
}

export const VirtualRoom: React.FC<VirtualRoomProps> = () => {
  return (
    <div className="relative w-full h-full overflow-hidden bg-[#060914] select-none flex flex-col">
      {/* Pure HTML5 3D Autonomous Android Virtual Room Engine */}
      <iframe
        src="/world.html"
        title="Vyshu AI Autonomous 3D Virtual World"
        className="w-full h-full border-0 flex-1"
        allow="microphone"
      />
    </div>
  );
};
