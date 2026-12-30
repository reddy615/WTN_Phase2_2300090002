package edu.wtn.student;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.apache.kafka.clients.admin.NewTopic;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Bean;
import org.springframework.kafka.config.TopicBuilder;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionalEventListener;

@Component
@ConditionalOnProperty(name = "lab.kafka", havingValue = "true")
public class RegistrationProducer {
  private final KafkaTemplate<String, String> kafka;
  private final ObjectMapper json;

  public RegistrationProducer(KafkaTemplate<String, String> kafka, ObjectMapper json) {
    this.kafka = kafka;
    this.json = json;
  }

  @Bean
  NewTopic studentEvents() {
    return TopicBuilder.name("student-events").partitions(1).replicas(1).build();
  }

  @TransactionalEventListener
  public void afterCommit(Registered event) throws Exception {
    kafka
        .send("student-events", event.studentId().toString(), json.writeValueAsString(event))
        .whenComplete(
            (r, error) -> {
              if (error != null) System.err.println("Event delivery failed: " + error.getMessage());
            });
  }
}
