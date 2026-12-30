package edu.wtn.launchermonolith;

import edu.wtn.shared.Launch;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.domain.EntityScan;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;

@SpringBootApplication(
    scanBasePackages = {"edu.wtn.shared", "edu.wtn.student", "edu.wtn.course", "edu.wtn.marks"})
@EntityScan({"edu.wtn.student", "edu.wtn.course", "edu.wtn.marks"})
@EnableJpaRepositories(basePackages = {"edu.wtn.student", "edu.wtn.course", "edu.wtn.marks"})
public class MonolithApp {
  public static void main(String[] args) {
    Launch.run(MonolithApp.class, "monolith", 8080, "studentdb", args);
  }
}
