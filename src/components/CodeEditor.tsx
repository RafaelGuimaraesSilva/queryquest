import { sql } from '@codemirror/lang-sql'
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language'
import { EditorView } from '@codemirror/view'
import { tags } from '@lezer/highlight'
import CodeMirror from '@uiw/react-codemirror'

/** Tema CRT do grimório: fósforo verde e âmbar sobre preto. */
const crtTheme = EditorView.theme(
  {
    '&': { backgroundColor: '#060b06', color: '#d9e8d9' },
    '.cm-content': {
      caretColor: '#7dff8a',
      fontFamily: '"JetBrains Mono", ui-monospace, monospace',
    },
    '.cm-cursor, .cm-dropCursor': {
      borderLeftColor: '#7dff8a',
      borderLeftWidth: '2px',
    },
    '&.cm-focused .cm-selectionBackground, .cm-selectionBackground, .cm-content ::selection':
      { backgroundColor: 'rgba(125, 255, 138, 0.18)' },
    '.cm-gutters': {
      backgroundColor: '#060b06',
      color: '#3f5340',
      borderRight: '1px solid #263226',
    },
    '.cm-activeLineGutter': { backgroundColor: 'rgba(125, 255, 138, 0.06)' },
    '.cm-activeLine': { backgroundColor: 'rgba(125, 255, 138, 0.04)' },
  },
  { dark: true },
)

const crtHighlight = HighlightStyle.define([
  { tag: tags.keyword, color: '#ffb000', fontWeight: '700' },
  { tag: tags.operator, color: '#829682' },
  { tag: tags.number, color: '#ff5c5c' },
  { tag: tags.string, color: '#7dff8a' },
  { tag: tags.comment, color: '#4f6350', fontStyle: 'italic' },
  { tag: tags.variableName, color: '#d9e8d9' },
  { tag: [tags.function(tags.variableName), tags.typeName], color: '#8fd0ff' },
  { tag: tags.bool, color: '#ffb000' },
  { tag: tags.punctuation, color: '#829682' },
])

interface Props {
  value: string
  onChange: (value: string) => void
  shake: boolean
  onFocus?: () => void
}

export function CodeEditor({ value, onChange, shake, onFocus }: Props) {
  const focusHandler = EditorView.domEventHandlers({
    focus: () => {
      onFocus?.()
    },
  })

  return (
    <div
      className={`qq-editor overflow-hidden border border-line bg-[#060b06] ${
        shake ? 'animate-shake' : ''
      }`}
    >
      <CodeMirror
        value={value}
        height="170px"
        theme={crtTheme}
        extensions={[sql(), syntaxHighlighting(crtHighlight), focusHandler]}
        onChange={onChange}
        basicSetup={{
          lineNumbers: true,
          foldGutter: false,
          highlightActiveLine: true,
          autocompletion: true,
        }}
      />
    </div>
  )
}
