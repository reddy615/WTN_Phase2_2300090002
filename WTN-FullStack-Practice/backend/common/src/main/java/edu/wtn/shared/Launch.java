package edu.wtn.shared;

import java.util.Map;
import org.springframework.boot.SpringApplication;

public final class Launch {
  private Launch() {}

  public static void run(Class<?> main, String name, int port, String db, String[] args) {
    SpringApplication app = new SpringApplication(main);
    app.setDefaultProperties(
        Map.of(
            "server.port",
            port,
            "spring.application.name",
            name,
            "spring.datasource.url",
            "jdbc:h2:mem:" + db + ";MODE=MySQL;DB_CLOSE_DELAY=-1",
            "spring.jpa.hibernate.ddl-auto",
            "update",
            "spring.jpa.open-in-view",
            false,
            "spring.kafka.consumer.auto-offset-reset",
            "earliest",
            "spring.kafka.producer.properties.max.block.ms",
            "2500",
            "eureka.client.enabled",
            !name.equals("monolith"),
            "eureka.instance.prefer-ip-address",
            true,
            "spring.cloud.openfeign.client.config.course-service.readTimeout",
            2000));
    app.run(args);
  }
}
