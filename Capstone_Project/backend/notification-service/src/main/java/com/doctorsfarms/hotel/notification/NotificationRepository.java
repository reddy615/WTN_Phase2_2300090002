package com.doctorsfarms.hotel.notification;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface NotificationRepository extends JpaRepository<Notification, Long> {
    List<Notification> findByRecipientUserIdAndStatusNotOrderByCreatedAtDesc(Long recipientUserId, NotificationStatus status);
    List<Notification> findByRecipientUserIdOrderByCreatedAtDesc(Long recipientUserId);
}
