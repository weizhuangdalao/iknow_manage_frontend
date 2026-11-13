import "./index.css";

// import { EditorProvider, FloatingMenu, BubbleMenu, useEditor } from '@tiptap/react'
import { EditorContent, useEditor, BubbleMenu } from "@tiptap/react";
import { type Editor } from "@tiptap/core";
import StarterKit from "@tiptap/starter-kit";
// import Document from "@tiptap/extension-document";
// import Paragraph from "@tiptap/extension-paragraph";
// import Text from "@tiptap/extension-text";
// import Heading from "@tiptap/extension-heading";

const Tiptap = () => {
  const editor = useEditor({
    extensions: [
      StarterKit,
      // Document,
      // Paragraph,
      // Text,
      // Heading.configure({
      //   levels: [1, 2, 3],
      // }),
    ],
    content: "",
    // place the cursor in the editor after initialization
    autofocus: "all",
    // make the text editable (default is true)
    editable: true,
    // prevent loading the default CSS (which isn't much anyway)
    injectCSS: true,
  });
  // const MenuBar = ({ editor }: { editor: Editor }) => {
  //   if (!editor) {
  //     return null;
  //   }
  //   return (
  //     <div className="border border-amber-200 p-2 mb-2 flex gap-1">
  //       <button
  //         onClick={(e) => {
  //           e.stopPropagation(); // 阻止事件冒泡
  //           e.preventDefault(); // 阻止默认行为
  //           editor.chain().focus().toggleBold().run();
  //         }}
  //         disabled={!editor.can().chain().focus().toggleBold().run()}
  //       >
  //         加粗
  //       </button>
  //       <button
  //         onClick={() => editor.chain().focus().toggleItalic().run()}
  //         disabled={!editor.can().chain().focus().toggleItalic().run()}
  //         className={`p-1 px-2 rounded ${
  //           editor.isActive("italic")
  //             ? "bg-gray-800 text-white"
  //             : "bg-gray-100 hover:bg-gray-200"
  //         } ${
  //           !editor.can().chain().focus().toggleItalic().run()
  //             ? "opacity-50 cursor-not-allowed"
  //             : ""
  //         }`}
  //       >
  //         斜体
  //       </button>
  //     </div>
  //   );
  // };

  const ContextualToolbar = ({ editor }: { editor: Editor }) => {
    // 根据当前选区动态显示按钮
    const isTextSelected = editor?.state.selection?.empty === false;
    // const isInTable = editor?.isActive("table");

    return (
      <div className="floating-toolbar" onMouseDown={(e) => e.preventDefault()}>
        {isTextSelected && (
          <>
            <button onClick={() => editor.chain().focus().toggleBold().run()}>
              加粗
            </button>
            <button onClick={() => editor.chain().focus().toggleItalic().run()}>
              斜体
            </button>
          </>
        )}
        {/* {isInTable && <TableControls editor={editor} />} */}
      </div>
    );
  };

  return (
    <div className="overflow-y-scroll h-[500px] border border-gray-300">
      {/* <MenuBar editor={editor as Editor} /> */}
      {/* 1. 气泡悬浮菜单 */}

      {editor && <BubbleMenu
        editor={editor}
        tippyOptions={{
          placement: "bottom-start",
          interactive: true,
        }}
      >
        <ContextualToolbar editor={editor} />
        {/* <div>+</div> */}
      </BubbleMenu>
      }
      <EditorContent editor={editor} />
    </div>
  );
};

export default Tiptap;
