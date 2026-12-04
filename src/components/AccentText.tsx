interface AccentTextProps {
  text: string
  /** The word or words to set in the serif italic accent face. */
  accent: string
}

/** Renders `text`, setting the `accent` part in Instrument Serif italic. */
export function AccentText({ text, accent }: AccentTextProps) {
  const at = accent ? text.indexOf(accent) : -1
  if (at === -1) return <>{text}</>
  return (
    <>
      {text.slice(0, at)}
      <em className="accent-word">{accent}</em>
      {text.slice(at + accent.length)}
    </>
  )
}
