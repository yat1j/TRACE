export default function SectionHeading({
  eyebrow,
  title,
  description = null,
  align = 'left',
  className = '',
}) {
  const alignment =
    align === 'center' ? 'mx-auto text-center items-center' : 'text-left items-start'

  return (
    <div className={`flex max-w-2xl flex-col ${alignment} ${className}`.trim()}>
      {eyebrow && (
        <span className="font-mono text-[11px] font-medium tracking-[0.2em] text-[#86E8DD] uppercase">
          {eyebrow}
        </span>
      )}
      <h2 className="mt-2.5 font-display text-3xl font-semibold tracking-[-0.03em] text-[#F5F4FA] sm:text-4xl">
        {title}
      </h2>
      {description && (
        <p className="mt-3.5 text-sm leading-relaxed text-[#B7B5C5] sm:text-[15px]">
          {description}
        </p>
      )}
    </div>
  )
}
