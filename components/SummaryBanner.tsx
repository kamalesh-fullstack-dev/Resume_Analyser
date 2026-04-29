interface Props {
  summary: string
  topCandidate: string
}

export default function SummaryBanner({ summary, topCandidate }: Props) {
  return (
    <div className="rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 p-6 text-white shadow-lg">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-2xl">🏆</span>
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest opacity-80">Top Pick</p>
          <p className="text-lg font-bold">{topCandidate}</p>
        </div>
      </div>
      <p className="text-sm leading-relaxed opacity-90">{summary}</p>
    </div>
  )
}
