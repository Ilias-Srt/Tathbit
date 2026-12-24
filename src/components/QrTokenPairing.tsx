import { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import jsQR from 'jsqr';
import { Camera, Check, Copy, QrCode, Upload, X } from 'lucide-react';
import type { TranslationDict } from '../i18n/en';
import { decodeQrToken, encodeQrToken } from '../sync/githubGistSync';

interface QrTokenPairingProps {
  currentToken: string | null;
  t: TranslationDict;
  onTokenScanned: (token: string) => void;
  onClose: () => void;
}

export function QrTokenPairing({
  currentToken,
  t,
  onTokenScanned,
  onClose,
}: QrTokenPairingProps) {
  const [tab, setTab] = useState<'show' | 'scan'>(currentToken ? 'show' : 'scan');
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);
  const [pasteValue, setPasteValue] = useState('');

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Local offline QR code generation (zero external web services)
  useEffect(() => {
    if (tab !== 'show' || !currentToken) return;
    let cancelled = false;
    QRCode.toDataURL(encodeQrToken(currentToken), {
      width: 240,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: { dark: '#111827', light: '#FFFFFF' },
    })
      .then((url) => {
        if (!cancelled) setQrDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setQrDataUrl('');
      });
    return () => {
      cancelled = true;
    };
  }, [tab, currentToken]);

  const stopCamera = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) track.stop();
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    return () => stopCamera();
  }, []);

  const startCamera = async () => {
    setScanError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setScanError(t.sync.cameraUnavailable);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraActive(true);
      requestAnimationFrame(() => {
        const video = videoRef.current;
        if (!video) return;
        video.srcObject = stream;
        void video.play();
        const tick = () => {
          const v = videoRef.current;
          const c = canvasRef.current;
          if (!v || !c || !streamRef.current) return;
          if (v.readyState === v.HAVE_ENOUGH_DATA && v.videoWidth > 0) {
            c.width = v.videoWidth;
            c.height = v.videoHeight;
            const ctx = c.getContext('2d', { willReadFrequently: true });
            if (ctx) {
              ctx.drawImage(v, 0, 0, c.width, c.height);
              const imgData = ctx.getImageData(0, 0, c.width, c.height);
              const code = jsQR(imgData.data, imgData.width, imgData.height);
              if (code?.data) {
                const extracted = decodeQrToken(code.data);
                if (extracted.length >= 10) {
                  stopCamera();
                  onTokenScanned(extracted);
                  return;
                }
              }
            }
          }
          rafRef.current = requestAnimationFrame(tick);
        };
        rafRef.current = requestAnimationFrame(tick);
      });
    } catch {
      setScanError(t.sync.cameraUnavailable);
    }
  };

  const handleImageFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setScanError(null);
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      try {
        const c = document.createElement('canvas');
        c.width = img.width;
        c.height = img.height;
        const ctx = c.getContext('2d');
        if (!ctx) throw new Error('Canvas unavailable');
        ctx.drawImage(img, 0, 0);
        const imgData = ctx.getImageData(0, 0, c.width, c.height);
        const code = jsQR(imgData.data, imgData.width, imgData.height);
        if (code?.data) {
          onTokenScanned(decodeQrToken(code.data));
        } else {
          setScanError(t.sync.qrDecodeFailed);
        }
      } catch {
        setScanError(t.sync.qrDecodeFailed);
      } finally {
        URL.revokeObjectURL(url);
        e.target.value = '';
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      setScanError(t.sync.qrDecodeFailed);
    };
    img.src = url;
  };

  return (
    <div className="qr-pairing-panel">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
        <div className="compare-tabs">
          {currentToken && (
            <button
              type="button"
              className={`pill-btn ${tab === 'show' ? 'active' : ''}`}
              onClick={() => {
                stopCamera();
                setTab('show');
              }}
            >
              <QrCode size={13} />
              <span>{t.sync.qrShowTab}</span>
            </button>
          )}
          <button
            type="button"
            className={`pill-btn ${tab === 'scan' ? 'active' : ''}`}
            onClick={() => setTab('scan')}
          >
            <Camera size={13} />
            <span>{t.sync.qrScanTab}</span>
          </button>
        </div>

        <button
          type="button"
          className="mini-btn"
          onClick={() => {
            stopCamera();
            onClose();
          }}
          aria-label={t.notebook.close}
        >
          <X size={14} />
        </button>
      </div>

      {tab === 'show' && currentToken ? (
        <div className="qr-show-box">
          <p className="qr-helper-text">{t.sync.qrShowHint}</p>
          {qrDataUrl && (
            <div className="qr-image-frame">
              <img src={qrDataUrl} alt="Tathbit Sync QR Code" width={220} height={220} />
            </div>
          )}
          <button
            type="button"
            className="icon-btn"
            onClick={async () => {
              await navigator.clipboard.writeText(currentToken);
              setCopied(true);
              setTimeout(() => setCopied(false), 2000);
            }}
          >
            {copied ? <Check size={14} /> : <Copy size={14} />}
            <span>{copied ? t.verse.copied : t.sync.copyTokenBtn}</span>
          </button>
        </div>
      ) : (
        <div className="qr-scan-box">
          <p className="qr-helper-text">{t.sync.qrScanHint}</p>

          {scanError && <div className="alert-banner error">{scanError}</div>}

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
            {!cameraActive ? (
              <button type="button" className="icon-btn primary" onClick={startCamera}>
                <Camera size={14} />
                <span>{t.sync.startCameraBtn}</span>
              </button>
            ) : (
              <button type="button" className="icon-btn" onClick={stopCamera}>
                <X size={14} />
                <span>{t.sync.stopCameraBtn}</span>
              </button>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={handleImageFile}
            />
            <button
              type="button"
              className="icon-btn"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload size={14} />
              <span>{t.sync.scanImageBtn}</span>
            </button>
          </div>

          {cameraActive && (
            <div className="qr-camera-viewport">
              <video ref={videoRef} playsInline muted className="qr-video" />
              <canvas ref={canvasRef} style={{ display: 'none' }} />
            </div>
          )}

          {/* Copy-Paste Fallback */}
          <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', marginTop: '0.35rem' }}>
            <input
              type="password"
              className="form-field"
              style={{ flex: '1 1 180px' }}
              placeholder={t.sync.tokenPlaceholder}
              value={pasteValue}
              onChange={(e) => setPasteValue(e.target.value)}
            />
            <button
              type="button"
              className="icon-btn primary"
              disabled={pasteValue.trim().length < 10}
              onClick={() => {
                stopCamera();
                onTokenScanned(decodeQrToken(pasteValue));
              }}
            >
              {t.sync.connectBtn}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
