import React from "react";
import { Outlet } from "react-router";
import Sidebar from "./Sidebar";
import Header from "./Header";

interface Props {
  children?: React.ReactNode;
}
const BasicLayout: React.FC<Props> = () => {
  return (
    <div className="flex min-h-[100vh]">
      <Sidebar />
      <div className="w-full flex flex-col">
        <Header />
        <div className="maoboli p-4 flex-1 mb-3">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default BasicLayout;
