/**
 * Virtual Room Settings and Customization Persistence Service
 * Stores themes, lighting, visible props, accent colors, and camera preferences in localStorage.
 */

export type LightingThemeId = 'cyber-cyan' | 'warm-amber' | 'deep-space' | 'matrix-emerald';
export type SkylineThemeId = 'cyber-city' | 'nebula' | 'deep-night';
export type CameraPresetId = 'overview' | 'vyshu' | 'workstation' | 'servers' | 'top';

export interface RoomCustomizationConfig {
  lightingTheme: LightingThemeId;
  accentColor: string;
  skylineTheme: SkylineThemeId;
  deskLampOn: boolean;
  ambientSoundOn: boolean;
  visibleObjects: {
    serverRack: boolean;
    holoProjector: boolean;
    deskLamp: boolean;
    bioTerrarium: boolean;
    musicTerminal: boolean;
  };
  cameraPreset: CameraPresetId;
  avatarState: 'idle' | 'attentive' | 'speaking' | 'listening';
}

const STORAGE_KEY = 'vyshu_virtual_room_settings_v2';

export const LIGHTING_THEMES: Record<
  LightingThemeId,
  {
    name: string;
    description: string;
    keyLightColor: string;
    ambientColor: string;
    accentLightColor: string;
    intensity: number;
    fogColor: string;
  }
> = {
  'cyber-cyan': {
    name: 'Cyber Neon Cyan',
    description: 'High-tech AI workspace with cool cyan neon and indigo shadows',
    keyLightColor: '#80e5ff',
    ambientColor: '#0a192f',
    accentLightColor: '#00f0ff',
    intensity: 1.2,
    fogColor: '#050914',
  },
  'warm-amber': {
    name: 'Cozy Penthouse Amber',
    description: 'Warm evening lighting with soft amber glow and cozy atmosphere',
    keyLightColor: '#ffcc88',
    ambientColor: '#201208',
    accentLightColor: '#f59e0b',
    intensity: 1.1,
    fogColor: '#0c0704',
  },
  'deep-space': {
    name: 'Deep Cosmos Violet',
    description: 'Mystic interstellar ambient with violet and magenta nebular highlights',
    keyLightColor: '#c084fc',
    ambientColor: '#120524',
    accentLightColor: '#e879f9',
    intensity: 1.0,
    fogColor: '#080312',
  },
  'matrix-emerald': {
    name: 'Matrix Neural Emerald',
    description: 'Quantum data laboratory with emerald luminescent highlights',
    keyLightColor: '#6ee7b7',
    ambientColor: '#041d14',
    accentLightColor: '#10b981',
    intensity: 1.15,
    fogColor: '#020d08',
  },
};

export const ACCENT_COLORS = [
  { id: 'cyan', label: 'Cyan Pulse', hex: '#00f0ff' },
  { id: 'rose', label: 'Ruby Red', hex: '#f43f5e' },
  { id: 'purple', label: 'Violet Glow', hex: '#a855f7' },
  { id: 'emerald', label: 'Neural Green', hex: '#10b981' },
  { id: 'amber', label: 'Solar Amber', hex: '#f59e0b' },
];

export const SKYLINE_THEMES: Record<
  SkylineThemeId,
  { name: string; description: string; baseColor: string; skyGradient: [string, string] }
> = {
  'cyber-city': {
    name: 'Cyberpunk Metropolis',
    description: 'Sprawling high-tech skyline with illuminated skyscrapers',
    baseColor: '#060b1e',
    skyGradient: ['#040612', '#0d1838'],
  },
  'nebula': {
    name: 'Cosmic Nebula Vista',
    description: 'Deep celestial cosmos with glowing star clouds',
    baseColor: '#0a0518',
    skyGradient: ['#060210', '#1c0836'],
  },
  'deep-night': {
    name: 'Minimal Deep Midnight',
    description: 'Pure tranquil midnight studio with subtle horizon glow',
    baseColor: '#04040a',
    skyGradient: ['#020205', '#080b18'],
  },
};

const DEFAULT_CONFIG: RoomCustomizationConfig = {
  lightingTheme: 'cyber-cyan',
  accentColor: '#00f0ff',
  skylineTheme: 'cyber-city',
  deskLampOn: true,
  ambientSoundOn: false,
  visibleObjects: {
    serverRack: true,
    holoProjector: true,
    deskLamp: true,
    bioTerrarium: true,
    musicTerminal: true,
  },
  cameraPreset: 'overview',
  avatarState: 'idle',
};

type Listener = (config: RoomCustomizationConfig) => void;

class VirtualRoomSettingsService {
  private config: RoomCustomizationConfig;
  private listeners: Set<Listener> = new Set();

  constructor() {
    this.config = this.loadConfig();
  }

  private loadConfig(): RoomCustomizationConfig {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          ...DEFAULT_CONFIG,
          ...parsed,
          visibleObjects: {
            ...DEFAULT_CONFIG.visibleObjects,
            ...(parsed.visibleObjects || {}),
          },
        };
      }
    } catch {
      // Fallback
    }
    return { ...DEFAULT_CONFIG };
  }

  public getConfig(): RoomCustomizationConfig {
    return { ...this.config };
  }

  public updateConfig(partial: Partial<RoomCustomizationConfig>): RoomCustomizationConfig {
    this.config = {
      ...this.config,
      ...partial,
      visibleObjects: {
        ...this.config.visibleObjects,
        ...(partial.visibleObjects || {}),
      },
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.config));
    } catch {}
    this.notify();
    return this.config;
  }

  public toggleObject(key: keyof RoomCustomizationConfig['visibleObjects']): boolean {
    const nextVal = !this.config.visibleObjects[key];
    this.updateConfig({
      visibleObjects: {
        ...this.config.visibleObjects,
        [key]: nextVal,
      },
    });
    return nextVal;
  }

  public toggleDeskLamp(): boolean {
    const next = !this.config.deskLampOn;
    this.updateConfig({ deskLampOn: next });
    return next;
  }

  public resetToDefaults(): RoomCustomizationConfig {
    this.config = { ...DEFAULT_CONFIG };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.config));
    } catch {}
    this.notify();
    return this.config;
  }

  public subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify(): void {
    this.listeners.forEach((fn) => {
      try {
        fn(this.config);
      } catch {}
    });
  }
}

export const virtualRoomSettingsService = new VirtualRoomSettingsService();
