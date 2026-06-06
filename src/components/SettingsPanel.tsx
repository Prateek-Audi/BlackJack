import { useEffect, useState } from 'react';
import { Volume2, VolumeX, Music, X } from 'lucide-react';
import { isMusicEnabled, isSoundEnabled, setMusicEnabled, setSoundEnabled, syncBackgroundMusic } from '../lib/audio';

interface SettingsPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SettingsPanel({ isOpen, onClose }: SettingsPanelProps) {
  const [soundEnabledState, setSoundEnabledState] = useState(false);
  const [musicEnabledState, setMusicEnabledState] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setSoundEnabledState(isSoundEnabled());
    setMusicEnabledState(isMusicEnabled());
  }, [isOpen]);

  useEffect(() => {
    if (musicEnabledState) {
      syncBackgroundMusic();
    }
  }, [musicEnabledState]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-background/80 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-card border-2 border-border rounded-lg shadow-2xl max-w-md w-full p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-medium">Settings</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-secondary/50 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-secondary/30 rounded-lg">
            <div className="flex items-center gap-3">
              {soundEnabledState ? (
                <Volume2 className="w-5 h-5 text-primary" />
              ) : (
                <VolumeX className="w-5 h-5 text-muted-foreground" />
              )}
              <div>
                <h3 className="font-medium">Sound Effects</h3>
                <p className="text-sm text-muted-foreground">Card dealing and action sounds</p>
              </div>
            </div>
            <button
              onClick={() => {
                const next = !soundEnabledState;
                setSoundEnabledState(next);
                setSoundEnabled(next);
              }}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${soundEnabledState ? 'bg-primary' : 'bg-muted'
                }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-foreground transition-transform ${soundEnabledState ? 'translate-x-6' : 'translate-x-1'
                  }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between p-4 bg-secondary/30 rounded-lg">
            <div className="flex items-center gap-3">
              {musicEnabledState ? (
                <Music className="w-5 h-5 text-primary" />
              ) : (
                <Music className="w-5 h-5 text-muted-foreground opacity-70" />
              )}
              <div>
                <h3 className="font-medium">Background Music</h3>
                <p className="text-sm text-muted-foreground">Casino ambient music</p>
              </div>
            </div>
            <button
              onClick={() => {
                const next = !musicEnabledState;
                setMusicEnabledState(next);
                setMusicEnabled(next);
              }}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${musicEnabledState ? 'bg-primary' : 'bg-muted'
                }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-foreground transition-transform ${musicEnabledState ? 'translate-x-6' : 'translate-x-1'
                  }`}
              />
            </button>
          </div>

          <div className="p-4 bg-primary/10 border border-primary/40 rounded-lg">
            <p className="text-sm text-muted-foreground">
              Sound effects and music are now supported using the browser audio engine. Toggle them
              on or off here.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
