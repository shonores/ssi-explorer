import { BookOpen, RotateCcw, HelpCircle, Sun, Moon } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import type { ProtocolId } from '../../types';

const FORMATS: { id: ProtocolId; label: string; short: string; activeColor: string }[] = [
  { id: 'generic', label: 'Generic SSI',       short: 'Generic', activeColor: 'bg-gray-600 text-white' },
  { id: 'mdoc',    label: 'mDoc / ISO 18013-5', short: 'mDoc',    activeColor: 'bg-blue-700 text-white' },
  { id: 'sdjwt',   label: 'SD-JWT VC',          short: 'SD-JWT',  activeColor: 'bg-orange-600 text-white' },
  { id: 'w3cvc',   label: 'W3C VC 2.0',         short: 'W3C VC',  activeColor: 'bg-violet-700 text-white' },
];

const PROFILES: { id: ProtocolId; label: string; short: string; activeColor: string }[] = [
  { id: 'eudi',  label: 'EUDI Wallet',  short: 'EUDI',  activeColor: 'bg-blue-900 text-yellow-300' },
  { id: 'apple', label: 'Apple Wallet', short: 'Apple', activeColor: 'bg-gray-800 text-white border border-gray-500' },
];

export function HeaderBar() {
  const { protocol, setProtocol, toggleLegend, toggleHelp, toggleDarkMode, darkMode, setActiveFlow } = useAppStore();

  return (
    <div className="bg-gray-900 border-b border-gray-700 flex-shrink-0">
      {/* ── Single compact row ── */}
      <div className="flex items-center gap-2 px-3 h-12 sm:h-14 min-w-0">

        {/* Logo */}
        <div className="flex items-center gap-1.5 flex-shrink-0">
          <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-md bg-blue-600 flex items-center justify-center">
            <span className="text-white text-[10px] sm:text-xs font-bold">SSI</span>
          </div>
          <span className="text-white font-semibold text-xs hidden md:block">SSI Explorer</span>
        </div>

        <div className="w-px h-5 bg-gray-700 flex-shrink-0" />

        {/* Format buttons — scrollable on mobile */}
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar flex-1 min-w-0">
          {/* "Format" label — desktop only */}
          <span className="text-[9px] text-gray-600 uppercase tracking-wider flex-shrink-0 hidden sm:block mr-0.5">
            Format
          </span>

          {FORMATS.map(f => (
            <button
              key={f.id}
              onClick={() => setProtocol(f.id)}
              title={f.label}
              className={`flex-shrink-0 px-2 sm:px-2.5 py-0.5 sm:py-1 rounded text-[10px] sm:text-[11px] font-medium transition-all ${
                protocol === f.id
                  ? f.activeColor
                  : 'bg-gray-700/50 text-gray-400 active:bg-gray-600'
              }`}
            >
              {/* Short on mobile, full on sm+ */}
              <span className="sm:hidden">{f.short}</span>
              <span className="hidden sm:inline">{f.label}</span>
            </button>
          ))}

          {/* Divider */}
          <div className="w-px h-4 bg-gray-700 flex-shrink-0 mx-0.5" />

          {/* "Profile" label — desktop only */}
          <span className="text-[9px] text-gray-600 uppercase tracking-wider flex-shrink-0 hidden sm:block mr-0.5">
            Profile
          </span>

          {PROFILES.map(p => (
            <button
              key={p.id}
              onClick={() => setProtocol(p.id)}
              title={p.label}
              className={`flex-shrink-0 px-2 sm:px-2.5 py-0.5 sm:py-1 rounded text-[10px] sm:text-[11px] font-medium transition-all ${
                protocol === p.id
                  ? p.activeColor
                  : 'bg-gray-700/50 text-gray-400 active:bg-gray-600'
              }`}
            >
              <span className="sm:hidden">{p.short}</span>
              <span className="hidden sm:inline">{p.label}</span>
            </button>
          ))}
        </div>

        {/* Controls — always icons, text on sm+ */}
        <div className="flex items-center gap-0.5 sm:gap-1 flex-shrink-0">
          <button
            onClick={toggleLegend}
            className="p-2 rounded text-gray-400 active:bg-gray-700 sm:hover:bg-gray-700 transition-colors"
            title="Legend"
          >
            <BookOpen size={15} />
          </button>
          <button
            onClick={() => setActiveFlow(null)}
            className="p-2 rounded text-gray-400 active:bg-gray-700 sm:hover:bg-gray-700 transition-colors"
            title="Reset"
          >
            <RotateCcw size={15} />
          </button>
          <button
            onClick={toggleHelp}
            className="p-2 rounded text-gray-400 active:bg-gray-700 sm:hover:bg-gray-700 transition-colors"
            title="Help"
          >
            <HelpCircle size={15} />
          </button>
          <button
            onClick={toggleDarkMode}
            className="p-2 rounded text-gray-400 active:bg-gray-700 sm:hover:bg-gray-700 transition-colors"
            title={darkMode ? 'Light mode' : 'Dark mode'}
          >
            {darkMode ? <Sun size={15} /> : <Moon size={15} />}
          </button>
        </div>
      </div>
    </div>
  );
}
