'use client'

interface Props {
  value: string
  onChange: (value: string) => void
}

export default function JobDescriptionInput({ value, onChange }: Props) {
  return (
    <div className="w-full">
      <label className="block text-sm font-semibold text-gray-700 mb-2">
        Job Description
      </label>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Paste the job description here..."
        rows={8}
        className="w-full rounded-xl border border-gray-200 bg-white p-4 text-sm text-gray-800 placeholder-gray-400 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100 resize-none transition"
      />
    </div>
  )
}
