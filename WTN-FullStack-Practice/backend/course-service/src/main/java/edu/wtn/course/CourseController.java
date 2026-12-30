package edu.wtn.course;

import jakarta.validation.Valid;
import java.util.*;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/courses")
public class CourseController {
  private final CourseService service;

  public CourseController(CourseService service) {
    this.service = service;
  }

  @GetMapping
  public List<CourseRecord> all() {
    return service.all();
  }

  @GetMapping("/{id}")
  public CourseRecord one(@PathVariable long id) {
    return service.one(id);
  }

  @PostMapping
  @ResponseStatus(HttpStatus.CREATED)
  public CourseRecord add(@Valid @RequestBody CourseRecord input) {
    return service.add(input);
  }

  @PutMapping("/{id}")
  public CourseRecord update(@PathVariable long id, @Valid @RequestBody CourseRecord input) {
    return service.update(id, input);
  }

  @DeleteMapping("/{id}")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  public void remove(@PathVariable long id) {
    service.delete(id);
  }

  @ExceptionHandler(DataIntegrityViolationException.class)
  @ResponseStatus(HttpStatus.CONFLICT)
  Map<String, String> conflict() {
    return Map.of("message", "This record already exists");
  }
}
