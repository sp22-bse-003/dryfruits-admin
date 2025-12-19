"use client"

import { useEffect, useRef, useState } from "react"
import "quill/dist/quill.snow.css"

interface RichTextEditorProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
}

export function RichTextEditor({ value, onChange, placeholder }: RichTextEditorProps) {
  const [isMounted, setIsMounted] = useState(false)
  const quillRef = useRef<any>(null)
  const editorRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setIsMounted(true)
  }, [])

  useEffect(() => {
    if (!isMounted || !editorRef.current) return

    // Dynamically import Quill only on client side
    import("quill").then((Quill) => {
      if (quillRef.current || !editorRef.current) return

      const quill = new Quill.default(editorRef.current, {
        theme: "snow",
        placeholder: placeholder || "Enter text...",
        modules: {
          toolbar: [
            [{ header: [1, 2, 3, false] }],
            ["bold", "italic", "underline", "strike"],
            [{ color: [] }, { background: [] }],
            [{ list: "ordered" }, { list: "bullet" }],
            [{ align: [] }],
            ["link"],
            ["clean"],
          ],
        },
      })

      // Set initial value
      if (value) {
        quill.clipboard.dangerouslyPasteHTML(value)
      }

      // Handle changes
      quill.on("text-change", () => {
        const html = quill.root.innerHTML
        if (html !== value) {
          onChange(html)
        }
      })

      quillRef.current = quill
    })

    return () => {
      if (quillRef.current) {
        quillRef.current = null
      }
    }
  }, [isMounted])

  // Update content when value changes externally
  useEffect(() => {
    if (quillRef.current && value !== quillRef.current.root.innerHTML) {
      const selection = quillRef.current.getSelection()
      quillRef.current.clipboard.dangerouslyPasteHTML(value || "")
      if (selection) {
        quillRef.current.setSelection(selection)
      }
    }
  }, [value])

  if (!isMounted) {
    return (
      <div className="border rounded-md p-4 bg-gray-50 min-h-[200px] flex items-center justify-center text-muted-foreground">
        Loading editor...
      </div>
    )
  }

  return (
    <div className="rich-text-editor">
      <div ref={editorRef} className="bg-white min-h-[200px]" />
    </div>
  )
}
