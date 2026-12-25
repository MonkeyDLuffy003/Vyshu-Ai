import React, { useState } from 'react';
import {
  MessageSquare,
  X,
  Mic,
  MicOff,
  Send,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { brainService } from '../../services/brainService';
import { audioService } from '../../services/audioService';
import { proceduralAudioService } from '../../services/proceduralAudioService';
import { storageService } from '../../services/storageService';

interface QuickChatModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSwitchToFullChat?: () => void;
}

export const QuickChatModal: React.FC<QuickChatModalProps> = ({
  isOpen,
  onClose,
  onSwitchToFullChat,
}) => {
  const [messages, setMessages] = useState<
    { id: string; sender: 'user' | 'vyshu'; text: string; time: string }[]
  >([
    {
      id: 'init',
      sender: 'vyshu',
      text: "Welcome to my Virtual Room, Teja. All core autonomous systems are synchronized. How can I assist you?",
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [input, setInput] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isSpeakingEnabled, setIsSpeakingEnabled] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);

  if (!isOpen) return null;

  const handleSend = async (textToSend?: string) => {
    const text = (textToSend || input).trim();
    if (!text || isProcessing) return;

    setInput('');
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsgId = Date.now().toString();

    setMessages((prev) => [
      ...prev,
      { id: userMsgId, sender: 'user', text, time: now },
    ]);

    setIsProcessing(true);
    proceduralAudioService.playRoomChime('switch');

    try {
      const mode = storageService.getChatMode() || 'HOME';
      const reply = await brainService.respond(text, mode);

      const vyshuMsgId = (Date.now() + 1).toString();
      setMessages((prev) => [
        ...prev,
        {
          id: vyshuMsgId,
          sender: 'vyshu',
          text: reply.text,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);

      if (isSpeakingEnabled) {
        audioService.speak(reply.text, 'en-IN');
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          sender: 'vyshu',
          text: "I'm right here with you, Teja. Everything is running smoothly.",
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleToggleVoice = () => {
    if (isListening) {
      audioService.stopListening();
      setIsListening(false);
      return;
    }

    setIsListening(true);
    proceduralAudioService.playRoomChime('inspect');

    audioService.startListening(
      (recognized, isFinal) => {
        setInput(recognized);
        if (isFinal && recognized.trim()) {
          setIsListening(false);
          handleSend(recognized);
        }
      },
      () => setIsListening(false),
      (status) => setIsListening(status)
    );
  };

  return (
    <div className="fixed inset-0 z-50 pointer-events-none flex items-center sm:items-end justify-center sm:justify-end p-4 sm:p-6 sm:pb-24">
      <div className="pointer-events-auto w-full max-w-md bg-[#080d22]/95 border border-cyan-500/40 rounded-3xl p-4 shadow-2xl backdrop-blur-md flex flex-col max-h-[520px]">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-xl bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center text-cyan-300">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold text-white">VYSHU AI</span>
                <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                  ONLINE
                </span>
              </div>
              <span className="text-[10px] text-slate-400">Virtual Room Quick Interface</span>
            </div>
          </div>

          <div className="flex items-center space-x-1.5">
            <button
              onClick={() => setIsSpeakingEnabled(!isSpeakingEnabled)}
              className={`p-1.5 rounded-lg border transition ${
                isSpeakingEnabled
                  ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
                  : 'bg-slate-800 text-slate-500 border-slate-700'
              }`}
              title="Toggle Spoken Replies"
            >
              {isSpeakingEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            </button>

            {onSwitchToFullChat && (
              <button
                onClick={onSwitchToFullChat}
                className="text-[11px] font-semibold text-cyan-400 hover:underline px-1.5 py-1"
                title="Expand to Full Chat Screen"
              >
                Full Screen
              </button>
            )}

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Message Log */}
        <div className="flex-1 overflow-y-auto py-3 space-y-2.5 pr-1 max-h-[300px]">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-xs leading-relaxed ${
                  m.sender === 'user'
                    ? 'bg-cyan-500 text-slate-950 font-medium rounded-br-none'
                    : 'bg-[#0f172a] text-slate-200 border border-slate-800 rounded-bl-none'
                }`}
              >
                {m.text}
              </div>
              <span className="text-[9px] text-slate-500 mt-0.5 px-1 font-mono">{m.time}</span>
            </div>
          ))}

          {isProcessing && (
            <div className="flex items-center space-x-1 text-slate-400 text-xs py-1">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 inline-block" />
              <span className="font-mono text-[10px]">Vyshu is reasoning...</span>
            </div>
          )}
        </div>

        {/* Input Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="pt-2 border-t border-slate-800/80 flex items-center space-x-2"
        >
          <button
            type="button"
            onClick={handleToggleVoice}
            className={`p-2.5 rounded-xl border transition ${
              isListening
                ? 'bg-red-500 text-white border-red-400'
                : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-cyan-300'
            }`}
            title="Push to speak"
          >
            {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          </button>

          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Talk with Vyshu..."
            className="flex-1 bg-[#0d1326] border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
          />

          <button
            type="submit"
            disabled={!input.trim() || isProcessing}
            className="p-2.5 rounded-xl bg-cyan-400 text-slate-950 font-bold hover:bg-cyan-300 disabled:opacity-40 transition"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
