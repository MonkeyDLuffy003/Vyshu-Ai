import React, { useState } from 'react';
import {
  Camera,
  SunMedium,
  Palette,
  Info,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Volume2,
  VolumeX,
  Sparkles,
  Zap,
  Layers,
  Monitor,
  Server,
  Lightbulb,
  Radio,
} from 'lucide-react';
import {
  RoomCustomizationConfig,
  LIGHTING_THEMES,
  LightingThemeId,
  ACCENT_COLORS,
  SKYLINE_THEMES,
  SkylineThemeId,
  CameraPresetId,
} from '../../services/virtualRoomSettingsService';
import { InteractiveObjectInfo } from './ThreeRoomScene';

interface RoomControlDockProps {
  config: RoomCustomizationConfig;
  onUpdateConfig: (partial: Partial<RoomCustomizationConfig>) => void;
  onToggleObject: (key: keyof RoomCustomizationConfig['visibleObjects']) => void;
  onToggleDeskLamp: () => void;
  onResetDefaults: () => void;
  selectedObject: InteractiveObjectInfo | null;
  onClearSelectedObject: () => void;
  onExecuteObjectAction: (actionId: string, objId: string) => void;
  isAmbientPlaying: boolean;
  onToggleAmbient: () => void;
}

export const RoomControlDock: React.FC<RoomControlDockProps> = ({
  config,
  onUpdateConfig,
  onToggleObject,
  onToggleDeskLamp,
  onResetDefaults,
  selectedObject,
  onClearSelectedObject,
  onExecuteObjectAction,
  isAmbientPlaying,
  onToggleAmbient,
}) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState<'views' | 'lighting' | 'customize' | 'inspect'>('views');

  // If an object is clicked, automatically switch tab to inspect
  React.useEffect(() => {
    if (selectedObject) {
      setActiveTab('inspect');
      setIsCollapsed(false);
    }
  }, [selectedObject]);

  const cameraPresets: { id: CameraPresetId; label: string; icon: typeof Camera }[] = [
    { id: 'overview', label: 'Room Overview', icon: Layers },
    { id: 'vyshu', label: 'Vyshu Presence', icon: Sparkles },
    { id: 'workstation', label: 'Workstation', icon: Monitor },
    { id: 'servers', label: 'Server Core', icon: Server },
    { id: 'top', label: 'Top-Down Plan', icon: Camera },
  ];

  return (
    <div className="fixed bottom-14 left-1/2 -translate-x-1/2 z-30 w-full max-w-3xl px-3 pointer-events-auto select-none transition-all duration-300">
      {/* Collapse / Expand Tab Handle */}
      <div className="flex justify-center mb-1">
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="flex items-center gap-1.5 px-3 py-1 rounded-t-xl bg-[#080d1e]/90 border-t border-x border-cyan-500/30 text-[11px] font-mono text-slate-300 hover:text-cyan-300 hover:bg-[#0c132a] transition shadow-lg backdrop-blur-md"
        >
          {isCollapsed ? (
            <>
              <ChevronUp className="w-3.5 h-3.5 text-cyan-400" />
              <span>Show Controls</span>
            </>
          ) : (
            <>
              <ChevronDown className="w-3.5 h-3.5 text-cyan-400" />
              <span>Hide Controls (Zen Mode)</span>
            </>
          )}
        </button>
      </div>

      {/* Main Glassmorphic Dock Container */}
      {!isCollapsed && (
        <div className="bg-[#070b1a]/95 border border-cyan-500/35 rounded-2xl p-2.5 sm:p-3 shadow-2xl backdrop-blur-md">
          {/* Top Row: Navigation Tabs & Ambient Sound Switch */}
          <div className="flex items-center justify-between pb-2 mb-2.5 border-b border-slate-800/80">
            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
              <button
                onClick={() => setActiveTab('views')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition ${
                  activeTab === 'views'
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-bold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Camera className="w-3.5 h-3.5" />
                <span>Views</span>
              </button>

              <button
                onClick={() => setActiveTab('lighting')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition ${
                  activeTab === 'lighting'
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-bold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <SunMedium className="w-3.5 h-3.5" />
                <span>Lighting</span>
              </button>

              <button
                onClick={() => setActiveTab('customize')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition ${
                  activeTab === 'customize'
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-bold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Palette className="w-3.5 h-3.5" />
                <span>Customization</span>
              </button>

              <button
                onClick={() => setActiveTab('inspect')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition relative ${
                  activeTab === 'inspect'
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-bold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Info className="w-3.5 h-3.5" />
                <span>Inspect</span>
                {selectedObject && (
                  <span className="w-2 h-2 rounded-full bg-cyan-400 inline-block ml-0.5" />
                )}
              </button>
            </div>

            {/* Quick Actions: Audio & Reset */}
            <div className="flex items-center gap-1.5">
              <button
                onClick={onToggleAmbient}
                className={`px-2.5 py-1.5 rounded-xl text-xs font-mono flex items-center gap-1.5 border transition ${
                  isAmbientPlaying
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                    : 'bg-slate-900/80 text-slate-400 border-slate-800 hover:text-slate-200'
                }`}
                title="Procedural 432Hz ambient synth generative drone"
              >
                {isAmbientPlaying ? (
                  <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <VolumeX className="w-3.5 h-3.5" />
                )}
                <span className="hidden sm:inline">432Hz Synth</span>
              </button>

              <button
                onClick={onResetDefaults}
                className="p-1.5 rounded-xl bg-slate-900/80 text-slate-400 border border-slate-800 hover:text-slate-200 transition"
                title="Reset Room to Default Setup"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Tab 1: Camera Presets */}
          {activeTab === 'views' && (
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {cameraPresets.map((preset) => {
                const Icon = preset.icon;
                const isCurrent = config.cameraPreset === preset.id;
                return (
                  <button
                    key={preset.id}
                    onClick={() => onUpdateConfig({ cameraPreset: preset.id })}
                    className={`flex items-center justify-center gap-2 p-2 rounded-xl text-xs font-semibold border transition ${
                      isCurrent
                        ? 'bg-cyan-400 text-slate-950 font-bold border-cyan-400 shadow-md shadow-cyan-500/20'
                        : 'bg-slate-900/80 text-slate-300 border-slate-800 hover:border-cyan-500/40'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{preset.label}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Tab 2: Lighting Themes */}
          {activeTab === 'lighting' && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(Object.keys(LIGHTING_THEMES) as LightingThemeId[]).map((themeId) => {
                const theme = LIGHTING_THEMES[themeId];
                const isCurrent = config.lightingTheme === themeId;
                return (
                  <button
                    key={themeId}
                    onClick={() => onUpdateConfig({ lightingTheme: themeId })}
                    className={`flex flex-col text-left p-2.5 rounded-xl border transition ${
                      isCurrent
                        ? 'bg-cyan-500/15 border-cyan-400 text-cyan-200'
                        : 'bg-slate-900/80 border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <span
                        className="w-3 h-3 rounded-full border border-white/20"
                        style={{ backgroundColor: theme.accentLightColor }}
                      />
                      <span className="text-xs font-bold truncate">{theme.name}</span>
                    </div>
                    <span className="text-[10px] text-slate-400 line-clamp-1">
                      {theme.description}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Tab 3: Room Customization */}
          {activeTab === 'customize' && (
            <div className="space-y-3">
              {/* Accent Color Swatches & Skyline Theme */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Accent Colors */}
                <div>
                  <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block mb-1.5">
                    Accent Hue Matrix
                  </span>
                  <div className="flex items-center gap-2">
                    {ACCENT_COLORS.map((c) => (
                      <button
                        key={c.id}
                        onClick={() => onUpdateConfig({ accentColor: c.hex })}
                        title={c.label}
                        className={`w-7 h-7 rounded-xl border transition transform hover:scale-110 flex items-center justify-center ${
                          config.accentColor === c.hex
                            ? 'border-white ring-2 ring-cyan-400 scale-105'
                            : 'border-transparent'
                        }`}
                        style={{ backgroundColor: c.hex }}
                      />
                    ))}
                  </div>
                </div>

                {/* Panoramic Window View */}
                <div>
                  <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block mb-1.5">
                    Panoramic Skyline Horizon
                  </span>
                  <div className="flex items-center gap-1.5">
                    {(Object.keys(SKYLINE_THEMES) as SkylineThemeId[]).map((skyId) => (
                      <button
                        key={skyId}
                        onClick={() => onUpdateConfig({ skylineTheme: skyId })}
                        className={`px-2.5 py-1 rounded-xl text-xs font-semibold border transition ${
                          config.skylineTheme === skyId
                            ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40 font-bold'
                            : 'bg-slate-900/80 text-slate-400 border-slate-800 hover:text-slate-200'
                        }`}
                      >
                        {SKYLINE_THEMES[skyId].name.split(' ')[0]}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Supported Room Objects Toggles */}
              <div>
                <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block mb-1.5">
                  Modular Workspace Equipment
                </span>
                <div className="flex items-center flex-wrap gap-2 text-xs">
                  <button
                    onClick={() => onToggleObject('serverRack')}
                    className={`px-2.5 py-1 rounded-xl border transition flex items-center gap-1.5 ${
                      config.visibleObjects.serverRack
                        ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
                        : 'bg-slate-900 text-slate-500 border-slate-800'
                    }`}
                  >
                    <Server className="w-3 h-3" />
                    <span>Server Core</span>
                  </button>

                  <button
                    onClick={() => onToggleObject('holoProjector')}
                    className={`px-2.5 py-1 rounded-xl border transition flex items-center gap-1.5 ${
                      config.visibleObjects.holoProjector
                        ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
                        : 'bg-slate-900 text-slate-500 border-slate-800'
                    }`}
                  >
                    <Radio className="w-3 h-3" />
                    <span>Holo Globe</span>
                  </button>

                  <button
                    onClick={onToggleDeskLamp}
                    className={`px-2.5 py-1 rounded-xl border transition flex items-center gap-1.5 ${
                      config.deskLampOn
                        ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                        : 'bg-slate-900 text-slate-500 border-slate-800'
                    }`}
                  >
                    <Lightbulb className="w-3 h-3" />
                    <span>Desk Lamp</span>
                  </button>

                  <button
                    onClick={() => onToggleObject('bioTerrarium')}
                    className={`px-2.5 py-1 rounded-xl border transition flex items-center gap-1.5 ${
                      config.visibleObjects.bioTerrarium
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                        : 'bg-slate-900 text-slate-500 border-slate-800'
                    }`}
                  >
                    <Sparkles className="w-3 h-3" />
                    <span>Bio-Terrarium</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Tab 4: Object Inspection & Interaction */}
          {activeTab === 'inspect' && (
            <div>
              {selectedObject ? (
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-[#0a1024] p-3 rounded-xl border border-cyan-500/30">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-bold text-white">{selectedObject.name}</span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                        {selectedObject.category}
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 mb-1">{selectedObject.description}</p>
                    <span className="text-[10px] font-mono text-emerald-400">
                      STATUS: {selectedObject.status}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto">
                    {selectedObject.actions.map((act) => (
                      <button
                        key={act.actionId}
                        onClick={() => onExecuteObjectAction(act.actionId, selectedObject.id)}
                        className={`flex-1 sm:flex-initial px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1 ${
                          act.primary
                            ? 'bg-cyan-400 text-slate-950 hover:bg-cyan-300 shadow-md shadow-cyan-500/20'
                            : 'bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700'
                        }`}
                      >
                        <Zap className="w-3 h-3" />
                        <span>{act.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-center py-3 text-slate-400 text-xs">
                  <span>
                    Tap any 3D object in the room (Vyshu, Workstation, Server Rack, Hologram, Lamp) to inspect and interact.
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
