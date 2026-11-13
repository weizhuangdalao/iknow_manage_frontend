// 主布局
import { Outlet } from "react-router";
import React from "react"
interface Props {
    children?: React.ReactNode
}

const AuthLayout: React.FC<Props> = () => {
    return (
    <div className="flex justify-center items-center h-screen bg-gradient-to-br from-[#555A61] via-[#B4765D] to-[#712017]">
        <Outlet />
    </div>
)
}

export default AuthLayout;