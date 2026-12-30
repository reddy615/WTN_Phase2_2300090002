package edu.wtn.student;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.util.*;

@Entity
@Table(name = "students")
public class Student {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  public Long studentId;

  @Column(nullable = false)
  public String studentName;

  @Column(nullable = false, unique = true)
  public String email;

  @Column(unique = true)
  public String rollNumber;

  public String gender;
  public Integer marks;

  @OneToOne(cascade = CascadeType.ALL, orphanRemoval = true)
  public Address address;

  @ManyToOne(optional = false)
  @JsonIgnore
  Department department;

  @ManyToMany
  @org.hibernate.annotations.BatchSize(size = 100)
  @JoinTable(
      name = "student_enrolments",
      joinColumns = @JoinColumn(name = "student_id"),
      inverseJoinColumns = @JoinColumn(name = "course_id"))
  @JsonIgnore
  Set<Course> courses = new LinkedHashSet<>();

  @com.fasterxml.jackson.annotation.JsonProperty("department")
  public String getDepartment() {
    return department.name;
  }

  @com.fasterxml.jackson.annotation.JsonProperty("courses")
  public List<String> getCourses() {
    return courses.stream().map(c -> c.name).sorted().toList();
  }
}
