FROM node:22-bookworm-slim AS frontend
WORKDIR /src/portafolio
COPY portafolio/package*.json ./
RUN npm ci
COPY portafolio/angular.json portafolio/tsconfig*.json ./
COPY portafolio/src/ ./src/
COPY portafolio/public/ ./public/
COPY portafolio/examples/ ./examples/
COPY portafolio/scripts/studio.mjs ./scripts/
COPY portafolio/api/Studio/ ./api/Studio/
COPY portafolio/api/professional-experience.json ./api/professional-experience.json
RUN npm run build

FROM mcr.microsoft.com/dotnet/sdk:10.0 AS backend
WORKDIR /src
COPY portafolio/api/ ./
RUN dotnet publish Portfolio.Demo.csproj -c Release -o /out --no-self-contained

FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
COPY --from=backend /out/ ./
COPY --from=frontend /src/portafolio/dist/portafolio/browser/ ./wwwroot/
ENV ASPNETCORE_HTTP_PORTS=8080 ASPNETCORE_ENVIRONMENT=Production
USER $APP_UID
EXPOSE 8080
ENTRYPOINT ["dotnet", "Portfolio.Demo.dll"]
