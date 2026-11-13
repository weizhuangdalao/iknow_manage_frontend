import { Suspense } from "react";
import type { ReactElement } from "react";
import { Routes, Route } from "react-router"; // Navigate
import { publicRoutes, privateRoutes } from "./routes";
import Loading from "@/components/Loading";

interface Meta {
  title: string;
  // requiresAuth?: boolean;
}

interface RouteConfig {
  path: string;
  element: ReactElement;
  meta?: Meta;
  children?: RouteConfig[];
}

// 渲染路由组件
const renderRoutes = (routes: RouteConfig[]): ReactElement[] => {
  return routes.map((route) => {
    if (route.children) {
      return (
        <Route
          key={route.path}
          path={route.path}
          element={route.element}
        >
          {renderRoutes(route.children)}
        </Route>
      );
    }

    return (
      <Route
        key={route.path}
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
