package com.doctorsfarms.hotel.room;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
public interface RoomAvailabilityRepository extends JpaRepository<RoomAvailability, Long> {
    Optional<RoomAvailability> findByRoomIdAndAvailabilityDate(Long roomId, LocalDate availabilityDate);
    List<RoomAvailability> findByRoomIdAndAvailabilityDateBetween(Long roomId, LocalDate start, LocalDate end);
}
