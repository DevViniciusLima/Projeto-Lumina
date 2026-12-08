import { useState, useEffect } from "react";
import { Table, Button, Container, Alert } from "react-bootstrap";
import api from "../services/api";
import FormCliente from "../components/FormCliente";
import ModalConfirmacao from "../components/ModalConfirmacao";

export default function Clientes() {
  const [clientes, setClientes] = useState([]);
  const [erro, setErro] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [clienteEmEdicao, setClienteEmEdicao] = useState(null);
  const [showConfirm, setShowConfirm] = useState(false);
  const [idParaExcluir, setIdParaExcluir] = useState(null);
  const formatarTelefoneExibicao = (tel) => {
    if (!tel) return "-";
    const t = tel.replace(/\D/g, "");
    if (t.length === 11)
      return t.replace(/^(\d{2})(\d{5})(\d{4})$/, "($1) $2-$3");
    if (t.length === 10)
      return t.replace(/^(\d{2})(\d{4})(\d{4})$/, "($1) $2-$3");
    return tel;
  };

  const formatarCPFExibicao = (cpf) => {
    if (!cpf) return "-";
    const c = cpf.replace(/\D/g, "");
    if (c.length === 11)
      return c.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
    return cpf;
  };

  const carregarClientes = async () => {
    try {
      const response = await api.get("/clientes");
      setClientes(response.data);
      setErro("");
    } catch (error) {
      setErro("Erro ao carregar clientes.");
    }
  };

  useEffect(() => {
    carregarClientes();
  }, []);

  const solicitarExclusao = (id) => {
    setIdParaExcluir(id);
    setShowConfirm(true);
  };

  const confirmarExclusao = async () => {
    try {
      await api.delete(`/clientes/${idParaExcluir}`);
      carregarClientes();
      setErro("");
    } catch (error) {
      if (error.response && error.response.data) {
        setErro(
          typeof error.response.data === "string"
            ? error.response.data
            : "Erro ao deletar cliente.",
        );
      } else {
        setErro("Erro ao deletar cliente.");
      }
    } finally {
      setShowConfirm(false);
      setIdParaExcluir(null);
    }
  };

  const abrirModalNovo = () => {
    setClienteEmEdicao(null);
    setShowModal(true);
  };

  const abrirModalEdicao = (cliente) => {
    setClienteEmEdicao(cliente);
    setShowModal(true);
  };

  return (
    <Container>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2>Clientes</h2>
        <Button variant="primary" onClick={abrirModalNovo}>
          Novo Cliente
        </Button>
      </div>

      {erro && <Alert variant="danger">{erro}</Alert>}

      <Table striped bordered hover responsive>
        <thead>
          <tr>
            <th>ID</th>
            <th>Nome</th>
            <th>Telefone</th>
            <th>CPF</th>
            <th>Ações</th>
          </tr>
        </thead>
        <tbody>
          {clientes.map((cli) => (
            <tr key={cli.id}>
              <td>{cli.id}</td>
              <td>{cli.nome}</td>
              <td>
                {cli.telefone ? formatarTelefoneExibicao(cli.telefone) : "-"}
              </td>
              <td>{cli.cpf ? formatarCPFExibicao(cli.cpf) : "-"}</td>
              <td>
                <Button
                  variant="warning"
                  size="sm"
                  className="me-2"
                  onClick={() => abrirModalEdicao(cli)}
                >
                  Editar
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => solicitarExclusao(cli.id)}
                >
                  Excluir
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>

      <FormCliente
        show={showModal}
        handleClose={() => setShowModal(false)}
        clienteEmEdicao={clienteEmEdicao}
        atualizarLista={carregarClientes}
      />
      <ModalConfirmacao
        show={showConfirm}
        handleClose={() => setShowConfirm(false)}
        handleConfirm={confirmarExclusao}
        mensagem="Tem certeza que deseja excluir este cliente?"
      />
    </Container>
  );
}
