package edu.wtn.student;

import jakarta.persistence.*;

@Entity
@Table(name = "addresses")
public class Address {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  public Long id;

  public String city;

  protected Address() {}

  Address(String city) {
    this.city = city;
  }
}
