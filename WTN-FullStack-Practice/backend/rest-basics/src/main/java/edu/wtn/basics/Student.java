package edu.wtn.basics;

import jakarta.validation.constraints.*;

public record Student(
    Long studentId,
    @NotBlank String studentName,
    @NotBlank String department,
    @NotBlank @Email String email,
    @NotNull @Min(0) @Max(100) Integer marks) {}
