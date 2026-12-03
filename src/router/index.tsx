import { Suspense } from "react";
import type { ReactElement } from "react";
import { Routes, Route } from "react-router";
import { publicRoutes, privateRoutes } from "./routes";
import Loading from "@/components/Loading";

interface Meta {
  title: string;
}

interface RouteConfig {
  path?: string;
  /** index 路由匹配父路径本身（如 /home、/），不能再带 path */
  index?: boolean;
  element: ReactElement;
  meta?: Meta;
  children?: RouteConfig[];
}

// 渲染路由组件
const renderRoutes = (routes: RouteConfig[]): ReactElement[] => {
  return routes.map((route, i) => {
    if (route.children) {
      return (
        <Route
          key={route.path ?? `group-${i}`}
          path={route.path}
          element={route.element}
        >
          {renderRoutes(route.children)}
        </Route>
      );
    }

    if (route.index) {
      return <Route key={`index-${i}`} index element={route.element} />;
    }

    return (
      <Route
        key={route.path ?? `leaf-${i}`}
        path={route.path}
        element={route.element}
      />
    );
  });
};

const RouterConfig = () => {
  return (
    <Suspense fallback={<Loading />}>
      <Routes>
        {renderRoutes(publicRoutes)}
        {renderRoutes(privateRoutes)}
      </Routes>
    </Suspense>
  );
};

export default RouterConfig;
