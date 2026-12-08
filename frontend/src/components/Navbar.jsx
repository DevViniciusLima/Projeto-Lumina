import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Navbar, Nav, Container, Dropdown } from "react-bootstrap";
import logoLumina from "/logo.png"; // Importa a imagem da pasta public

export default function Menu() {
  // Pega o tema salvo ou inicia no claro
  const [tema, setTema] = useState(localStorage.getItem("tema") || "light");

  useEffect(() => {
    // Aplica o tema no HTML
    document.documentElement.setAttribute("data-bs-theme", tema);

    // Se for alto contraste, aplicamos uma classe extra de estilização
    if (tema === "contrast") {
      document.body.style.backgroundColor = "#000000";
      document.body.style.color = "#FFFF00"; // Amarelo no preto (padrão de acessibilidade)
    } else {
      document.body.style.backgroundColor = ""; // Reseta para o padrão do Bootstrap
      document.body.style.color = "";
    }

    localStorage.setItem("tema", tema);
  }, [tema]);

  return (
    <Navbar
      bg="body-tertiary"
      data-bs-theme={tema === "contrast" ? "dark" : tema}
      expand="lg"
      className="mb-4 shadow-sm"
      style={{ borderBottom: "1px solid rgba(255,255,255,0.1)" }}
    >
      <Container>
        <Navbar.Brand as={Link} to="/" className="d-flex align-items-center">
          <img
            src={logoLumina}
            alt="Logo Lumina"
            width="60"
            height="35"
            className="me-2"
            style={{ objectFit: "contain" }}
          />
          <strong>Lumina</strong>
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="ms-auto align-items-center">
            <Nav.Link as={Link} to="/">
              Dashboard
            </Nav.Link>
            <Nav.Link as={Link} to="/produtos">
              Produtos
            </Nav.Link>
            <Nav.Link as={Link} to="/categorias">
              Categorias
            </Nav.Link>
            <Nav.Link as={Link} to="/clientes">
              Clientes
            </Nav.Link>
            <Nav.Link as={Link} to="/vendas">
              Vendas
            </Nav.Link>

            {/* Botão de Acessibilidade Forçado a aparecer */}
            <Dropdown className="ms-lg-3 mt-2 mt-lg-0" align="end">
              <Dropdown.Toggle
                variant="outline-warning"
                size="sm"
                id="dropdown-tema"
                style={{ boxShadow: "none" }}
              >
                {tema === "light"
                  ? "☀️ Claro"
                  : tema === "dark"
                    ? "🌙 Escuro"
                    : "♿ Contraste"}
              </Dropdown.Toggle>
              <Dropdown.Menu>
                <Dropdown.Item onClick={() => setTema("light")}>
                  ☀️ Claro
                </Dropdown.Item>
                <Dropdown.Item onClick={() => setTema("dark")}>
                  🌙 Escuro
                </Dropdown.Item>
                <Dropdown.Item onClick={() => setTema("contrast")}>
                  👁️ Alto Contraste
                </Dropdown.Item>
              </Dropdown.Menu>
            </Dropdown>
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}
