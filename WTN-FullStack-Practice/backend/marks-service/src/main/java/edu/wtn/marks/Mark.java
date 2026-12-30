package edu.wtn.marks;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;

@Entity
@Table(
    name = "marks",
    uniqueConstraints = @UniqueConstraint(columnNames = {"student_id", "course_id"}))
public class Mark {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  public Long id;

  @Positive @NotNull public Long studentId;
  @Positive @NotNull public Long courseId;

  @NotNull
  @Min(0)
  @Max(100)
  public Integer score;
}
