# API gateway

Compare GET /students/1 on port 8081 with GET /api/students/1 on port 8080 using the same JWT. The gateway drops the first path segment before forwarding.

## Source and evidence

- [Gateway.java](../../backend/api-gateway/src/main/java/edu/wtn/infra/Gateway.java)
- [application.properties](../../backend/api-gateway/src/main/resources/application.properties)
- [check.mjs](../../tools/check.mjs)

[Run instructions](../../README.md) · [All exercises](../../START-HERE.html)
