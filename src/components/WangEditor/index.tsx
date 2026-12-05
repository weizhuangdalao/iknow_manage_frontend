import "@wangeditor/editor/dist/css/style.css"; // 引入 css
import "./WangEditor.css";

import { useEffect, useMemo, useRef, useState } from "react";
import { Editor, Toolbar } from "@wangeditor/editor-for-react";
import type {
  IDomEditor,
  IEditorConfig,
  IToolbarConfig,
} from "@wangeditor/editor";
import { toolbarKeys } from "./toolbarKeys"; // 引入自定义的工具栏配置

export interface MyEditorProps {
  /** 编辑器内容（HTML） */
  html: string;
  /** 内容变化回调（HTML） */
  setHtml: (html: string) => void;
  /** 空内容占位文案 */
  placeholder?: string;
  /** 追加到最外层容器的类名，方便外部覆盖主题 */
  className?: string;
  /**
   * 编辑器整体高度（工具栏 + 编辑区），默认 500。
   * 传数字按 px 处理；也可以传 CSS 长度或变量，如 "var(--my-editor-height, 500px)"
   */
  height?: number | string;
  /** 只读模式 */
  readOnly?: boolean;
}

const MyEditor = ({
  html,
  setHtml,
  placeholder = "请输入内容…",
  className,
  height = "var(--my-editor-height, 500px)",
  readOnly = false,
}: MyEditorProps) => {
  // editor 实例
  const [editor, setEditor] = useState<IDomEditor | null>(null);
  const editorRef = useRef<IDomEditor | null>(null);

  // 工具栏配置（保持引用稳定，避免每次渲染都重建配置）
  const toolbarConfig = useMemo<Partial<IToolbarConfig>>(
    () => ({
      toolbarKeys, // 使用自定义的工具栏配置
    }),
    [],
  );

  // 编辑器配置
  const editorConfig = useMemo<Partial<IEditorConfig>>(
    () => ({
      placeholder,
      readOnly,
      MENU_CONF: {
        uploadImage : {
          fieldName: 'file',
          server: '/api/v1/upload/image',
          headers: {
            Authorization: `Bearer `, // to do ...
          },
        }
      }
    }),
    [placeholder, readOnly],
  );

  // 及时销毁 editor，重要！
  useEffect(() => {
    return () => {
      if (editorRef.current == null) return;
      editorRef.current.destroy();
      editorRef.current = null;
    };
  }, []);

  return (
    <div
      className={className ? `my-editor ${className}` : "my-editor"}
      style={{ height: typeof height === "number" ? `${height}px` : height }}
    >
      <div className="my-editor__toolbar-wrap">
        <Toolbar
          editor={editor}
          defaultConfig={toolbarConfig}
          mode="default"
          className="my-editor__toolbar"
        />
      </div>
      <Editor
        defaultConfig={editorConfig}
        value={html}
        onCreated={(instance) => {
          editorRef.current = instance;
          setEditor(instance);
        }}
        onChange={(instance) => setHtml(instance.getHtml())}
        mode="default"
        style={{ flex: 1, minHeight: 0 }}
      />
    </div>
  );
};

export default MyEditor;
