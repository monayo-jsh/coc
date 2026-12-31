FROM amazoncorretto:17-alpine AS build
WORKDIR /src
COPY gradlew settings.gradle build.gradle ./
COPY gradle gradle
RUN ./gradlew dependencies --no-daemon -q > /dev/null
COPY src src
RUN ./gradlew bootJar --no-daemon -q

FROM amazoncorretto:17-alpine
RUN apk add --no-cache tzdata && adduser -D -u 10001 coc && install -d -o coc /data
COPY --from=build /src/build/libs/clash-of-clan.jar /app/app.jar
USER coc
# 클랜전 기록 파일(./clan-war, ./war-league)이 작업 디렉터리에 저장된다
WORKDIR /data
ENV TZ=Asia/Seoul SPRING_PROFILES_ACTIVE=prd
EXPOSE 8080
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=60", "-jar", "/app/app.jar"]
