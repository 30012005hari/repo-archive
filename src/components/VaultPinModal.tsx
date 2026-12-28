import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, Unlock, Delete, X, ShieldCheck } from 'lucide-react';
import { hashPin } from '../lib/storage';
import { JaggedFrame } from './JaggedFrame';

export function VaultPinModal({
  open,
  mode,
  storedHash,
  onClose,
  onSetPin,
  onUnlockSuccess,
  onRemovePin,
}: {
  open: boolean;
  mode: 'setup' | 'unlock' | 'change';
  storedHash: string;
  onClose: () => void;
  onSetPin: (hash: string) => void;
  onUnlockSuccess: () => void;
  onRemovePin: () => void;
}) {
  const [digits, setDigits] = useState('');
  const [firstPin, setFirstPin] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [shakeKey, setShakeKey] = useState(0);

  useEffect(() => {
    if (open) {
      setDigits('');
      setFirstPin(null);
      setError('');
    }
  }, [open, mode]);

  const triggerError = (msg: string) => {
    setError(msg);
    setDigits('');
    setShakeKey((k) => k + 1);
  };

  const handleSubmit = async (pinValue: string) => {
    if (pinValue.length < 4) {
      triggerError('Enter at least 4 digits');
      return;
    }
    if (mode === 'unlock') {
      const h = await hashPin(pinValue);
      if (h === storedHash) {
        onUnlockSuccess();
        onClose();
      } else {
        triggerError('Wrong PIN — try again');
      }
      return;
    }
    // setup or change (2-step confirm)
    if (!firstPin) {
      setFirstPin(pinValue);
      setDigits('');
      setError('');
    } else if (pinValue !== firstPin) {
      setFirstPin(null);
      triggerError('PINs did not match — start over');
    } else {
      const h = await hashPin(pinValue);
      onSetPin(h);
      onClose();
    }
  };

  const pressDigit = (d: string) => {
    if (digits.length >= 6) return;
    setError('');
    const next = digits + d;
    setDigits(next);
    if (mode === 'unlock' && next.length === 4 && storedHash) {
      // Auto-check at 4 digits if user picked a 4-digit PIN (never clears on wrong if longer!)
      void hashPin(next).then((h) => {
        if (h === storedHash) {
          onUnlockSuccess();
          onClose();
        }
      });
    }
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') {
        e.preventDefault();
        pressDigit(e.key);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        setDigits((d) => d.slice(0, -1));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        void handleSubmit(digits);
      } else if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const title =
    mode === 'unlock'
      ? 'Unlock Vault'
      : firstPin
      ? 'Confirm PIN'
      : mode === 'change'
      ? 'New Vault PIN'
      : 'Set Vault PIN';

  const subtitle =
    mode === 'unlock'
      ? 'Enter your 4–6 digit PIN to reveal private dossiers.'
      : firstPin
      ? 'Re-enter the same PIN to confirm.'
      : 'Choose a 4–6 digit PIN (stored hashed locally).';

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[55] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/75 glass-backdrop"
          />

          <motion.div
            key={shakeKey}
            role="dialog"
            aria-modal="true"
            initial={{ opacity: 0, scale: 0.94, x: shakeKey ? -8 : 0 }}
            animate={{ opacity: 1, scale: 1, x: shakeKey ? [0, -10, 10, -6, 6, 0] : 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: shakeKey ? 0.32 : 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full max-w-[360px] paper-sheet p-6 text-[#1a1e1a]"
          >
            <JaggedFrame variant={2} stroke="rgba(255,255,255,0.85)" />
            <div className="relative z-10 flex flex-col items-center text-center">
              <button
                type="button"
                onClick={onClose}
                aria-label="Close PIN modal"
                className="absolute -top-1 -right-1 w-8 h-8 rounded-full border border-[#1a1e1a]/25 flex items-center justify-center cursor-pointer hover:bg-[#1a1e1a] hover:text-white transition-colors bg-transparent"
              >
                <X className="w-4 h-4" />
              </button>

              <div
                className={`w-12 h-12 rounded-full flex items-center justify-center mb-3 border-2 ${
                  mode === 'unlock'
                    ? 'bg-[#b42323] border-[#1a1e1a] text-white'
                    : 'bg-[#175c3c] border-[#1a1e1a] text-white'
                }`}
              >
                {mode === 'unlock' ? <Lock className="w-5 h-5" /> : <ShieldCheck className="w-5 h-5" />}
              </div>

              <h3 className="font-display text-3xl leading-none m-0">{title}</h3>
              <p className="font-editorial text-[15px] text-[#525d51] mt-2 mb-4 max-w-[260px]">
                {subtitle}
              </p>

              {/* Digit dot indicators */}
              <div className="flex items-center justify-center gap-3 mb-2 h-7">
                {[0, 1, 2, 3, 4, 5].map((i) => {
                  const filled = i < digits.length;
                  const show = i < 4 || digits.length > i;
                  if (!show) return null;
                  return (
                    <span
                      key={i}
                      className={`w-3.5 h-3.5 rounded-full border-2 transition-all duration-150 ${
                        filled
                          ? 'bg-[#1a1e1a] border-[#1a1e1a] scale-110'
                          : 'bg-white/60 border-[#525d51]/60'
                      }`}
                    />
                  );
                })}
              </div>

              <div className="min-h-[20px] mb-3 font-mono-tech text-[11px] font-bold text-[#b42323]">
                {error}
              </div>

              {/* Tactile Keypad */}
              <div className="grid grid-cols-3 gap-2 w-full max-w-[250px] mb-4">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => pressDigit(d)}
                    className="h-12 font-display text-2xl bg-white/75 border-2 border-[#1a1e1a]/25 hover:border-[#1a1e1a] hover:bg-white active:scale-95 text-[#1a1e1a] cursor-pointer transition-all"
                  >
                    {d}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setDigits('')}
                  className="h-12 font-mono-tech text-[10.5px] font-bold uppercase bg-white/40 border-2 border-[#1a1e1a]/20 hover:border-[#1a1e1a] text-[#525d51] cursor-pointer transition-all"
                >
                  Clear
                </button>
                <button
                  type="button"
                  onClick={() => pressDigit('0')}
                  className="h-12 font-display text-2xl bg-white/75 border-2 border-[#1a1e1a]/25 hover:border-[#1a1e1a] hover:bg-white active:scale-95 text-[#1a1e1a] cursor-pointer transition-all"
                >
                  0
                </button>
                <button
                  type="button"
                  onClick={() => setDigits((d) => d.slice(0, -1))}
                  aria-label="Backspace"
                  className="h-12 flex items-center justify-center bg-white/40 border-2 border-[#1a1e1a]/20 hover:border-[#1a1e1a] text-[#1a1e1a] cursor-pointer transition-all"
                >
                  <Delete className="w-5 h-5" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => void handleSubmit(digits)}
                className="cta-cut w-full max-w-[250px] py-2.5 font-display text-xl tracking-wider border-0 cursor-pointer inline-flex items-center justify-center gap-2"
              >
                {mode === 'unlock' ? (
                  <>
                    <Unlock className="w-4 h-4" /> Unlock
                  </>
                ) : firstPin ? (
                  'Save & Lock'
                ) : (
                  'Continue'
                )}
              </button>

              {mode === 'change' && storedHash && (
                <button
                  type="button"
                  onClick={() => {
                    onRemovePin();
                    onClose();
                  }}
                  className="mt-3 font-mono-tech text-[10.5px] uppercase text-[#b42323] underline underline-offset-4 bg-transparent border-0 cursor-pointer"
                >
                  Remove PIN protection
                </button>
              )}

              <span className="mt-3 font-mono-tech text-[9.5px] text-[#627061]">
                Client-side privacy lock · SHA-256 stored locally
              </span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
