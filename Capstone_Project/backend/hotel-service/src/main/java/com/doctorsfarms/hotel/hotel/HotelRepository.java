package com.doctorsfarms.hotel.hotel;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface HotelRepository extends JpaRepository<Hotel, Long> {
    List<Hotel> findByActiveTrue();
    List<Hotel> findByAddressCityIgnoreCaseAndActiveTrue(String city);
}
