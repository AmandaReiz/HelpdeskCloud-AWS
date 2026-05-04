package com.amandareiz.helpdesk.ticket;

import jakarta.validation.constraints.Size;

public record UpdateTicketRequest(
        @Size(max = 150) String title,
        String description,
        TicketStatus status,
        TicketPriority priority,
        Long assignedToUserId
) {
}
