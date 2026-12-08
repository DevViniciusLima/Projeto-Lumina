import { useState, useEffect } from "react";
import { Modal, Button, Form } from "react-bootstrap";
import api from "../services/api";

export default function FormCategoria({
  show,
  handleClose,
  categoriaEmEdicao,
  atualizarLista,
}) {
  const [nome, setNome] = useState("");
  const [descricao, setDescricao] = useState("");

  // Se houver uma categoria para editar, preenche os campos
  useEffect(() => {
    if (categoriaEmEdicao) {
      setNome(categoriaEmEdicao.nome);
      setDescricao(categoriaEmEdicao.descricao);
    } else {
      setNome("");
      setDescricao("");
    }
  }, [categoriaEmEdicao, show]);

  const salvar = async (e) => {
    e.preventDefault();
    const dados = { nome, descricao };

    try {
      if (categoriaEmEdicao) {
        // Update
        await api.put(`/categorias/${categoriaEmEdicao.id}`, dados);
      } else {
        // Create
        await api.post("/categorias", dados);
      }
      atualizarLista(); // Recarrega a tabela
      handleClose(); // Fecha o modal
    } catch (error) {
      alert("Erro ao salvar categoria.");
    }
  };

  return (
    <Modal show={show} onHide={handleClose}>
      <Modal.Header closeButton>
        <Modal.Title>
          {categoriaEmEdicao ? "Editar Categoria" : "Nova Categoria"}
        </Modal.Title>
      </Modal.Header>
      <Form onSubmit={salvar}>
        <Modal.Body>
          <Form.Group className="mb-3">
            <Form.Label>Nome</Form.Label>
            <Form.Control
              type="text"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              required
            />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label>Descrição</Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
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
