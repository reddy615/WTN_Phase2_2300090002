package com.doctorsfarms.hotel.hotel;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;

@Embeddable
public class HotelAddress {
    @NotBlank
    @Column(nullable = false, length = 150)
    private String addressLine;
    @NotBlank
    @Column(nullable = false, length = 100)
    private String city;
    @Column(length = 100)
    private String state;
    @Column(length = 100)
    private String country = "India";
    @Column(name = "postal_code", length = 20)
    private String postalCode;

    public String getAddressLine() { return addressLine; }
    public void setAddressLine(String addressLine) { this.addressLine = addressLine; }
    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }
    public String getState() { return state; }
    public void setState(String state) { this.state = state; }
    public String getCountry() { return country; }
    public void setCountry(String country) { this.country = country; }
    public String getPostalCode() { return postalCode; }
    public void setPostalCode(String postalCode) { this.postalCode = postalCode; }
}
