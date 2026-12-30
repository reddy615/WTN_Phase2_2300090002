package com.doctorsfarms.hotel.booking;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface BookingRepository extends JpaRepository<Booking, Long> {
    Optional<Booking> findByCustomerIdAndRequestKey(Long customerId, String requestKey);
    List<Booking> findByCustomerIdOrderByCreatedAtDesc(Long customerId);

    @Query("""
        select b from Booking b
        where b.roomId = :roomId
          and b.status in (com.doctorsfarms.hotel.booking.BookingStatus.PENDING,
                           com.doctorsfarms.hotel.booking.BookingStatus.CONFIRMED,
                           com.doctorsfarms.hotel.booking.BookingStatus.CHECKED_IN)
          and b.checkInDate < :checkOutDate
          and b.checkOutDate > :checkInDate
    """)
    List<Booking> findConflictingBookings(
        @Param("roomId") Long roomId,
        @Param("checkInDate") LocalDate checkInDate,
        @Param("checkOutDate") LocalDate checkOutDate);
}
