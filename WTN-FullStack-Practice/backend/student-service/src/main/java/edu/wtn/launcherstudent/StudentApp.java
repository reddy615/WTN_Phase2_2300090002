package edu.wtn.launcherstudent;

import edu.wtn.shared.Launch;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.domain.EntityScan;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;

@SpringBootApplication(scanBasePackages = {"edu.wtn.shared", "edu.wtn.student"})
@EntityScan({"edu.wtn.student"})
@EnableJpaRepositories(basePackages = {"edu.wtn.student"})
@org.springframework.cloud.openfeign.EnableFeignClients(basePackages = "edu.wtn.student")
public class StudentApp {
  public static void main(String[] args) {
    Launch.run(StudentApp.class, "student-service", 8081, "studentdb", args);
  }
}
