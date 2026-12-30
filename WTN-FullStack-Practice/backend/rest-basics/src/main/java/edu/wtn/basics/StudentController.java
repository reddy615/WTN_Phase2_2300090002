package edu.wtn.basics;

import jakarta.validation.Valid;
import java.util.*;
import java.util.concurrent.ConcurrentSkipListMap;
import java.util.concurrent.atomic.AtomicLong;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/students")
public class StudentController {
  private final Map<Long, Student> rows = new ConcurrentSkipListMap<>();
  private final AtomicLong sequence = new AtomicLong();

  private Student withId(long id, Student s) {
    return new Student(id, s.studentName(), s.department(), s.email(), s.marks());
  }

  @GetMapping
  public Collection<Student> all() {
    return rows.values();
  }

  @GetMapping("/{id}")
  public Student one(@PathVariable long id) {
    if (!rows.containsKey(id)) throw new ResponseStatusException(HttpStatus.NOT_FOUND);
    return rows.get(id);
  }

  @PostMapping
  @ResponseStatus(HttpStatus.CREATED)
  public Student add(@Valid @RequestBody Student s) {
    long id = sequence.incrementAndGet();
    Student saved = withId(id, s);
    rows.put(id, saved);
    return saved;
  }

  @PutMapping("/{id}")
  public Student replace(@PathVariable long id, @Valid @RequestBody Student s) {
    Student saved = withId(id, s);
    if (rows.replace(id, saved) == null) throw new ResponseStatusException(HttpStatus.NOT_FOUND);
    return saved;
  }

  @DeleteMapping("/{id}")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  public void remove(@PathVariable long id) {
    if (rows.remove(id) == null) throw new ResponseStatusException(HttpStatus.NOT_FOUND);
  }
}
