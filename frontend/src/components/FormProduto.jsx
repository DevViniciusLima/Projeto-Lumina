import { useState, useEffect } from "react";
import { Modal, Button, Form } from "react-bootstrap";
import api from "../services/api";

export default function FormProduto({
  show,
  handleClose,
  produtoEmEdicao,
  atualizarLista,
}) {
  const [nome, setNome] = useState("");
  const [preco, setPreco] = useState("");
  const [quantidadeEstoque, setQuantidadeEstoque] = useState("");
  const [dataValidade, setDataValidade] = useState("");
  const [lote, setLote] = useState("");
  const [categoriaId, setCategoriaId] = useState("");
  const [categorias, setCategorias] = useState([]);

  // Carrega as categorias para o Select
  useEffect(() => {
    if (show) {
      api.get("/categorias").then((res) => setCategorias(res.data));
    }
  }, [show]);

  useEffect(() => {
    if (produtoEmEdicao) {
      setNome(produtoEmEdicao.nome);
      setPreco(produtoEmEdicao.preco);
      setQuantidadeEstoque(produtoEmEdicao.quantidadeEstoque);
      setDataValidade(produtoEmEdicao.dataValidade || "");
      setLote(produtoEmEdicao.lote || "");
      setCategoriaId(
        produtoEmEdicao.categoria ? produtoEmEdicao.categoria.id : "",
      );
    } else {
      setNome("");
      setPreco("");
      setQuantidadeEstoque("");
      setDataValidade("");
      setLote("");
      setCategoriaId("");
    }
  }, [produtoEmEdicao, show]);

  const salvar = async (e) => {
    e.preventDefault();

    // --- VALIDAÇÃO DA DATA DE VALIDADE ---
    if (dataValidade) {
      const anoDigitado = new Date(dataValidade).getFullYear();
      const anoAtual = new Date().getFullYear();

      // Se o ano for menor que o atual ou maior que 10 anos no futuro, bloqueia.
      if (anoDigitado < anoAtual || anoDigitado > anoAtual + 10) {
        alert(
          `Ano inválido! Por favor, digite um ano entre ${anoAtual} e ${anoAtual + 10}.`,
        );
        return; // Para a execução e não salva
      }
    }
    // -------------------------------------

    const dados = {
      nome,
      preco: parseFloat(preco),
      quantidadeEstoque: parseInt(quantidadeEstoque),
      dataValidade: dataValidade || null,
      lote: lote || null,
      categoria: { id: parseInt(categoriaId) },
    };

    try {
      if (produtoEmEdicao) {
        await api.put(`/produtos/${produtoEmEdicao.id}`, dados);
      } else {
        await api.post("/produtos", dados);
      }
      atualizarLista();
      handleClose();
    } catch (error) {
      alert("Erro ao salvar produto. Verifique os campos.");
    }
  };

  return (
    <Modal show={show} onHide={handleClose}>
      <Modal.Header closeButton>
        <Modal.Title>
          {produtoEmEdicao ? "Editar Produto" : "Novo Produto"}
        </Modal.Title>
      </Modal.Header>
      <Form onSubmit={salvar}>
        <Modal.Body>
          <Form.Group className="mb-3">
            <Form.Label>Nome do Produto</Form.Label>
            <Form.Control
              type="text"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              required
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Categoria</Form.Label>
            <Form.Select
              value={categoriaId}
              onChange={(e) => setCategoriaId(e.target.value)}
              required
            >
              <option value="">Selecione uma categoria...</option>
              {categorias.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nome}
                </option>
              ))}
            </Form.Select>
          </Form.Group>

          <div className="row">
            <div className="col-md-6 mb-3">
              <Form.Label>Preço (R$)</Form.Label>
              <Form.Control
                type="number"
                step="0.01"
                value={preco}
                onChange={(e) => setPreco(e.target.value)}
                required
              />
            </div>
            <div className="col-md-6 mb-3">
              <Form.Label>Estoque</Form.Label>
              <Form.Control
                type="number"
                value={quantidadeEstoque}
                onChange={(e) => setQuantidadeEstoque(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="row">
            <div className="col-md-6 mb-3">
              <Form.Label>Data de Validade</Form.Label>
              <Form.Control
                type="date"
                value={dataValidade}
                onChange={(e) => setDataValidade(e.target.value)}
              />
            </div>
            <div className="col-md-6 mb-3">
              <Form.Label>Lote (Opcional)</Form.Label>
              <Form.Control
                type="text"
                value={lote}
                onChange={(e) => setLote(e.target.value)}
                placeholder="Ex: L2024-01"
              />
            </div>
          </div>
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
