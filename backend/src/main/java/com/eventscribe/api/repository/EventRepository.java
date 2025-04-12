
package com.eventscribe.api.repository;

import com.eventscribe.api.model.Event;
import com.eventscribe.api.model.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface EventRepository extends JpaRepository<Event, Long> {
    List<Event> findByCreatedBy(User user);
}
