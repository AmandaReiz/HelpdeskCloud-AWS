package com.amandareiz.helpdesk.ticket;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface TicketRepository extends JpaRepository<Ticket, Long> {
    @EntityGraph(attributePaths = {"openedBy", "assignedTo"})
    List<Ticket> findAll();

    @EntityGraph(attributePaths = {"openedBy", "assignedTo"})
    Optional<Ticket> findWithDetailsById(Long id);
}
