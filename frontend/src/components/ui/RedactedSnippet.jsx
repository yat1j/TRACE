import { Lock } from 'lucide-react'

export default function RedactedSnippet({ text, className = '' }) {
  if (!text) return null
  const parts = String(text).split(/(\[REDACTED_SECRET\])/g)
  return (
    <span className={className}>
      {parts.map((part, idx) =>
        part === '[REDACTED_SECRET]' ? (
          <span
            key={idx}
            title="Secret scrubbed before LLM/UI exposure"
            className="mx-0.5 inline-flex items-center gap-1 rounded border border-[#52C48A]/40 bg-[#52C48A]/15 px-1.5 py-0.5 font-mono text-[11px] font-medium text-[#7CE0AC]"
          >
            <Lock className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span>[REDACTED_SECRET]</span>
          </span>
        ) : (
          <span key={idx}>{part}</span>
        ),
      )}
    </span>
  )
}
