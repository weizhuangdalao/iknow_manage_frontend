FROM node:22-alpine as builder

WORKDIR /app
# 先复制依赖清单，利用 Docker 缓存层
COPY package.json package-lock.json ./

# 使用 npm ci 保证构建可重现
RUN npm ci

# 复制源码并构建
COPY . .
RUN npm run build

# 第二阶段：运行
FROM nginx:latest

# 复制自定义 Nginx 配置（用于处理 SPA 路由，见下文）
COPY nginx.conf /etc/nginx/conf.d/default.conf

# 从构建阶段复制产物
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]