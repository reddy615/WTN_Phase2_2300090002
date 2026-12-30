package edu.wtn.marks;

import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.persistence.*;
import java.util.*;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;
import org.springframework.web.bind.annotation.*;

@Entity
@Table(name = "notifications")
class Notice {
  @Id public Long studentId;
  public String message;

  protected Notice() {}

  Notice(long id, String name) {
    studentId = id;
    message = name + " registered. A marks record can now be added.";
  }
}

interface Notices extends JpaRepository<Notice, Long> {}

@Component
@ConditionalOnProperty(name = "lab.kafka", havingValue = "true")
class RegistrationConsumer {
  private final Notices rows;
  private final ObjectMapper json;

  RegistrationConsumer(Notices rows, ObjectMapper json) {
    this.rows = rows;
    this.json = json;
  }

  @KafkaListener(topics = "student-events", groupId = "marks-service")
  public void accept(String event) throws Exception {
    var data = json.readTree(event);
    Notice n =
        new Notice(data.required("studentId").asLong(), data.required("studentName").asText());
    rows.save(n); // the student ID makes repeated delivery idempotent
    System.out.println("student-events: " + n.message);
  }
}

@RestController
public class Notifications {
  private final Notices rows;

  public Notifications(Notices rows) {
    this.rows = rows;
  }

  @GetMapping("/notifications")
  public List<Notice> read() {
    return rows.findAll();
  }
}
