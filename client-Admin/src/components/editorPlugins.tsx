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

const codeMirrorTheme = EditorView.theme(
  {
    "&": { backgroundColor: "#0f1a2e", color: "#e6edf7" },
    ".cm-content": { caretColor: "#e6edf7" },
    ".cm-gutters": {
      backgroundColor: "#0f1a2e !important",
      color: "#7f8ea8",
      border: "none",
    },
    ".cm-activeLine, .cm-activeLineGutter": {
      backgroundColor: "rgba(255, 255, 255, 0.04)",
    },
    "&.cm-focused .cm-selectionBackground, .cm-selectionBackground": {
      backgroundColor: "rgba(63, 169, 255, 0.28) !important",
    },
    ".cm-cursor": { borderLeftColor: "#e6edf7" },
  },
  { dark: true },
);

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
