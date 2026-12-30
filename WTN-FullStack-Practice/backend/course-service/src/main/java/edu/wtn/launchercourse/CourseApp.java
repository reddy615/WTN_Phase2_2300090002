package edu.wtn.launchercourse;

import edu.wtn.shared.Launch;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.domain.EntityScan;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;

@SpringBootApplication(scanBasePackages = {"edu.wtn.shared", "edu.wtn.course"})
@EntityScan({"edu.wtn.course"})
@EnableJpaRepositories(basePackages = {"edu.wtn.course"})
public class CourseApp {
  public static void main(String[] args) {
    Launch.run(CourseApp.class, "course-service", 8082, "coursedb", args);
  }
}
