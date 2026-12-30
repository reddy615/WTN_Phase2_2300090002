package edu.wtn.student;

import java.util.Map;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

class StudentNotFoundException extends RuntimeException {
  StudentNotFoundException(long id) {
    super("Student " + id + " was not found");
  }
}

class DuplicateStudentException extends RuntimeException {
  DuplicateStudentException() {
    super("Email or roll number already registered");
  }
}

class InvalidMarksException extends RuntimeException {
  InvalidMarksException() {
    super("Marks must be between 0 and 100");
  }
}

@RestControllerAdvice
class StudentErrors {
  @ExceptionHandler(StudentNotFoundException.class)
  @ResponseStatus(HttpStatus.NOT_FOUND)
  Map<String, String> missing(StudentNotFoundException ex) {
    return Map.of("message", ex.getMessage());
  }

  @ExceptionHandler({DuplicateStudentException.class, DataIntegrityViolationException.class})
  @ResponseStatus(HttpStatus.CONFLICT)
  Map<String, String> duplicate(RuntimeException ex) {
    return Map.of("message", "A unique value is already in use");
  }

  @ExceptionHandler(InvalidMarksException.class)
  @ResponseStatus(HttpStatus.BAD_REQUEST)
  Map<String, String> invalid(InvalidMarksException ex) {
    return Map.of("message", ex.getMessage());
  }
}
