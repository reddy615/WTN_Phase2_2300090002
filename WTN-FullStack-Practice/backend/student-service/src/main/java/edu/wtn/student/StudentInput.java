package edu.wtn.student;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.*;
import java.util.Set;

public record StudentInput(
    @NotBlank @Size(max = 100) String studentName,
    @NotBlank @Size(max = 80) String department,
    @Email @NotBlank @Size(max = 180) String email,
    @Min(0) @Max(100) @NotNull @Schema(example = "85") Integer marks,
    @Pattern(regexp = "[A-Za-z0-9-]{2,20}") String rollNumber,
    @Size(max = 32) String gender,
    @Size(max = 120) String city,
    Set<@NotBlank @Size(max = 100) String> courses) {}
