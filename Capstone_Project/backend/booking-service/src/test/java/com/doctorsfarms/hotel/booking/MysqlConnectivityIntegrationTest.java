package com.doctorsfarms.hotel.booking;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Assumptions;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.ResultSet;

import static org.junit.jupiter.api.Assertions.assertTrue;

class MysqlConnectivityIntegrationTest {
    @Test
    void connectsToConfiguredMysqlWhenIntegrationIsEnabled() throws Exception {
        Assumptions.assumeTrue(
            "true".equalsIgnoreCase(System.getenv("DOCTORS_FARMS_MYSQL_INTEGRATION")),
            "Skipped: DOCTORS_FARMS_MYSQL_INTEGRATION is not enabled"
        );

        String url = System.getenv("BOOKING_DB_URL");
        String username = System.getenv("BOOKING_DB_USERNAME");
        String password = System.getenv("BOOKING_DB_PASSWORD");

        Assumptions.assumeTrue(url != null && !url.isBlank(), "Skipped: BOOKING_DB_URL is not configured");
        Assumptions.assumeTrue(username != null && !username.isBlank(), "Skipped: BOOKING_DB_USERNAME is not configured");

        try (Connection connection = DriverManager.getConnection(url, username, password)) {
            try (ResultSet result = connection.createStatement().executeQuery(
                "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = 'doctorsfarms_booking'"
            )) {
                result.next();
                assertTrue(result.getInt(1) >= 1);
            }
        }
    }
}
