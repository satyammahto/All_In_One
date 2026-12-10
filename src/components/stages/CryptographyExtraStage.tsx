import React, { useMemo, useState } from 'react';
import { ShieldAlert, ShieldCheck } from 'lucide-react';
import {
  computeBlockCipherPreview,
  computeSaltedPasswordRows,
  verifyEducationalSignature,
} from '../../engine/simulationsExtra';
import { Lesson } from '../../types/course';
import { MovingPacket } from './MotionPrimitives';

interface CryptographyExtraStageProps {
  lesson: Lesson;
  stepIndex: number;
  isPaused: boolean;
}

export const CryptographyExtraStage: React.FC<CryptographyExtraStageProps> = ({
  lesson,
  stepIndex,
  isPaused,
}) => {
  // 1. Symmetric Block Cipher mode
  const [cipherModeOverride, setCipherModeOverride] = useState<'ECB' | 'AES-GCM' | null>(null);
  const [blockText, setBlockText] = useState('PAY $500');

  // 2. Digital Signature tamper toggle
  const [tamperedOverride, setTamperedOverride] = useState<boolean | null>(null);

  // 3. Password Salting toggle
  const [saltedOverride, setSaltedOverride] = useState<boolean | null>(null);
  const [passwordInput, setPasswordInput] = useState('sunshine123');

  const cipherMode: 'ECB' | 'AES-GCM' =
    cipherModeOverride ?? (stepIndex >= 1 ? 'AES-GCM' : 'ECB');
  const cipherPreview = useMemo(
    () => computeBlockCipherPreview(blockText, blockText, cipherMode),
    [blockText, cipherMode]
  );

  const isTampered = tamperedOverride ?? stepIndex === 2;
  const originalContract = 'Transfer $250 to Studio Press';
  const receivedContract = isTampered
    ? 'Transfer $950 to Eve Account!'
    : originalContract;
  const sigCheck = useMemo(
    () => verifyEducationalSignature(originalContract, receivedContract),
    [receivedContract]
  );

  const isSalted = saltedOverride ?? stepIndex >= 1;
  const saltRows = useMemo(
    () => computeSaltedPasswordRows(passwordInput, isSalted),
    [passwordInput, isSalted]
  );

  if (lesson.visualId === 'crypto-symmetric') {
    return (
      <div className={`flex flex-col h-full justify-between gap-4 ${isPaused ? 'motion-paused' : ''}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            {(['ECB', 'AES-GCM'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setCipherModeOverride(m)}
                className={`px-3 py-1.5 text-xs font-mono rounded-md border cursor-pointer ${
                  cipherMode === m
                    ? m === 'ECB'
                      ? 'bg-[#D95D39] text-white border-[#D95D39]'
                      : 'bg-[#5B46A8] text-white border-[#5B46A8]'
                    : 'bg-white/85 dark:bg-[#23252C] border-[#1D1B18]/15 dark:border-white/15'
                }`}
              >
                {m === 'ECB' ? 'ECB Mode (Unsafe)' : 'AES-GCM + Nonce (Safe)'}
              </button>
            ))}
          </div>
          <input
            type="text"
            aria-label="Repeated plaintext block"
            value={blockText}
            onChange={(e) => setBlockText(e.target.value.slice(0, 12))}
            className="px-2.5 py-1 rounded-md border border-[#1D1B18]/20 dark:border-white/20 bg-white dark:bg-[#23252C] font-mono text-xs w-32"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1 items-center">
          {[
            { label: 'Plaintext Block 1', plain: blockText, cipher: cipherPreview.cipherA, ctr: 'Ctr=1' },
            { label: 'Plaintext Block 2 (Identical!)', plain: blockText, cipher: cipherPreview.cipherB, ctr: 'Ctr=2' },
          ].map((b, idx) => (
            <div
              key={`${cipherMode}-${idx}-${b.cipher}`}
              className="animate-step-in bg-white/90 dark:bg-[#1E2027] border border-[#1D1B18]/12 dark:border-white/12 rounded-xl p-4 space-y-2.5"
            >
              <div className="text-[11px] font-mono text-[#6B665D] dark:text-[#9E9A91] flex justify-between">
                <span>{b.label}</span>
                {cipherMode === 'AES-GCM' && <span className="text-[#5B46A8] dark:text-[#B5A5F7]">Nonce + {b.ctr}</span>}
              </div>
              <div className="px-3 py-2 rounded-lg bg-[#F5F2EB] dark:bg-[#252832] font-mono text-xs font-semibold">
                "{b.plain || ' '}"
              </div>
              <div className="text-center text-xs font-mono opacity-60">↓ AES-256 ↓</div>
              <div
                className={`px-3 py-2 rounded-lg font-mono text-xs font-bold border ${
                  cipherPreview.leakedPattern
                    ? 'bg-[#FEF2F2] dark:bg-[#3A1E1E] border-[#D95D39] text-[#B91C1C] dark:text-[#FCA5A5]'
                    : 'bg-[#F3F0FF] dark:bg-[#26203A] border-[#5B46A8]/40 text-[#4A3691] dark:text-[#B5A5F7]'
                }`}
              >
                0x{b.cipher}
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono border-t border-[#1D1B18]/10 dark:border-white/10 pt-3">
          <span className={cipherPreview.leakedPattern ? 'text-[#B91C1C] dark:text-[#FCA5A5] font-semibold' : 'text-[#34653A] dark:text-[#86C88C] font-semibold'}>
            {cipherPreview.leakedPattern
              ? 'LEAK: Identical blocks produced identical ciphertext!'
              : 'SAFE: Random Nonce + Counter makes every block look distinct.'}
          </span>
          <span>Auth Tag: {cipherPreview.authTag}</span>
        </div>
      </div>
    );
  }

  if (lesson.visualId === 'crypto-signatures') {
    const pMsg = 'M 146 95 L 454 95';
    return (
      <div className={`flex flex-col h-full justify-between gap-4 ${isPaused ? 'motion-paused' : ''}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-mono font-semibold">
            {sigCheck.valid ? (
              <span className="inline-flex items-center gap-1.5 text-[#34653A] dark:text-[#86C88C]">
                <ShieldCheck className="w-4 h-4" />
                SIGNATURE VALID — AUTHENTIC &amp; UNMODIFIED
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-[#B91C1C] dark:text-[#FCA5A5]">
                <ShieldAlert className="w-4 h-4" />
                VERIFICATION FAILED — MESSAGE TAMPERED!
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={() => setTamperedOverride(!isTampered)}
            className={`px-3 py-1.5 text-xs font-mono rounded-md border cursor-pointer ${
              isTampered
                ? 'bg-[#D95D39] text-white border-[#D95D39]'
                : 'bg-white/90 dark:bg-[#23252C] border-[#1D1B18]/20 dark:border-white/20'
            }`}
          >
            {isTampered ? 'Restore Original Message' : 'Eve: Tamper Message'}
          </button>
        </div>

        <div className="flex-1 flex items-center justify-center min-h-[215px]">
          <svg viewBox="0 0 600 205" className="w-full max-w-[600px] h-auto select-none">
            <path
              d={pMsg}
              fill="none"
              stroke={sigCheck.valid ? '#5B46A8' : '#D95D39'}
              strokeWidth="2.6"
              strokeDasharray="6 5"
              className="animate-dash-flow"
            />
            <MovingPacket path={pMsg} color={sigCheck.valid ? '#5B46A8' : '#D95D39'} durationSec={1.35} isPaused={isPaused} />

            {/* Alice Signer */}
            <rect x="24" y="54" width="122" height="86" rx="10" fill="#FCFBF8" stroke="#5B46A8" strokeWidth="1.8" />
            <text x="85" y="84" textAnchor="middle" fontSize="11.5" fontFamily="JetBrains Mono, monospace" fontWeight="700" fill="#4A3691">
              Alice Signs
            </text>
            <text x="85" y="104" textAnchor="middle" fontSize="9.5" fontFamily="JetBrains Mono, monospace" fill="#5A564F">
              Private Key
            </text>
            <text x="85" y="122" textAnchor="middle" fontSize="9" fontFamily="JetBrains Mono, monospace" fill="#5B46A8">
              sig: {sigCheck.signatureHex.slice(0, 8)}
            </text>

            {/* Wire Envelope */}
            <rect x="184" y="26" width="232" height="44" rx="8" fill={sigCheck.valid ? '#F3F0FF' : '#FEF2F2'} stroke={sigCheck.valid ? '#5B46A8' : '#D95D39'} strokeWidth="1.5" />
            <text x="300" y="45" textAnchor="middle" fontSize="10" fontFamily="JetBrains Mono, monospace" fontWeight="700" fill="#1D1B18">
              "{receivedContract}"
            </text>
            <text x="300" y="61" textAnchor="middle" fontSize="9" fontFamily="JetBrains Mono, monospace" fill={sigCheck.valid ? '#4A3691' : '#B91C1C'}>
              Hash(recv): {sigCheck.receivedDigest}
            </text>

            {/* Bob Verifier */}
            <rect x="454" y="54" width="122" height="86" rx="10" fill={sigCheck.valid ? '#ECFDF5' : '#FEF2F2'} stroke={sigCheck.valid ? '#4A8550' : '#D95D39'} strokeWidth="1.8" />
            <text x="515" y="84" textAnchor="middle" fontSize="11.5" fontFamily="JetBrains Mono, monospace" fontWeight="700" fill="#1D1B18">
              Bob Verifies
            </text>
            <text x="515" y="104" textAnchor="middle" fontSize="9.5" fontFamily="JetBrains Mono, monospace" fill="#5A564F">
              Alice Public Key
            </text>
            <text x="515" y="124" textAnchor="middle" fontSize="10.5" fontFamily="JetBrains Mono, monospace" fontWeight="700" fill={sigCheck.valid ? '#34653A' : '#B91C1C'}>
              {sigCheck.valid ? 'MATCH ✓' : 'MISMATCH ✕'}
            </text>

            <text x="300" y="178" textAnchor="middle" fontSize="10.5" fontFamily="JetBrains Mono, monospace" fill="#5A564F">
              Signed Digest: {sigCheck.signedDigest}  vs  Received Digest: {sigCheck.receivedDigest}
            </text>
          </svg>
        </div>
      </div>
    );
  }

  // Password Hashing & Salting
  const identicalDigests = saltRows[0].storedHash === saltRows[1].storedHash;
  return (
    <div className={`flex flex-col h-full justify-between gap-4 ${isPaused ? 'motion-paused' : ''}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSaltedOverride(false)}
            className={`px-3 py-1.5 text-xs font-mono rounded-md border cursor-pointer ${
              !isSalted ? 'bg-[#D95D39] text-white border-[#D95D39]' : 'bg-white/85 dark:bg-[#23252C] border-[#1D1B18]/15 dark:border-white/15'
            }`}
          >
            Unsalted SHA-256
          </button>
          <button
            type="button"
            onClick={() => setSaltedOverride(true)}
            className={`px-3 py-1.5 text-xs font-mono rounded-md border cursor-pointer ${
              isSalted ? 'bg-[#5B46A8] text-white border-[#5B46A8]' : 'bg-white/85 dark:bg-[#23252C] border-[#1D1B18]/15 dark:border-white/15'
            }`}
          >
            Salted Argon2id
          </button>
        </div>

        <label className="flex items-center gap-2 text-xs font-mono">
          <span>Shared password:</span>
          <input
            type="text"
            value={passwordInput}
            onChange={(e) => setPasswordInput(e.target.value.slice(0, 16))}
            className="px-2.5 py-1 rounded-md border border-[#1D1B18]/20 dark:border-white/20 bg-white dark:bg-[#23252C] w-32"
          />
        </label>
      </div>

      {/* Stored Database Table */}
      <div className="bg-white/95 dark:bg-[#1E2027] border border-[#1D1B18]/12 dark:border-white/12 rounded-xl overflow-hidden font-mono text-xs flex-1 flex flex-col justify-center">
        <div className="grid grid-cols-[80px_110px_100px_1fr] px-3.5 py-2 bg-[#1D1B18]/6 dark:bg-white/6 font-semibold text-[#5A564F] dark:text-[#A8A49B]">
          <span>User</span>
          <span>Input</span>
          <span>Random Salt</span>
          <span>Stored Hash Digest</span>
        </div>
        <div className="divide-y divide-[#1D1B18]/10 dark:divide-white/10">
          {saltRows.map((row) => (
            <div
              key={`${row.username}-${row.storedHash}`}
              className="animate-row-in grid grid-cols-[80px_110px_100px_1fr] px-3.5 py-3.5 items-center"
            >
              <span className="font-bold">{row.username}</span>
              <span className="opacity-75 truncate pr-2">"{row.password}"</span>
              <span className={isSalted ? 'text-[#5B46A8] dark:text-[#B5A5F7]' : 'text-[#D95D39]'}>
                {row.salt}
              </span>
              <span
                className={`px-2 py-1 rounded font-semibold inline-block w-fit ${
                  identicalDigests
                    ? 'bg-[#FEF2F2] dark:bg-[#3A1E1E] text-[#B91C1C] dark:text-[#FCA5A5]'
                    : 'bg-[#ECFDF5] dark:bg-[#183328] text-[#34653A] dark:text-[#86C88C]'
                }`}
              >
                0x{row.storedHash}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono border-t border-[#1D1B18]/10 dark:border-white/10 pt-3">
        <span className={identicalDigests ? 'text-[#B91C1C] dark:text-[#FCA5A5]' : 'text-[#34653A] dark:text-[#86C88C]'}>
          {identicalDigests
            ? 'VULNERABLE: Identical passwords produce identical hashes (Rainbow Table hit).'
            : 'PROTECTED: Per-user salt produces unique hashes even for identical passwords.'}
        </span>
        <span>{isSalted ? '~12 guesses/sec (Argon2id)' : '~5B guesses/sec (GPU SHA-256)'}</span>
      </div>
    </div>
  );
};
