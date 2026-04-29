'use client'

import { useRef } from 'react'

interface Props {
  files: File[]
  onChange: (files: File[]) => void
}

export default function UploadZone({ files, onChange }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)

  function handleFiles(incoming: FileList | null) {
    if (!incoming) return
    const valid = Array.from(incoming).filter((f) =>
      ['pdf', 'doc', 'docx'].includes(f.name.split('.').pop()?.toLowerCase() ?? '')
    )
    const merged = [...files, ...valid].slice(0, 10)
    onChange(merged)
  }

  function removeFile(index: number) {
    onChange(files.filter((_, i) => i !== index))
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault()
    handleFiles(e.dataTransfer.files)
  }

  return (
    <div className="w-full">
      <label className="block text-sm font-semibold text-gray-700 mb-2">
        Resumes <span className="font-normal text-gray-400">(up to 10 · PDF, DOC, DOCX)</span>
      </label>

      <div
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
        onClick={() => inputRef.current?.click()}
        className="flex flex-col items-center justify-center w-full h-36 rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 hover:bg-indigo-50 hover:border-indigo-400 cursor-pointer transition"
      >
        <svg className="w-8 h-8 text-gray-400 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1M12 12V4m0 0L8 8m4-4l4 4" />
        </svg>
        <p className="text-sm text-gray-500">Drag & drop or <span className="text-indigo-600 font-medium">browse</span></p>
        <p className="text-xs text-gray-400 mt-1">{files.length}/10 files selected</p>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept=".pdf,.doc,.docx"
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
      </div>

      {files.length > 0 && (
        <ul className="mt-3 space-y-2">
          {files.map((file, i) => (
            <li key={i} className="flex items-center justify-between rounded-lg bg-white border border-gray-100 px-4 py-2 text-sm shadow-sm">
              <div className="flex items-center gap-2">
                <span className="text-indigo-500">📄</span>
                <span className="text-gray-700 truncate max-w-xs">{file.name}</span>
                <span className="text-gray-400 text-xs">({(file.size / 1024).toFixed(0)} KB)</span>
              </div>
              <button
                onClick={(e) => { e.stopPropagation(); removeFile(i) }}
                className="text-gray-400 hover:text-red-500 transition text-lg leading-none"
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
