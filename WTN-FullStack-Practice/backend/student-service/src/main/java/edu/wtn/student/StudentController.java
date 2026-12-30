package edu.wtn.student;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import jakarta.validation.Valid;
import java.util.*;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
public class StudentController {
  private final StudentService service;
  private final StudentRepository rows;
  private final DepartmentRepository departments;

  public StudentController(
      StudentService service, StudentRepository rows, DepartmentRepository departments) {
    this.service = service;
    this.rows = rows;
    this.departments = departments;
  }

  @Operation(
      summary = "List students",
      description = "Zero-based pages. Sort by studentId, studentName or marks.")
  @GetMapping("/students")
  public Page<Student> list(
      @RequestParam(required = false) String department,
      @Parameter(description = "Partial student name") @RequestParam(required = false) String q,
      @RequestParam(required = false) Integer min,
      @RequestParam(defaultValue = "0") int page,
      @RequestParam(defaultValue = "20") int size,
      @RequestParam(defaultValue = "studentId") String sort,
      @RequestParam(defaultValue = "asc") String direction) {
    return service.list(department, q, min, page, size, sort, direction);
  }

  @Operation(summary = "Look up one student")
  @ApiResponse(responseCode = "404", description = "Unknown ID")
  @ApiResponse(responseCode = "200", description = "Student found", useReturnTypeSchema = true)
  @GetMapping("/students/{id}")
  public Student one(@PathVariable long id) {
    return service.one(id);
  }

  @Operation(summary = "Register a student")
  @ApiResponse(responseCode = "409", description = "Duplicate email or roll number")
  @ApiResponse(responseCode = "201", description = "Registered", useReturnTypeSchema = true)
  @ApiResponse(responseCode = "400", description = "Invalid input")
  @PostMapping("/students")
  @ResponseStatus(HttpStatus.CREATED)
  public Student add(@Valid @RequestBody StudentInput input) {
    return service.create(input);
  }

  @Operation(summary = "Replace all editable student fields")
  @PutMapping("/students/{id}")
  public Student replace(@PathVariable long id, @Valid @RequestBody StudentInput input) {
    return service.update(id, input);
  }

  @Operation(summary = "Remove a student")
  @DeleteMapping("/students/{id}")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  public void remove(@PathVariable long id) {
    service.delete(id);
  }

  @GetMapping("/departments")
  public List<Department> departments() {
    return departments.findAll();
  }

  @GetMapping("/departments/results")
  public List<StudentRepository.DepartmentResult> results() {
    return rows.results();
  }
}
