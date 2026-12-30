package edu.wtn.student;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import java.util.*;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.*;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.context.ApplicationEventPublisher;

@ExtendWith(MockitoExtension.class)
class StudentServiceTest {
  @Mock StudentRepository students;
  @Mock DepartmentRepository departments;
  @Mock EnrolmentRepository courses;
  @Mock ApplicationEventPublisher events;
  @InjectMocks StudentService service;

  private StudentInput record(int score) {
    return new StudentInput(
        "Meera", "CSE", "meera@example.org", score, "CS12", null, null, Set.of());
  }

  @Test
  void createsAndPublishes() {
    when(departments.findByNameIgnoreCase("CSE")).thenReturn(Optional.of(new Department("CSE")));
    when(students.save(any()))
        .thenAnswer(
            call -> {
              Student s = call.getArgument(0);
              s.studentId = 7L;
              return s;
            });
    Student saved = service.create(record(95));
    assertEquals(95, saved.marks);
    verify(students).save(saved);
    verify(events).publishEvent(new Registered(7L, "Meera"));
  }

  @Test
  void retrieves() {
    Student expected = new Student();
    when(students.findById(7L)).thenReturn(Optional.of(expected));
    assertSame(expected, service.one(7));
  }

  @Test
  void reportsMissing() {
    when(students.findById(42L)).thenReturn(Optional.empty());
    assertThrows(StudentNotFoundException.class, () -> service.one(42));
  }

  @Test
  void deletes() {
    when(students.findById(7L)).thenReturn(Optional.of(new Student()));
    service.delete(7);
    verify(students).deleteById(7L);
  }

  @Test
  void preventsDuplicate() {
    Student existing = new Student();
    existing.studentId = 8L;
    when(students.findByEmailIgnoreCase("meera@example.org")).thenReturn(Optional.of(existing));
    assertThrows(DuplicateStudentException.class, () -> service.create(record(70)));
    verifyNoInteractions(events);
  }

  @Test
  void rejectsInvalidMarks() {
    assertThrows(InvalidMarksException.class, () -> service.create(record(101)));
    verifyNoInteractions(students);
  }
}
