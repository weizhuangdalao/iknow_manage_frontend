import "@wangeditor/editor/dist/css/style.css"; // 引入 css

import React, { useState, useEffect } from "react";
import { Editor, Toolbar } from "@wangeditor/editor-for-react";
// import { DomEditor } from "@wangeditor/editor";
import type {
  IDomEditor,
  IEditorConfig,
  IToolbarConfig,
} from "@wangeditor/editor";
import { toolbarKeys } from "./toolbarKeys"; // 引入自定义的工具栏配置

interface MyEditorProps {
  html: string; // 编辑器内容
  setHtml: (html: string) => void; // 设置编辑器内容的函数
}

const MyEditor: React.FC<MyEditorProps> = ({ html, setHtml }) => {
  // editor 实例
  const [editor, setEditor] = useState<IDomEditor | null>(null); // TS 语法

  // 模拟 ajax 请求，异步设置 html
  useEffect(() => {
    // setTimeout(() => {
    //   setHtml("<p>hello world</p>");
    // }, 1500);
  }, []);

  // 工具栏配置
  const toolbarConfig: Partial<IToolbarConfig> = {
    toolbarKeys: toolbarKeys, // 使用自定义的工具栏配置
  };

  // 编辑器配置
  const editorConfig: Partial<IEditorConfig> = {
    placeholder: "请输入内容...",
  };

  useEffect(() => {
    // if (editor) {
    //   const toolbar = DomEditor.getToolbar(editor as IDomEditor);

    //   const curToolbarConfig = toolbar!.getConfig();
    //   console.log(curToolbarConfig.toolbarKeys); // 当前菜单排序和分组
    // }
    // 及时销毁 editor ，重要！
    return () => {
      if (editor == null) return;
      editor.destroy();
      setEditor(null);
    };
  }, [editor]);

  return (
    <>
      <div className="overflow-hidden h-full border-1 border-gray-300 rounded-sm" style={{ minHeight: "500px" }}>
        <Toolbar
          editor={editor}
          defaultConfig={toolbarConfig}
          mode="default"
          style={{ borderBottom: "1px solid #ccc" }}
        />
        <Editor
          defaultConfig={editorConfig}
          value={html}
          onCreated={setEditor}
          onChange={(editor) => setHtml(editor.getHtml())}
          mode="default"
          style={{ height: "100%" }}
        />
      </div>
    </>
  );
};

export default MyEditor;
