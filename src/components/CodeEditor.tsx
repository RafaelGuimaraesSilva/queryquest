import { sql } from '@codemirror/lang-sql'
import { oneDark } from '@codemirror/theme-one-dark'
import CodeMirror from '@uiw/react-codemirror'

interface Props {
  value: string
  onChange: (value: string) => void
  shake: boolean
}

export function CodeEditor({ value, onChange, shake }: Props) {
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
        extensions={[sql()]}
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
