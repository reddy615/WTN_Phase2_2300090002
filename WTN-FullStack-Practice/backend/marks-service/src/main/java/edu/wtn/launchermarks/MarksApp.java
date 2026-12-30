package edu.wtn.launchermarks;

import edu.wtn.shared.Launch;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.domain.EntityScan;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;

@SpringBootApplication(scanBasePackages = {"edu.wtn.shared", "edu.wtn.marks"})
@EntityScan({"edu.wtn.marks"})
@EnableJpaRepositories(basePackages = {"edu.wtn.marks"})
public class MarksApp {
  public static void main(String[] args) {
    Launch.run(MarksApp.class, "marks-service", 8083, "marksdb", args);
  }
}
