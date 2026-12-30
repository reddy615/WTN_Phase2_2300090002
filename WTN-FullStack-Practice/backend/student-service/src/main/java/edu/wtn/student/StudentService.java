package edu.wtn.student;

import java.util.*;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class StudentService {
  private final StudentRepository students;
  private final DepartmentRepository departments;
  private final EnrolmentRepository enrolments;
  private final ApplicationEventPublisher events;

  public StudentService(
      StudentRepository students,
      DepartmentRepository departments,
      EnrolmentRepository enrolments,
      ApplicationEventPublisher events) {
    this.students = students;
    this.departments = departments;
    this.enrolments = enrolments;
    this.events = events;
  }

  public Student one(long id) {
    Student s = students.findById(id).orElseThrow(() -> new StudentNotFoundException(id));
    s.getCourses(); // initialise the collection before leaving the transaction
    return s;
  }

  public Page<Student> list(
      String department, String q, Integer min, int page, int size, String sort, String direction) {
    if (page < 0 || size < 1 || size > 100)
      throw new IllegalArgumentException("Use page >= 0 and size 1–100");
    if (!Set.of("studentName", "studentId", "marks").contains(sort))
      throw new IllegalArgumentException("Unknown sort field");
    var results =
        students.search(
            department,
            q,
            min,
            PageRequest.of(page, size, Sort.by(Sort.Direction.fromString(direction), sort)));
    results.forEach(Student::getCourses);
    return results;
  }

  public Student create(StudentInput input) {
    Student saved = write(new Student(), input);
    events.publishEvent(new Registered(saved.studentId, saved.studentName));
    return saved;
  }

  public Student update(long id, StudentInput input) {
    return write(one(id), input);
  }

  public void delete(long id) {
    one(id);
    students.deleteById(id);
  }

  private Student write(Student s, StudentInput i) {
    if (i.marks() == null || i.marks() < 0 || i.marks() > 100) throw new InvalidMarksException();
    if (used(students.findByEmailIgnoreCase(i.email()), s)
        || (i.rollNumber() != null && used(students.findByRollNumberIgnoreCase(i.rollNumber()), s)))
      throw new DuplicateStudentException();
    s.studentName = i.studentName().trim();
    s.email = i.email().toLowerCase(Locale.ROOT);
    s.marks = i.marks();
    s.rollNumber = i.rollNumber();
    s.gender = i.gender();
    String dept = i.department().trim();
    s.department =
        departments
            .findByNameIgnoreCase(dept)
            .orElseGet(() -> departments.save(new Department(dept)));
    if (i.city() == null || i.city().isBlank()) s.address = null;
    else if (s.address == null) s.address = new Address(i.city());
    else s.address.city = i.city();
    s.courses.clear();
    if (i.courses() != null)
      for (String c : i.courses()) {
        String name = c.trim();
        s.courses.add(
            enrolments
                .findByNameIgnoreCase(name)
                .orElseGet(() -> enrolments.save(new Course(name))));
      }
    return students.save(s);
  }

  private boolean used(Optional<Student> match, Student current) {
    return match.isPresent() && !Objects.equals(match.get().studentId, current.studentId);
  }
}

record Registered(Long studentId, String studentName) {}
