import { defineConfig } from "vite";
import { resolve } from "path";
import react from "@vitejs/plugin-react-swc";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      // 代理所有以 /api 开头的请求
      "/api/v1": {
        target: "http://127.0.0.1:8000", // 后端服务器地址
        changeOrigin: true, // 需要虚拟托管站点
        // rewrite: (path) => {
        //   return path.replace(/^\/api\/v1/, "");
        // }, // 重写路径
      },
    },
  },
  resolve: {
    alias: {
      "@": resolve(__dirname, "./src"),
    },
  },
});
