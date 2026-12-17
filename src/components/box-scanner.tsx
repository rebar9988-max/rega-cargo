import { useEffect, useRef, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "@tanstack/react-router";
import { Flashlight, Pause, Play, ScanLine, SwitchCamera } from "lucide-react";
import { Icon, Input, Modal } from "./ui";
import { useI18n } from "@/lib/i18n";
import { testAppNavCopy } from "@/lib/test-app-nav-copy";

/** The Test App's box scanner on real data: a read code opens the existing /track lookup. */
type Detector = { detect(source: HTMLVideoElement): Promise<{ rawValue?: string }[]> };
type DetectorCtor = new (options: { formats: string[] }) => Detector;
const FORMATS = ["qr_code", "ean_13", "ean_8", "code_128", "code_39", "upc_a", "upc_e"];
const MAX_CODE = 120;

export function ScanButton() {
  const { lang } = useI18n();
  const c = testAppNavCopy(lang);
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="rl-ta-scanbtn" aria-label={c.scan} onClick={() => setOpen(true)}>
        <Icon as={ScanLine} />
      </button>
      {/* Portal: the button sits in the header's LTR-isolated row; the sheet follows the page. */}
      {open ? createPortal(<BoxScanner onClose={() => setOpen(false)} />, document.body) : null}
    </>
  );
}

function BoxScanner({ onClose }: { onClose: () => void }) {
  const { lang } = useI18n();
  const c = testAppNavCopy(lang);
  const navigate = useNavigate();
  const video = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const paused = useRef(false);
  const [facing, setFacing] = useState<"environment" | "user">("environment");
  const [status, setStatus] = useState<string | null>(c.scanOpening);
  const [isPaused, setPaused] = useState(false);
  const [torch, setTorch] = useState(false);
  const [code, setCode] = useState("");
  const [error, setError] = useState(false);

  function found(value: string) {
    const id = value.trim().slice(0, MAX_CODE);
    if (!id) return;
    onClose();
    void navigate({ to: "/track", search: { id } });
  }

  useEffect(() => {
    let cancelled = false;
    let timer: number | undefined;
    const el = video.current;
    if (!navigator.mediaDevices?.getUserMedia) {
      setStatus(c.scanNoCamera);
      return;
    }
    setStatus(c.scanOpening);
    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: facing }, audio: false })
      .then((media) => {
        if (cancelled) {
          media.getTracks().forEach((track) => track.stop());
          return;
        }
        stream.current = media;
        if (!el) return;
        el.srcObject = media;
        void el.play().catch(() => undefined);
        const Ctor = (window as unknown as { BarcodeDetector?: DetectorCtor }).BarcodeDetector;
        if (!Ctor) {
          setStatus(c.scanNoDetector);
          return;
        }
        setStatus(null);
        const detector = new Ctor({ formats: FORMATS });
        timer = window.setInterval(() => {
          if (paused.current || el.readyState < 2) return;
          detector
            .detect(el)
            .then((codes) => {
              const value = codes[0]?.rawValue;
              if (value && !cancelled) found(value);
            })
            .catch(() => undefined);
        }, 350);
      })
      .catch(() => {
        if (!cancelled) setStatus(c.scanDenied);
      });
    return () => {
      cancelled = true;
      if (timer) window.clearInterval(timer);
      stream.current?.getTracks().forEach((track) => track.stop());
      stream.current = null;
      if (el) el.srcObject = null;
      setTorch(false);
    };
    // Restart only when the camera direction changes; copy follows the language at render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [facing]);

  function togglePause() {
    paused.current = !paused.current;
    setPaused(paused.current);
    const el = video.current;
    if (!el) return;
    if (paused.current) el.pause();
    else void el.play().catch(() => undefined);
  }

  function toggleTorch() {
    const track = stream.current?.getVideoTracks()[0];
    if (!track) return;
    const next = !torch;
    track
      .applyConstraints({ advanced: [{ torch: next } as MediaTrackConstraintSet] })
      .then(() => setTorch(next))
      .catch(() => undefined);
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!code.trim()) {
      setError(true);
      return;
    }
    found(code);
  }

  return (
    <Modal open onClose={onClose} title={c.scanTitle} bottomSheet className="rl-ta-scan">
      <div className="rl-ta-viewfinder">
        <video ref={video} playsInline muted />
        {status ? <p className="rl-ta-vf-empty" role="status">{status}</p> : null}
        <div className="rl-ta-vf-frame" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
        </div>
        <p className="rl-ta-vf-hint">{c.scanHint}</p>
      </div>
      <div className="rl-ta-scan-ctrls">
        <button type="button" aria-label={c.scanTorch} aria-pressed={torch} onClick={toggleTorch}>
          <Icon as={Flashlight} />
        </button>
        <button type="button" data-main aria-label={c.scanPause} aria-pressed={isPaused} onClick={togglePause}>
          <Icon as={isPaused ? Play : Pause} />
        </button>
        <button
          type="button"
          aria-label={c.scanFlip}
          onClick={() => setFacing((f) => (f === "environment" ? "user" : "environment"))}
        >
          <Icon as={SwitchCamera} />
        </button>
      </div>
      <form className="rl-ta-scan-manual" onSubmit={submit} noValidate>
        <Input
          dir="auto"
          value={code}
          maxLength={MAX_CODE}
          autoComplete="off"
          placeholder={c.scanManual}
          aria-label={c.scanManual}
          aria-invalid={error || undefined}
          onChange={(event) => {
            setCode(event.target.value);
            setError(false);
          }}
        />
        <button type="submit" className="rl-button" data-variant="primary">
          {c.scanGo}
        </button>
        {error ? (
          <p role="alert" className="rl-ta-scan-error">
            {c.scanEmpty}
          </p>
        ) : null}
      </form>
    </Modal>
  );
}
