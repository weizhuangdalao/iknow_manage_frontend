import React from "react";
import { Outlet } from "react-router";
import Sidebar from "./Sidebar";
import Header from "./Header";
import "./BasicLayout.css";

interface Props {
  children?: React.ReactNode;
}
const BasicLayout: React.FC<Props> = () => {
  return (
    <div className="bl-root">
      <Sidebar />
      <div className="bl-main">
        <Header />
        <main className="bl-panel">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default BasicLayout;
