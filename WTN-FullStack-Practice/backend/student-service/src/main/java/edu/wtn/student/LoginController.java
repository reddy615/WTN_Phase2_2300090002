package edu.wtn.student;

import edu.wtn.shared.Security;
import java.util.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
public class LoginController {
  private final BCryptPasswordEncoder bcrypt = new BCryptPasswordEncoder();
  private final Map<String, String> accounts;
  private final JwtEncoder encoder;

  public LoginController(
      JwtEncoder encoder,
      @Value("${ADMIN_PASSWORD}") String admin,
      @Value("${FACULTY_PASSWORD}") String faculty,
      @Value("${STUDENT_PASSWORD}") String student) {
    this.encoder = encoder;
    if (List.of(admin, faculty, student).stream().anyMatch(String::isBlank))
      throw new IllegalArgumentException("Set all three lab passwords");
    accounts =
        Map.of(
            "admin",
            bcrypt.encode(admin),
            "faculty",
            bcrypt.encode(faculty),
            "student",
            bcrypt.encode(student));
  }

  public record Login(String username, String password) {}

  @PostMapping("/auth/login")
  public Map<String, String> login(@RequestBody Login input) {
    String user = Objects.toString(input.username(), "");
    if (!accounts.containsKey(user)
        || !bcrypt.matches(Objects.toString(input.password(), ""), accounts.get(user)))
      throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid credentials");
    String role = user.toUpperCase(Locale.ROOT);
    return Map.of("username", user, "role", role, "token", Security.token(encoder, user, role));
  }
}
