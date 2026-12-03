import { BrowserRouter } from "react-router";
import { ConfigProvider } from "antd";
import zhCN from "antd/locale/zh_CN";
import RouterConfig from "./router";
import { antdTheme } from "./theme/antdTheme";
import "./App.css";

function App() {
  return (
    <ConfigProvider locale={zhCN} theme={antdTheme}>
      <BrowserRouter>
        <RouterConfig />
      </BrowserRouter>
    </ConfigProvider>
  );
}

export default App;
