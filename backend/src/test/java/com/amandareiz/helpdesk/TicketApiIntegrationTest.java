package com.amandareiz.helpdesk;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class TicketApiIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void shouldRejectTicketsEndpointWithoutToken() throws Exception {
        mockMvc.perform(get("/api/tickets"))
                .andExpect(status().isForbidden());
    }

    @Test
    void shouldLoginAndExecuteTicketCrud() throws Exception {
        String token = loginAndGetToken("amanda@helpdesk.local", "dev-password");

        String createPayload = """
                {
                  "title":"Teste CRUD Dia 4",
                  "description":"Validando create, read, update e delete",
                  "priority":"MEDIUM",
                  "assignedToUserId":2
                }
                """;

        String createdResponse = mockMvc.perform(
                        post("/api/tickets")
                                .header("Authorization", "Bearer " + token)
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(createPayload)
                )
                .andExpect(status().isCreated())
                .andReturn()
                .getResponse()
                .getContentAsString();

        JsonNode createdJson = objectMapper.readTree(createdResponse);
        long ticketId = createdJson.get("id").asLong();
        assertThat(createdJson.get("openedByName").asText()).isEqualTo("Amanda Reiz");

        mockMvc.perform(
                        get("/api/tickets/{id}", ticketId)
                                .header("Authorization", "Bearer " + token)
                )
                .andExpect(status().isOk());

        String updatePayload = """
                {
                  "status":"IN_PROGRESS",
                  "priority":"HIGH"
                }
                """;

        String updatedResponse = mockMvc.perform(
                        put("/api/tickets/{id}", ticketId)
                                .header("Authorization", "Bearer " + token)
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(updatePayload)
                )
                .andExpect(status().isOk())
                .andReturn()
                .getResponse()
                .getContentAsString();

        JsonNode updatedJson = objectMapper.readTree(updatedResponse);
        assertThat(updatedJson.get("status").asText()).isEqualTo("IN_PROGRESS");
        assertThat(updatedJson.get("priority").asText()).isEqualTo("HIGH");

        mockMvc.perform(
                        delete("/api/tickets/{id}", ticketId)
                                .header("Authorization", "Bearer " + token)
                )
                .andExpect(status().isNoContent());
    }

    private String loginAndGetToken(String email, String password) throws Exception {
        String loginPayload = """
                {
                  "email":"%s",
                  "password":"%s"
                }
                """.formatted(email, password);

        String loginResponse = mockMvc.perform(
                        post("/api/auth/login")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(loginPayload)
                )
                .andExpect(status().isOk())
                .andReturn()
                .getResponse()
                .getContentAsString();

        JsonNode loginJson = objectMapper.readTree(loginResponse);
        return loginJson.get("accessToken").asText();
    }
}
