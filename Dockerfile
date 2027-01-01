FROM node:24-alpine AS frontend
WORKDIR /src/frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY src/main/resources/static/images /src/src/main/resources/static/images
COPY frontend ./
RUN npm run build

FROM amazoncorretto:17-alpine AS build
WORKDIR /src
COPY gradlew settings.gradle build.gradle ./
COPY gradle gradle
RUN ./gradlew dependencies --no-daemon -q > /dev/null
COPY src src
COPY --from=frontend /src/frontend/dist frontend/dist
RUN ./gradlew bootJar --no-daemon -q -PskipFrontend

FROM amazoncorretto:17-alpine
RUN apk add --no-cache tzdata && adduser -D -u 10001 coc && install -d -o coc /data
COPY --from=build /src/build/libs/clash-of-clan.jar /app/app.jar
USER coc
# 클랜전 기록 파일(./clan-war, ./war-league)이 작업 디렉터리에 저장된다
WORKDIR /data
ENV TZ=Asia/Seoul SPRING_PROFILES_ACTIVE=prd
EXPOSE 8080
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=60", "-jar", "/app/app.jar"]
