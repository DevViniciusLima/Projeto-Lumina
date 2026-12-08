import { useState, useEffect } from "react";
import { Modal, Button, Form } from "react-bootstrap";
import api from "../services/api";

export default function FormCliente({
  show,
  handleClose,
  clienteEmEdicao,
  atualizarLista,
}) {
  const [nome, setNome] = useState("");
  const [telefone, setTelefone] = useState("");
  const [cpf, setCpf] = useState("");

  useEffect(() => {
    if (clienteEmEdicao) {
      setNome(clienteEmEdicao.nome);
      setTelefone(clienteEmEdicao.telefone || "");
      setCpf(clienteEmEdicao.cpf || "");
    } else {
      setNome("");
      setTelefone("");
      setCpf("");
    }
  }, [clienteEmEdicao, show]);

  // --- FUNÇÕES DE MÁSCARA ---
  const formatarTelefone = (valor) => {
    // Remove tudo o que não é número
    valor = valor.replace(/\D/g, "");
    // Limita a 11 números (DDD + 9 dígitos)
    valor = valor.substring(0, 11);
    // Aplica a máscara (XX) XXXXX-XXXX
    valor = valor.replace(/^(\d{2})(\d)/g, "($1) $2");
    valor = valor.replace(/(\d)(\d{4})$/, "$1-$2");
    return valor;
  };

  const formatarCPF = (valor) => {
    // Remove tudo o que não é número
    valor = valor.replace(/\D/g, "");
    // Limita a 11 números
    valor = valor.substring(0, 11);
    // Aplica a máscara XXX.XXX.XXX-XX
    valor = valor.replace(/(\d{3})(\d)/, "$1.$2");
    valor = valor.replace(/(\d{3})(\d)/, "$1.$2");
    valor = valor.replace(/(\d{3})(\d{1,2})$/, "$1-$2");
    return valor;
  };

  const salvar = async (e) => {
    e.preventDefault();

    // Ao salvar, removemos os pontos, traços e parênteses antes de enviar para o Java
    const dados = {
      nome,
      telefone: telefone.replace(/\D/g, ""), // Só números
      cpf: cpf.replace(/\D/g, ""), // Só números
    };

    try {
      if (clienteEmEdicao) {
        await api.put(`/clientes/${clienteEmEdicao.id}`, dados);
      } else {
        await api.post("/clientes", dados);
      }
      atualizarLista();
      handleClose();
    } catch (error) {
      alert("Erro ao salvar cliente. Verifique os campos.");
    }
  };

  return (
    <Modal show={show} onHide={handleClose}>
      <Modal.Header closeButton>
        <Modal.Title>
          {clienteEmEdicao ? "Editar Cliente" : "Novo Cliente"}
        </Modal.Title>
      </Modal.Header>
      <Form onSubmit={salvar}>
        <Modal.Body>
          <Form.Group className="mb-3">
            <Form.Label>Nome Completo</Form.Label>
            <Form.Control
              type="text"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              required
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Telefone / Celular</Form.Label>
            <Form.Control
              type="text"
              value={telefone}
              onChange={(e) => setTelefone(formatarTelefone(e.target.value))}
              placeholder="(11) 99999-9999"
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>CPF</Form.Label>
            <Form.Control
              type="text"
              value={cpf}
              onChange={(e) => setCpf(formatarCPF(e.target.value))}
              placeholder="000.000.000-00"
            />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleClose}>
            Cancelar
          </Button>
          <Button variant="primary" type="submit">
            Salvar
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}
