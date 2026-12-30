package edu.wtn.student;

import java.util.*;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.*;

@FeignClient(name = "course-service")
public interface CourseClient {
  @GetMapping("/courses")
  List<Map<String, Object>> courses(@RequestHeader("Authorization") String authorization);
}
