import {
  headingsPlugin,
  listsPlugin,
  quotePlugin,
  thematicBreakPlugin,
  imagePlugin,
  linkPlugin,
  linkDialogPlugin,
  tablePlugin,
  markdownShortcutPlugin,
  codeBlockPlugin,
  codeMirrorPlugin,
  toolbarPlugin,
  UndoRedo,
  BlockTypeSelect,
  BoldItalicUnderlineToggles,
  CodeToggle,
  InsertThematicBreak,
  ListsToggle,
  CreateLink,
  InsertImage,
  InsertTable,
  InsertCodeBlock,
  ConditionalContents,
  ChangeCodeMirrorLanguage,
} from "@mdxeditor/editor";
import { EditorView } from "@codemirror/view";

// MDXEditor setup shared by the post editor and the About page editor

// code blocks inside the editor. uses the css variables, so it follows day/after hours
const codeMirrorTheme = EditorView.theme({
  "&": { backgroundColor: "var(--code-bg)", color: "var(--code-ink)" },
  ".cm-content": { caretColor: "var(--code-ink)" },
  ".cm-gutters": {
    backgroundColor: "var(--code-bg) !important",
    color: "var(--hl-comment)",
    border: "none",
  },
  ".cm-activeLine, .cm-activeLineGutter": {
    backgroundColor: "rgba(127, 127, 127, 0.08)",
  },
  "&.cm-focused .cm-selectionBackground, .cm-selectionBackground": {
    backgroundColor: "rgba(63, 169, 255, 0.28) !important",
  },
  ".cm-cursor": { borderLeftColor: "var(--code-ink)" },
});

export const editorPlugins = [
  tablePlugin(),
  headingsPlugin(),
  listsPlugin(),
  quotePlugin(),
  imagePlugin(),
  linkPlugin(),
  linkDialogPlugin(),
  thematicBreakPlugin(),
  markdownShortcutPlugin(),
  codeBlockPlugin({ defaultCodeBlockLanguage: "tsx" }),
  codeMirrorPlugin({
    codeBlockLanguages: {
      js: "JavaScript",
      ts: "TypeScript",
      tsx: "TSX",
      css: "CSS",
      bash: "Bash",
      sh: "Shell",
      json: "JSON",
    },
    codeMirrorExtensions: [codeMirrorTheme],
  }),
  toolbarPlugin({
    toolbarContents: () => (
      <>
        <UndoRedo />
        <BlockTypeSelect />
        <BoldItalicUnderlineToggles />
        <CodeToggle />
        <InsertThematicBreak />
        <ListsToggle />
        <CreateLink />
        <InsertImage />
        <InsertTable />
        <ConditionalContents
          options={[
            {
              when: (editor) => editor?.editorType === "codeblock",
              contents: () => <ChangeCodeMirrorLanguage />,
            },
            { fallback: () => <InsertCodeBlock /> },
          ]}
        />
      </>
    ),
  }),
];
