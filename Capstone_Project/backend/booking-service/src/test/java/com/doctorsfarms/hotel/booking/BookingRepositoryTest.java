package com.doctorsfarms.hotel.booking;

import org.junit.jupiter.api.Test;
import org.mockito.Mockito;

import java.time.LocalDate;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;

class BookingRepositoryTest {
    @Test
    void returnsBookingsThatOverlapRequestedStay() {
        BookingRepository repository = Mockito.mock(BookingRepository.class);
        Booking overlap = new Booking();
        overlap.setRoomId(10L);
        overlap.setCheckInDate(LocalDate.of(2027, 1, 10));
        overlap.setCheckOutDate(LocalDate.of(2027, 1, 15));

        Mockito.when(repository.findConflictingBookings(
            10L,
            LocalDate.of(2027, 1, 12),
            LocalDate.of(2027, 1, 14)
        )).thenReturn(List.of(overlap));

        List<Booking> conflicts = repository.findConflictingBookings(
            10L,
            LocalDate.of(2027, 1, 12),
            LocalDate.of(2027, 1, 14)
        );

        assertEquals(1, conflicts.size());
        assertEquals(10L, conflicts.getFirst().getRoomId());
    }
}
