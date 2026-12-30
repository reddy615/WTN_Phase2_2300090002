package edu.wtn.student;

import jakarta.persistence.*;
import java.util.*;

/** Local enrolment names for the JPA lab. No cross-database joins. */
@Entity
@Table(name = "enrolled_courses")
public class Course {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  Long id;

  @Column(unique = true, nullable = false)
  String name;

  @ManyToMany(mappedBy = "courses")
  Set<Student> students = new HashSet<>();

  protected Course() {}

  Course(String name) {
    this.name = name;
  }
}
