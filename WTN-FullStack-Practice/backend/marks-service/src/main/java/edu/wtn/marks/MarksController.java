package edu.wtn.marks;

import jakarta.validation.Valid;
import java.util.*;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/marks")
public class MarksController {
  private final MarksService service;

  public MarksController(MarksService service) {
    this.service = service;
  }

  @GetMapping
  public List<Mark> all() {
    return service.all();
  }

  @GetMapping("/{id}")
  public Mark one(@PathVariable long id) {
    return service.one(id);
  }

  @PostMapping
  @ResponseStatus(HttpStatus.CREATED)
  public Mark add(@Valid @RequestBody Mark input) {
    return service.add(input);
  }

  @PutMapping("/{id}")
  public Mark update(@PathVariable long id, @Valid @RequestBody Mark input) {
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
