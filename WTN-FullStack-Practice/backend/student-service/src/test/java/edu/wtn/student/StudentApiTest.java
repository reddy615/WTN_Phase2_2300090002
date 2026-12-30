package edu.wtn.student;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import com.fasterxml.jackson.databind.ObjectMapper;
import edu.wtn.launcherstudent.StudentApp;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest(
    classes = StudentApp.class,
    properties = {
      "LAB_JWT_SECRET=only-a-test-key-with-at-least-thirty-two-characters",
      "ADMIN_PASSWORD=admin-test",
      "STUDENT_PASSWORD=student-test",
      "FACULTY_PASSWORD=faculty-test",
      "eureka.client.enabled=false",
      "spring.cloud.discovery.enabled=false",
      "lab.kafka=false",
      "spring.datasource.url=jdbc:h2:mem:testdb;MODE=MySQL",
      "spring.jpa.hibernate.ddl-auto=create-drop"
    })
@AutoConfigureMockMvc
@Transactional
class StudentApiTest {
  @Autowired MockMvc api;
  @Autowired ObjectMapper json;
  @Autowired StudentRepository repo;
  @Autowired DepartmentRepository depts;
  private String body =
      """
      {"studentName":"Asha","department":"CSE","email":"asha@example.org","marks":90,
       "rollNumber":"CS123","city":"Pune","courses":["Databases","Java"]}
      """;

  private String login(String user) throws Exception {
    String response =
        api.perform(
                post("/auth/login")
                    .contentType("application/json")
                    .content("{\"username\":\"" + user + "\",\"password\":\"" + user + "-test\"}"))
            .andExpect(status().isOk())
            .andReturn()
            .getResponse()
            .getContentAsString();
    return "Bearer " + json.readTree(response).get("token").asText();
  }

  @Test
  void crudAndQueries() throws Exception {
    String auth = login("admin");
    String result =
        api.perform(
                post("/students")
                    .header("Authorization", auth)
                    .contentType("application/json")
                    .content(body))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.courses.length()").value(2))
            .andReturn()
            .getResponse()
            .getContentAsString();
    long id = json.readTree(result).path("studentId").asLong();
    assertEquals(1, repo.findAll().size());
    assertEquals(1, repo.findByStudentName("Asha").size());
    assertEquals(1, repo.findByDepartment(depts.findByNameIgnoreCase("CSE").orElseThrow()).size());
    assertEquals(1, repo.findByMarksGreaterThan(89).size());
    api.perform(
            get("/students?sort=marks&direction=desc&department=CSE&q=ash&size=1")
                .header("Authorization", auth))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.content[0].address.city").value("Pune"));
    api.perform(get("/students/" + id).header("Authorization", auth)).andExpect(status().isOk());
    api.perform(
            post("/students")
                .header("Authorization", auth)
                .contentType("application/json")
                .content(body))
        .andExpect(status().isConflict());
    api.perform(
            put("/students/" + id)
                .header("Authorization", auth)
                .contentType("application/json")
                .content(body.replace("90", "85")))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.marks").value(85));
    api.perform(delete("/students/" + id).header("Authorization", auth))
        .andExpect(status().isNoContent());
    api.perform(get("/students/" + id).header("Authorization", auth))
        .andExpect(status().isNotFound());
  }

  @Test
  void badData() throws Exception {
    api.perform(
            post("/students")
                .header("Authorization", login("admin"))
                .contentType("application/json")
                .content(
                    body.replace("90", "101")
                        .replace("asha@example.org", "oops")
                        .replace("Asha", "")))
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.fields.marks").exists())
        .andExpect(jsonPath("$.fields.email").exists())
        .andExpect(jsonPath("$.fields.studentName").exists());
  }

  @Test
  void permissions() throws Exception {
    api.perform(get("/students")).andExpect(status().isUnauthorized());
    api.perform(delete("/students/2").header("Authorization", login("student")))
        .andExpect(status().isForbidden());
    api.perform(get("/students").header("Authorization", login("faculty")))
        .andExpect(status().isOk());
  }
}
