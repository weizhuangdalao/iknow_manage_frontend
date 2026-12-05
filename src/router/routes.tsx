import { lazy } from "react";
import { Navigate } from "react-router";

// 使用懒加载提升性能
const Login = lazy(() => import("@/pages/Login"));
const NotFound = lazy(() => import("@/pages/NotFound/index.js"));
const Home = lazy(() => import("@/pages/Home"));
// 布局组件
const AuthLayout = lazy(() => import("@/components/Layout/AuthLayout"));
const BasicLayout = lazy(() => import("@/components/Layout/BasicLayout"));
// 博客管理
const BlogList = lazy(() => import("@/pages/Blog/BlogList"));
const BlogInfo = lazy(() => import("@/pages/Blog/BlogInfo"));
const BlogTagList = lazy(() => import("@/pages/Blog/TagList"));
// 资源管理
const AssetsList = lazy(() => import("@/pages/Assets/AssetsList"));
// 系统管理
const AccountList = lazy(() => import("@/pages/System/Account"));
const RoleList = lazy(() => import("@/pages/System/Role"));
const PermissionList = lazy(() => import("@/pages/System/Permission"));

// 公共路由(无需登录)
export const publicRoutes = [
  {
    path: "/",
    element: <AuthLayout />,
    meta: {
      title: "",
    },
    children: [
      // 打开站点根路径直接进入工作台首页
      { index: true, element: <Navigate to="/home" replace /> },
      {
        path: "login",
        element: <Login />,
        meta: {
          title: "登录",
        },
      },
      {
        path: "*",
        element: <NotFound />,
        meta: {
          title: "404",
        },
      },
    ],
  },
];

// 私有路由(需要登录)
export const privateRoutes = [
  {
    path: "/home",
    element: <BasicLayout />,
    meta: {
      title: "工作台",
    },
    children: [
      {
        index: true,
        element: <Home />,
        meta: {
          title: "首页",
        },
      },
    ],
  },
  {
    path: "/blog",
    element: <BasicLayout />,
    meta: {
      title: "博客管理",
    },
    children: [
      {
        path: "blogList",
        element: <BlogList />,
        meta: {
          title: "博客列表",
        },
      },
      {
        path: "blogInfo/:id?",
        element: <BlogInfo />,
        meta: {
          title: "添加博客",
        },
      },
      {
        path: "tagList",
        element: <BlogTagList />,
        meta: {
          title: "博客标签",
        },
      },
    ],
  },
  {
    path: "/assets",
    element: <BasicLayout />,
    meta: {
      title: "资源管理",
    },
    children: [
      {
        path: "assetsList",
        element: <AssetsList />,
        meta: {
          title: "资源列表",
        },
      },
    ],
  },
  {
    path: "/system",
    element: <BasicLayout />,
    meta: {
      title: "系统管理",
    },
    children: [
      {
        path: "accountList",
        element: <AccountList />,
        meta: {
          title: "账号列表",
        },
      },
      {
        path: "roleList",
        element: <RoleList />,
        meta: {
          title: "角色管理",
        },
      },
      {
        path: "permissionList",
        element: <PermissionList />,
        meta: {
          title: "权限管理",
        },
      },
    ],
  },
];
