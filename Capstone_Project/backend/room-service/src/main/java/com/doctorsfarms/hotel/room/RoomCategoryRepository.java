package com.doctorsfarms.hotel.room;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface RoomCategoryRepository extends JpaRepository<RoomCategory, Long> {
    List<RoomCategory> findByHotelId(Long hotelId);
}
