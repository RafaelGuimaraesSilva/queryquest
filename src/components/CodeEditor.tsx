import { sql } from '@codemirror/lang-sql'
import { oneDark } from '@codemirror/theme-one-dark'
import CodeMirror, { EditorView, keymap } from '@uiw/react-codemirror'
import { useMemo } from 'react'

interface Props {
  value: string
  onChange: (value: string) => void
  shake: boolean
  onFocus?: () => void
}

export function CodeEditor({ value, onChange, shake, onFocus }: Props) {
  const extensions = useMemo(
    () => [
      sql(),
      EditorView.contentAttributes.of({
        'aria-label': 'Editor de query SQL',
        'aria-multiline': 'true',
        'aria-describedby': 'editor-hint',
        spellcheck: 'false',
        autocapitalize: 'off',
      }),
      keymap.of([
        {
          key: 'Escape',
          run: (view) => {
            view.contentDOM.blur()
            return true
          },
        },
      ]),
    ],
    [],
  )

  return (
    <div
      className={`qq-editor overflow-hidden rounded-xl border border-line bg-[#0e0c1f] ${
        shake ? 'animate-shake' : ''
      }`}
    >
      <CodeMirror
        value={value}
        height="170px"
        theme={oneDark}
        extensions={extensions}
        onChange={onChange}
        onFocus={onFocus}
        indentWithTab={false}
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
