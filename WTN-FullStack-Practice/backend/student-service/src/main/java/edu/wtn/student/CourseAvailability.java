package edu.wtn.student;

import io.github.resilience4j.circuitbreaker.*;
import java.time.Duration;
import java.util.*;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.web.bind.annotation.*;

@RestController
public class CourseAvailability {
  private final ObjectProvider<CourseClient> client;
  private final StudentService students;
  private final CircuitBreaker breaker =
      CircuitBreaker.of(
          "course-service",
          CircuitBreakerConfig.custom()
              .slidingWindowSize(4)
              .minimumNumberOfCalls(2)
              .failureRateThreshold(50)
              .waitDurationInOpenState(Duration.ofSeconds(10))
              .permittedNumberOfCallsInHalfOpenState(2)
              .build());

  public CourseAvailability(ObjectProvider<CourseClient> client, StudentService students) {
    this.client = client;
    this.students = students;
    breaker.getEventPublisher().onStateTransition(e -> System.out.println(e.getStateTransition()));
  }

  @GetMapping("/students/breaker")
  Map<String, String> state() {
    return Map.of("state", breaker.getState().name());
  }

  @GetMapping("/students/{id}/available-courses")
  public Map<String, Object> available(
      @PathVariable long id, @RequestHeader("Authorization") String auth) {
    students.one(id);
    CourseClient remote = client.getIfAvailable();
    if (remote == null) return Map.of("state", "LOCAL", "message", "Use /courses in monolith mode");
    try {
      var courses = breaker.executeSupplier(() -> remote.courses(auth));
      return Map.of("state", breaker.getState().name(), "courses", courses, "fallback", false);
    } catch (RuntimeException unavailable) {
      return fallback();
    }
  }

  private Map<String, Object> fallback() {
    return Map.of(
        "state",
        breaker.getState().name(),
        "courses",
        List.of(),
        "fallback",
        true,
        "message",
        "Course catalogue temporarily unavailable. Please retry later.");
  }
}
