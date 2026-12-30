package edu.wtn.marks;

import java.util.*;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

interface MarksRepository extends JpaRepository<Mark, Long> {}

@Service
public class MarksService {
  private final MarksRepository rows;

  public MarksService(MarksRepository rows) {
    this.rows = rows;
  }

  public List<Mark> all() {
    return rows.findAll();
  }

  public Mark one(long id) {
    return rows.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
  }

  public Mark add(Mark input) {
    input.id = null;
    return rows.save(input);
  }

  public Mark update(long id, Mark input) {
    one(id);
    input.id = id;
    return rows.save(input);
  }

  public void delete(long id) {
    one(id);
    rows.deleteById(id);
  }
}
