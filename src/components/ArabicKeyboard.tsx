import { useState } from 'react';
import { Delete, Space, X } from 'lucide-react';
import type { TranslationDict } from '../i18n/en';

interface ArabicKeyboardProps {
  t: TranslationDict;
  onInsert: (char: string) => void;
  onBackspace: () => void;
  onClear: () => void;
  onClose: () => void;
}

const LETTER_ROWS: string[][] = [
  ['ض', 'ص', 'ث', 'ق', 'ف', 'غ', 'ع', 'ه', 'خ', 'ح', 'ج', 'د'],
  ['ش', 'س', 'ي', 'ب', 'ل', 'ا', 'ت', 'ن', 'م', 'ك', 'ط'],
  ['ئ', 'ء', 'ؤ', 'ر', 'لا', 'ى', 'ة', 'و', 'ز', 'ظ', 'ذ'],
  ['أ', 'إ', 'آ', 'ٱ'],
];

const TASHKEEL_KEYS: Array<{ char: string; label: string }> = [
  { char: '\u064E', label: 'ـَ' },
  { char: '\u064F', label: 'ـُ' },
  { char: '\u0650', label: 'ـِ' },
  { char: '\u0652', label: 'ـْ' },
  { char: '\u0651', label: 'ـّ' },
  { char: '\u064B', label: 'ـً' },
  { char: '\u064C', label: 'ـٌ' },
  { char: '\u064D', label: 'ـٍ' },
  { char: '\u0670', label: 'ـٰ' },
];

export function ArabicKeyboard({
  t,
  onInsert,
  onBackspace,
  onClear,
  onClose,
}: ArabicKeyboardProps) {
  const [showTashkeel, setShowTashkeel] = useState(false);

  return (
    <div className="arabic-keyboard-panel" role="region" aria-label={t.search.keyboardTitle}>
      <div className="arabic-keyboard-header">
        <span className="arabic-keyboard-title">{t.search.keyboardTitle}</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <button
            type="button"
            className={`mini-btn ${showTashkeel ? 'active-chip' : ''}`}
            onClick={() => setShowTashkeel((v) => !v)}
          >
            {t.search.keyboardTashkeelToggle}
          </button>
          <button type="button" className="mini-btn" onClick={onClose} aria-label={t.notebook.close}>
            <X size={13} />
          </button>
        </div>
      </div>

      {showTashkeel && (
        <div className="kbd-row kbd-tashkeel-row" dir="rtl" lang="ar">
          {TASHKEEL_KEYS.map((k) => (
            <button
              key={k.char}
              type="button"
              className="kbd-key kbd-key-tashkeel"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => onInsert(k.char)}
            >
              {k.label}
            </button>
          ))}
        </div>
      )}

      <div className="kbd-rows" dir="rtl" lang="ar">
        {LETTER_ROWS.map((row, rIdx) => (
          <div key={rIdx} className="kbd-row">
            {row.map((ch) => (
              <button
                key={ch}
                type="button"
                className="kbd-key"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => onInsert(ch)}
              >
                {ch}
              </button>
            ))}
            {rIdx === 3 && (
              <>
                <button
                  type="button"
                  className="kbd-key kbd-key-wide"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => onInsert(' ')}
                  title={t.search.keyboardSpace}
                >
                  <Space size={15} />
                  <span>{t.search.keyboardSpace}</span>
                </button>
                <button
                  type="button"
                  className="kbd-key kbd-key-action"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={onBackspace}
                  title={t.search.keyboardBackspace}
                >
                  <Delete size={15} />
                </button>
                <button
                  type="button"
                  className="kbd-key kbd-key-action"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={onClear}
                >
                  {t.search.clear}
                </button>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
