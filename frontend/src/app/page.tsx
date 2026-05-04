"use client";

import { FormEvent, useMemo, useState } from "react";

type TicketPriority = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
type TicketStatus = "OPEN" | "IN_PROGRESS" | "RESOLVED" | "CLOSED";

type Ticket = {
  id: number;
  title: string;
  description: string;
  status: TicketStatus;
  priority: TicketPriority;
  openedByUserId: number;
  openedByName: string;
  assignedToUserId: number | null;
  assignedToName: string | null;
  createdAt: string;
  updatedAt: string;
};

type AuthResponse = {
  accessToken: string;
  tokenType: string;
  userId: number;
  email: string;
  role: string;
};

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8080";

export default function Home() {
  const [email, setEmail] = useState("amanda@helpdesk.local");
  const [password, setPassword] = useState("dev-password");
  const [logged, setLogged] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [token, setToken] = useState("");
  const [userLabel, setUserLabel] = useState("");

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<TicketPriority>("MEDIUM");
  const [assignedToUserId, setAssignedToUserId] = useState(2);
  const [editingTicketId, setEditingTicketId] = useState<number | null>(null);
  const [editStatus, setEditStatus] = useState<TicketStatus>("OPEN");
  const [editPriority, setEditPriority] = useState<TicketPriority>("MEDIUM");
  const [deletingTicketId, setDeletingTicketId] = useState<number | null>(null);

  const totalOpen = useMemo(
    () => tickets.filter((ticket) => ticket.status === "OPEN").length,
    [tickets],
  );

  const totalCritical = useMemo(
    () => tickets.filter((ticket) => ticket.priority === "CRITICAL").length,
    [tickets],
  );

  const totalInProgress = useMemo(
    () => tickets.filter((ticket) => ticket.status === "IN_PROGRESS").length,
    [tickets],
  );

  async function fetchTickets(jwt: string = token) {
    if (!jwt) return;
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`${API_BASE}/api/tickets`, {
        headers: { Authorization: `Bearer ${jwt}` },
      });
      if (!response.ok) {
        throw new Error("Nao foi possivel carregar chamados");
      }
      const data = (await response.json()) as Ticket[];
      setTickets(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro inesperado");
    } finally {
      setLoading(false);
    }
  }

  async function login(event: FormEvent) {
    event.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError("Preencha email e senha para entrar");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const response = await fetch(`${API_BASE}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        throw new Error("Login invalido");
      }

      const auth = (await response.json()) as AuthResponse;
      setToken(auth.accessToken);
      setUserLabel(`${auth.email} (${auth.role})`);
      setLogged(true);
      await fetchTickets(auth.accessToken);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro inesperado");
    } finally {
      setLoading(false);
    }
  }

  async function createTicket(event: FormEvent) {
    event.preventDefault();
    if (!token) return;

    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_BASE}/api/tickets`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title,
          description,
          priority,
          assignedToUserId,
        }),
      });

      if (!response.ok) {
        throw new Error("Falha ao criar chamado");
      }

      setTitle("");
      setDescription("");
      setPriority("MEDIUM");
      await fetchTickets();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro inesperado");
    } finally {
      setLoading(false);
    }
  }

  function startEdit(ticket: Ticket) {
    setEditingTicketId(ticket.id);
    setEditStatus(ticket.status);
    setEditPriority(ticket.priority);
  }

  function cancelEdit() {
    setEditingTicketId(null);
  }

  async function updateTicket(id: number) {
    if (!token) return;
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`${API_BASE}/api/tickets/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          status: editStatus,
          priority: editPriority,
        }),
      });

      if (!response.ok) {
        throw new Error("Falha ao atualizar chamado");
      }

      setEditingTicketId(null);
      await fetchTickets();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro inesperado");
    } finally {
      setLoading(false);
    }
  }

  async function deleteTicket(id: number) {
    if (!token) return;
    setDeletingTicketId(id);
    setError("");
    try {
      const response = await fetch(`${API_BASE}/api/tickets/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Falha ao excluir chamado");
      }

      await fetchTickets();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro inesperado");
    } finally {
      setDeletingTicketId(null);
    }
  }

  if (!logged) {
    return (
      <main className="shell">
        <section className="auth-card">
          <h1>HelpDesk Pro</h1>
          <p>Login real com JWT para equipe de suporte.</p>
          <form onSubmit={login} className="stack">
            <label>
              Email
              <input
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="seu.email@empresa.com"
              />
            </label>
            <label>
              Senha
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="********"
              />
            </label>
            {error ? <small className="error">{error}</small> : null}
            <button type="submit" disabled={loading}>
              {loading ? "Entrando..." : "Entrar no dashboard"}
            </button>
          </form>
        </section>
      </main>
    );
  }

  return (
    <main className="shell dashboard">
      <header className="topbar">
        <div>
          <h1>HelpDesk Pro</h1>
          <p>Sessao autenticada: {userLabel}</p>
        </div>
        <div className="actions">
          <button onClick={() => fetchTickets()} disabled={loading}>
            {loading ? "Atualizando..." : "Atualizar"}
          </button>
          <button
            className="secondary"
            onClick={() => {
              setLogged(false);
              setToken("");
              setTickets([]);
            }}
            type="button"
          >
            Sair
          </button>
        </div>
      </header>

      <section className="stats">
        <article>
          <span>Total de chamados</span>
          <strong>{tickets.length}</strong>
        </article>
        <article>
          <span>Em aberto</span>
          <strong>{totalOpen}</strong>
        </article>
        <article>
          <span>Criticos</span>
          <strong>{totalCritical}</strong>
        </article>
        <article>
          <span>Em progresso</span>
          <strong>{totalInProgress}</strong>
        </article>
      </section>

      <section className="grid">
        <article className="panel">
          <h2>Novo chamado</h2>
          <form onSubmit={createTicket} className="stack">
            <label>
              Titulo
              <input
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="Ex.: Sem acesso ao ERP"
                required
              />
            </label>
            <label>
              Descricao
              <textarea
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Descreva o problema"
                required
              />
            </label>
            <label>
              Prioridade
              <select
                value={priority}
                onChange={(event) =>
                  setPriority(event.target.value as TicketPriority)
                }
              >
                <option value="LOW">Baixa</option>
                <option value="MEDIUM">Media</option>
                <option value="HIGH">Alta</option>
                <option value="CRITICAL">Critica</option>
              </select>
            </label>
            <label>
              ID tecnico
              <input
                type="number"
                value={assignedToUserId}
                onChange={(event) => setAssignedToUserId(Number(event.target.value))}
              />
            </label>
            {error ? <small className="error">{error}</small> : null}
            <button type="submit" disabled={loading}>
              {loading ? "Enviando..." : "Criar chamado"}
            </button>
          </form>
        </article>

        <article className="panel">
          <h2>Fila de chamados</h2>
          <ul className="tickets">
            {tickets.length === 0 ? (
              <li className="ticket empty">Sem chamados ainda.</li>
            ) : (
              tickets.map((ticket) => (
                <li className="ticket" key={ticket.id}>
                  <div className="ticket-head">
                    <strong>{ticket.title}</strong>
                    <span className={`pill ${ticket.priority.toLowerCase()}`}>
                      {ticket.priority}
                    </span>
                  </div>
                  <p>{ticket.description}</p>
                  <div className="ticket-meta">
                    <span>Status: {ticket.status}</span>
                    <span>Solicitante: {ticket.openedByName}</span>
                    <span>Tecnico: {ticket.assignedToName ?? "Nao atribuido"}</span>
                  </div>
                  {editingTicketId === ticket.id ? (
                    <div className="edit-box">
                      <label>
                        Status
                        <select
                          value={editStatus}
                          onChange={(event) =>
                            setEditStatus(event.target.value as TicketStatus)
                          }
                        >
                          <option value="OPEN">OPEN</option>
                          <option value="IN_PROGRESS">IN_PROGRESS</option>
                          <option value="RESOLVED">RESOLVED</option>
                          <option value="CLOSED">CLOSED</option>
                        </select>
                      </label>
                      <label>
                        Prioridade
                        <select
                          value={editPriority}
                          onChange={(event) =>
                            setEditPriority(event.target.value as TicketPriority)
                          }
                        >
                          <option value="LOW">LOW</option>
                          <option value="MEDIUM">MEDIUM</option>
                          <option value="HIGH">HIGH</option>
                          <option value="CRITICAL">CRITICAL</option>
                        </select>
                      </label>
                      <div className="row">
                        <button type="button" onClick={() => updateTicket(ticket.id)}>
                          Salvar
                        </button>
                        <button className="secondary" type="button" onClick={cancelEdit}>
                          Cancelar
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="row">
                      <button type="button" onClick={() => startEdit(ticket)}>
                        Editar
                      </button>
                      <button
                        className="danger"
                        type="button"
                        disabled={deletingTicketId === ticket.id}
                        onClick={() => deleteTicket(ticket.id)}
                      >
                        {deletingTicketId === ticket.id ? "Excluindo..." : "Excluir"}
                      </button>
                    </div>
                  )}
                </li>
              ))
            )}
          </ul>
        </article>
      </section>
    </main>
  );
}
