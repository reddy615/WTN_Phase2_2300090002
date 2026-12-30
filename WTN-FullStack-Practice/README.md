# Campus Desk

A Wipro TalentNext Student Management System lab project. Open **START-HERE.html** in your browser to see the 39 practice modules, source links, diagrams, test outputs and a recorded demonstration. The guide works offline. The first build needs the internet.

## Run the basic version

Install a JDK (17 or 21), Apache Maven 3.9 and Node.js 22.12+ with npm. Open a terminal in the extracted project folder, where this file lives. On Windows you can double-click **Start-Demo.cmd** instead of typing the first command.

```sh
node tools/run.mjs demo
```

The launcher builds and tests the Java project, generates a local **.env** file, starts the Spring Boot monolith with an in-memory H2 database and starts React. Wait for the Vite address and open http://localhost:5173. The first build can take several minutes. Keep the terminal open. If the port is busy, follow the URL printed by Vite.

1. Open **.env** in a text editor. Sign in as **admin** with the value of **ADMIN_PASSWORD**. Use only the text after the equals sign. The other accounts are **faculty** and **student**. Passwords are unique to your copy.
2. For sample records, run `node tools/run.mjs seed` in a second terminal in this same folder, then refresh and sign in again. This exercises the API and adds five fictional students, three courses and five scores to a clean database.
3. Open **Students**, choose **Add student**, complete the form, and save. Search for the name, edit the marks, then delete the test record. Visit **Practice room** for the React component examples.
4. To use Angular with the same API, run `node tools/run.mjs angular` in another terminal and open http://localhost:4200.
5. Stop each running terminal with Ctrl+C. H2 data disappears on restart. Use the full setup below for persistent MySQL data, the registry, the circuit breaker and Kafka events.

## Run the full capstone

Use a local lab machine. Install Docker with Compose v2 for the database and broker. Stop demo mode first. Keep ports 3306, 8080–8083, 8761 and 9092 free. The three services run directly on the JDK. Docker runs only MySQL and Kafka.

```sh
node tools/run.mjs full
```

Once ready, use a second terminal for the full verification script. Wait for all three services to appear in Eureka. Discovery may need another refresh cycle before the first Feign call works.

```sh
node tools/run.mjs verify
```

Use a clean lab database for these scripts. They insert synthetic data and delete a temporary test student. The registration notification is retained. Existing records that use the same test email addresses are reused.

| Address | Purpose |
|---|---|
| http://localhost:5173 | React capstone |
| http://localhost:4200 | Angular lab after launching Angular |
| http://localhost:8761 | Eureka registry |
| http://localhost:8080/api | Gateway or monolith API base |
| http://localhost:8081/swagger-ui/index.html | Student API and login |
| http://localhost:8082/swagger-ui/index.html | Course API |
| http://localhost:8083/swagger-ui/index.html | Marks API |
| http://localhost:8080/api/swagger-ui/index.html | Swagger in demo mode only |

For a second start after a successful build you can add `--built` to the launcher. Rebuild whenever the Java code changes. Java logs appear in **.runtime**. Stop the launcher with Ctrl+C. Run `docker compose down` to stop the supporting containers. Retain .env with the database volume. The database initialisation scripts run when a fresh volume is created.

### Existing MySQL and Kafka

Run `node tools/run.mjs init` to create .env. With a MySQL administrator account, execute **database/01-schema.sql**, create a local user named **campus** using MYSQL_PASSWORD from .env and give it rights on the three lab schemas. For a local user with host %, the grants for the two extra schemas are in **database/03-local-user.sql**. Grant access to studentdb as well. Use MySQL on 127.0.0.1 port 3306 and a single local Kafka broker on port 9092. Then run `node tools/run.mjs full --external`. Execute **database/02-verify.sql** to inspect the data after registering students. For the standalone JPA exercise, database/application.properties illustrates the same local MySQL settings for a monolith with a separate clean studentdb. With the environment variables exported, launch its executable JAR with --spring.config.additional-location=file:./database/ from the project root. The external setup is the one used to check MySQL and Kafka here.

## Run the individual exercises

| Lab | Commands |
|---|---|
| REST fundamentals | `node tools/run.mjs basic` then `node tools/basics.mjs` in another terminal. The standalone unauthenticated API listens on 8090. |
| JUnit and MockMvc | From backend run `mvn test`. The integration tests use a separate H2 database. |
| TypeScript | From typescript run `npm ci` then `npm start`. |
| Node HTTP | From react run `node server.mjs`. Visit http://127.0.0.1:3001/students. |
| React | With the API running, use the launcher or run `npm ci` and `npm run dev` in react. |
| Angular | With the API running, use the launcher or run `npm ci` and `npm start` in angular. |
| UI regression | On a fresh, seeded full setup, start Angular, the Node HTTP exercise and REST basics. Install Playwright with `npm install --prefix tools --no-save playwright` and `npx --prefix tools playwright install chromium`. From the project root run `node --env-file=.env tools/browser-test.cjs`. It temporarily adds and deletes two records and saves screenshots in .runtime/ui. |

## Postman and Swagger

Import both JSON files from **postman**. Run the basics collection while port 8090 is active. For the Campus collection, set the local values of adminPassword, facultyPassword and studentPassword from .env. Run the entire collection in order. The first folder logs in and saves short-lived tokens. The other folders use IDs from earlier responses and clean up their own test records. No password or live JWT is distributed with these collections.

In Swagger UI, execute POST /auth/login with username and password. Copy the returned token into **Authorize**. Execute GET /students. For separate course or marks Swagger pages, enter the same token. A 401 means login is required or has expired, while a 403 indicates insufficient permissions.

## Project hand-in

Review **documentation/PROJECT.md** and **documentation/GENAI.md**. The evidence in this package comes from local runs using fictional data. Reproduce the exercises yourself and follow the trainer's AI disclosure and individual submission rules. Use your own name and explain your work in your own words.

When ready to submit, create a repository in your own GitHub account as directed by your trainer. Check that .env, .runtime, target, dist and node_modules are excluded, then commit the source and add your actual repository URL to the submission. This smaller download omits the hidden .git history. You can initialise a local Git repository from the extracted source. The original archive includes the baseline commit. The module folders link to the shared implementations. Submit the whole project so the links keep working.

## Troubleshooting

- Check `java -version`, `javac -version`, `mvn -version`, `node -v` and `npm -v`. Use a JDK, including its compiler.
- Avoid running both backends on port 8080. When switching, stop the original terminal and wait for shutdown. Check .runtime logs for conflicts.
- A first start downloads dependencies. If it stops, check your connection and registry access before trying again.
- When using full mode, wait for healthy MySQL and Kafka containers. A 503 right after launch can mean that discovery is still refreshing.
- Use synthetic data only. The sample uses local HTTP, generated accounts and a shared JWT secret for an isolated classroom lab. Never commit .env or expose these services publicly.
