import { useEffect } from 'react'
import { EditorContent, useEditor, useEditorState, type Editor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Placeholder from '@tiptap/extension-placeholder'
import {
  Bold,
  Heading2,
  Heading3,
  Italic,
  Link2,
  List,
  ListOrdered,
  Quote,
  Redo2,
  Strikethrough,
  Undo2,
  type LucideIcon,
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface ToolbarAction {
  icon: LucideIcon
  label: string
  run: (e: Editor) => void
  active?: (e: Editor) => boolean
}

const ACTIONS: (ToolbarAction | 'sep')[] = [
  { icon: Heading2, label: 'Heading 2', run: (e) => e.chain().focus().toggleHeading({ level: 2 }).run(), active: (e) => e.isActive('heading', { level: 2 }) },
  { icon: Heading3, label: 'Heading 3', run: (e) => e.chain().focus().toggleHeading({ level: 3 }).run(), active: (e) => e.isActive('heading', { level: 3 }) },
  'sep',
  { icon: Bold, label: 'Bold', run: (e) => e.chain().focus().toggleBold().run(), active: (e) => e.isActive('bold') },
  { icon: Italic, label: 'Italic', run: (e) => e.chain().focus().toggleItalic().run(), active: (e) => e.isActive('italic') },
  { icon: Strikethrough, label: 'Strikethrough', run: (e) => e.chain().focus().toggleStrike().run(), active: (e) => e.isActive('strike') },
  'sep',
  { icon: List, label: 'Bulleted list', run: (e) => e.chain().focus().toggleBulletList().run(), active: (e) => e.isActive('bulletList') },
  { icon: ListOrdered, label: 'Numbered list', run: (e) => e.chain().focus().toggleOrderedList().run(), active: (e) => e.isActive('orderedList') },
  { icon: Quote, label: 'Quote', run: (e) => e.chain().focus().toggleBlockquote().run(), active: (e) => e.isActive('blockquote') },
  {
    icon: Link2,
    label: 'Link',
    run: (e) => {
      const prev = e.getAttributes('link').href as string | undefined
      const href = window.prompt('Link URL', prev ?? 'https://')
      if (href === null) return
      if (href === '') e.chain().focus().unsetLink().run()
      else e.chain().focus().extendMarkRange('link').setLink({ href }).run()
    },
    active: (e) => e.isActive('link'),
  },
  'sep',
  { icon: Undo2, label: 'Undo', run: (e) => e.chain().focus().undo().run() },
  { icon: Redo2, label: 'Redo', run: (e) => e.chain().focus().redo().run() },
]

function Toolbar({ editor }: { editor: Editor }) {
  // Re-render on selection changes so active states stay accurate.
  const activeMap = useEditorState({
    editor,
    selector: ({ editor: e }) => ACTIONS.map((a) => (a !== 'sep' && a.active ? a.active(e) : false)),
  })
  return (
    <div role="toolbar" aria-label="Formatting" className="flex flex-wrap items-center gap-0.5 border-b bg-muted/40 px-1.5 py-1">
      {ACTIONS.map((a, i) =>
        a === 'sep' ? (
          <span key={i} className="mx-1 h-5 w-px bg-border" />
        ) : (
          <button
            key={a.label}
            type="button"
            title={a.label}
            aria-label={a.label}
            aria-pressed={activeMap[i]}
            onClick={() => a.run(editor)}
            className={cn(
              'flex size-8 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition hover:bg-accent hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none',
              activeMap[i] && 'bg-primary/15 text-amber-strong',
            )}
          >
            <a.icon className="size-4" />
          </button>
        ),
      )}
    </div>
  )
}

export function RichTextEditor({
  id,
  value,
  onChange,
  placeholder = 'Start writing…',
  minHeight = 260,
}: {
  id: string
  value: string
  onChange: (html: string) => void
  placeholder?: string
  minHeight?: number
}) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({ heading: { levels: [2, 3] }, link: { openOnClick: false } }),
      Placeholder.configure({ placeholder }),
    ],
    content: value,
    editorProps: {
      attributes: { id, class: 'prose-lumen px-4 py-3 text-[15px]', 'aria-label': 'Rich text editor' },
    },
    onUpdate: ({ editor: e }) => onChange(e.isEmpty ? '' : e.getHTML()),
  })

  // Sync external resets (e.g. Discard) without fighting the cursor while typing.
  useEffect(() => {
    if (!editor) return
    const current = editor.isEmpty ? '' : editor.getHTML()
    if (value !== current) editor.commands.setContent(value, { emitUpdate: false })
  }, [value, editor])

  return (
    <div className="overflow-hidden rounded-lg border border-input bg-card shadow-xs focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/40">
      {editor && <Toolbar editor={editor} />}
      <div style={{ minHeight }}>
        <EditorContent editor={editor} />
      </div>
    </div>
  )
}
