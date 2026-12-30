package edu.wtn.course;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;

@Entity
@Table(name = "courses")
public class CourseRecord {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  public Long id;

  @NotBlank
  @Size(max = 24)
  @Column(unique = true, nullable = false)
  public String code;

  @NotBlank
  @Size(max = 120)
  public String title;

  @Min(1)
  @Max(10)
  @NotNull
  public Integer credits;
}
