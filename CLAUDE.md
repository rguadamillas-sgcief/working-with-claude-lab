# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

- Arrancar (http://localhost:8080): `docker compose up -d db && ./mvnw spring-boot:run`; sin Docker, con el perfil `demo` (H2 en memoria): `SPRING_PROFILES_ACTIVE=demo ./mvnw spring-boot:run`.
- Tests (las dos suites en verde siempre): `./mvnw test` (JUnit sobre H2) y `npm test` (Jest + jsdom). Un solo test: `./mvnw test '-Dtest=Clase#metodo'` o `npx jest <fichero> -t "<nombre>"`.
- Backend: los controladores son finos y la lógica está en SQL en los `*Repository` (Spring JDBC, sin JPA). Las migraciones Flyway V1/V2 se comparten entre PostgreSQL y H2, así que el SQL tiene que funcionar en los dos.
- "Hoy" está fijado en 2026-09-21 (`ops.today`, `ClockConfig`): usa siempre el `Clock` inyectado, nunca `LocalDate.now()` sin argumentos.
- Frontend: `src/main/resources/static/` en JavaScript sin framework ni compilación. Todo cuelga de `initApp(document, fetchImpl)`, y los gráficos son SVG en línea.
- Los ids nuevos de `index.html` se registran en `REGISTERED_IDS` de `src/test/javascript/setup/loadApp.js`. Sus `FIXTURES` copian a mano el contrato JSON del API.
- Los colores solo van en las variables CSS de `style.css`, por `data-theme` en `<html>`; el oscuro es el tema por defecto.
- Las dependencias de pom.xml están congeladas. Cualquier cambio necesita un ticket CHG.
- Mandan los tickets de `docs/tickets/`. Al terminar, informa de los dos recuentos de tests y reinicia la app.
