import { BrowserRouter } from "react-router";
import RouterConfig from "./router";
import "./App.css";

function App() {
  return (
    <>
      <BrowserRouter>
        <RouterConfig />
      </BrowserRouter>
    </>
  );
}

export default App;
