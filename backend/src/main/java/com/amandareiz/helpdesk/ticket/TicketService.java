package com.amandareiz.helpdesk.ticket;

import com.amandareiz.helpdesk.user.AppUser;
import com.amandareiz.helpdesk.user.AppUserRepository;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

import static org.springframework.http.HttpStatus.NOT_FOUND;

@Service
public class TicketService {
    private final TicketRepository ticketRepository;
    private final AppUserRepository appUserRepository;

    public TicketService(TicketRepository ticketRepository, AppUserRepository appUserRepository) {
        this.ticketRepository = ticketRepository;
        this.appUserRepository = appUserRepository;
    }

    public List<TicketResponse> listAll() {
        return ticketRepository.findAll().stream()
                .map(TicketResponse::from)
                .toList();
    }

    public TicketResponse findById(Long id) {
        return TicketResponse.from(requireTicket(id));
    }

    public TicketResponse create(CreateTicketRequest request, Long openedByUserId) {
        AppUser openedBy = appUserRepository.findById(openedByUserId)
                .orElseThrow(() -> new IllegalArgumentException("openedByUserId not found"));

        AppUser assignedTo = null;
        if (request.assignedToUserId() != null) {
            assignedTo = appUserRepository.findById(request.assignedToUserId())
                    .orElseThrow(() -> new IllegalArgumentException("assignedToUserId not found"));
        }

        Ticket ticket = new Ticket();
        ticket.setTitle(request.title());
        ticket.setDescription(request.description());
        ticket.setPriority(request.priority());
        ticket.setStatus(TicketStatus.OPEN);
        ticket.setOpenedBy(openedBy);
        ticket.setAssignedTo(assignedTo);
        ticket.setCreatedAt(LocalDateTime.now());
        ticket.setUpdatedAt(LocalDateTime.now());

        return TicketResponse.from(ticketRepository.save(ticket));
    }

    public TicketResponse update(Long id, UpdateTicketRequest request) {
        Ticket ticket = requireTicket(id);

        if (request.title() != null && !request.title().isBlank()) {
            ticket.setTitle(request.title());
        }
        if (request.description() != null && !request.description().isBlank()) {
            ticket.setDescription(request.description());
        }
        if (request.status() != null) {
            ticket.setStatus(request.status());
        }
        if (request.priority() != null) {
            ticket.setPriority(request.priority());
        }
        if (request.assignedToUserId() != null) {
            AppUser assignedTo = appUserRepository.findById(request.assignedToUserId())
                    .orElseThrow(() -> new IllegalArgumentException("assignedToUserId not found"));
            ticket.setAssignedTo(assignedTo);
        }

        ticket.setUpdatedAt(LocalDateTime.now());
        Ticket saved = ticketRepository.save(ticket);
        return TicketResponse.from(requireTicket(saved.getId()));
    }

    public void delete(Long id) {
        Ticket ticket = requireTicket(id);
        ticketRepository.delete(ticket);
    }

    private Ticket requireTicket(Long id) {
        return ticketRepository.findWithDetailsById(id)
                .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "ticket not found"));
    }
}
