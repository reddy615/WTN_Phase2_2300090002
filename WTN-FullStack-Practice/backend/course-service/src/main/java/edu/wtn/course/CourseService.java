package edu.wtn.course;

import java.util.*;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

interface CourseRepository extends JpaRepository<CourseRecord, Long> {}

@Service
public class CourseService {
  private final CourseRepository rows;

  public CourseService(CourseRepository rows) {
    this.rows = rows;
  }

  public List<CourseRecord> all() {
    return rows.findAll();
  }

  public CourseRecord one(long id) {
    return rows.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
  }

  public CourseRecord add(CourseRecord input) {
    input.id = null;
    return rows.save(input);
  }

  public CourseRecord update(long id, CourseRecord input) {
    one(id);
    input.id = id;
    return rows.save(input);
  }

  public void delete(long id) {
    one(id);
    rows.deleteById(id);
  }
}
