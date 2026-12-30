package edu.wtn.student;

import java.util.*;
import org.springframework.data.domain.*;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;

public interface StudentRepository extends JpaRepository<Student, Long> {
  List<Student> findByDepartment(Department department);

  List<Student> findByStudentName(String studentName);

  List<Student> findByMarksGreaterThan(int marks);

  Optional<Student> findByEmailIgnoreCase(String email);

  Optional<Student> findByRollNumberIgnoreCase(String rollNumber);

  @EntityGraph(attributePaths = {"department", "address"})
  @Query(
      "select s from Student s where (:dept is null or lower(s.department.name)=lower(:dept)) "
          + "and (:q is null or lower(s.studentName) like lower(concat('%',:q,'%'))) "
          + "and (:min is null or s.marks > :min)")
  Page<Student> search(
      @Param("dept") String department,
      @Param("q") String query,
      @Param("min") Integer min,
      Pageable page);

  @Query(
      "select s.department.name as department, count(s) as total, avg(s.marks) as average from"
          + " Student s group by s.department.name")
  List<DepartmentResult> results();

  interface DepartmentResult {
    String getDepartment();

    long getTotal();

    Double getAverage();
  }
}

interface DepartmentRepository extends JpaRepository<Department, Long> {
  Optional<Department> findByNameIgnoreCase(String name);
}

interface EnrolmentRepository extends JpaRepository<Course, Long> {
  Optional<Course> findByNameIgnoreCase(String name);
}
