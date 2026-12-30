package edu.wtn.student;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.util.*;

@Entity
@Table(name = "departments")
public class Department {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  public Long id;

  @Column(unique = true, nullable = false)
  public String name;

  @OneToMany(mappedBy = "department")
  @JsonIgnore
  List<Student> students = new ArrayList<>();

  protected Department() {}

  Department(String name) {
    this.name = name;
  }
}
