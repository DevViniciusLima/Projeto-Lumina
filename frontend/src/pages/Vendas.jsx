import { useState, useEffect } from "react";
import {
  Container,
  Row,
  Col,
  Card,
  Form,
  Button,
  Table,
  Alert,
} from "react-bootstrap";
import api from "../services/api";

export default function Vendas() {
  const [clientes, setClientes] = useState([]);
  const [produtos, setProdutos] = useState([]);
  const [historicoVendas, setHistoricoVendas] = useState([]);

  const [clienteId, setClienteId] = useState("");
  const [carrinho, setCarrinho] = useState([]);
  const [produtoSelecionadoId, setProdutoSelecionadoId] = useState("");
  const [quantidade, setQuantidade] = useState(1);
  const [mensagem, setMensagem] = useState({ tipo: "", texto: "" });

  const carregarDados = async () => {
    try {
      const [resClientes, resProdutos, resVendas] = await Promise.all([
        api.get("/clientes"),
        api.get("/produtos"),
        api.get("/vendas"),
      ]);
      setClientes(resClientes.data);
      setProdutos(resProdutos.data);
      setHistoricoVendas(resVendas.data);
    } catch (error) {
      console.error("Erro ao carregar dados", error);
    }
  };

  useEffect(() => {
    carregarDados();
  }, []);

  // --- FUNÇÕES DE DESCONTO ---
  const estaProximoDoVencimento = (dataValidade) => {
    if (!dataValidade) return false;
    const hoje = new Date();
    const validade = new Date(dataValidade);
    validade.setMinutes(validade.getMinutes() + validade.getTimezoneOffset());
    const diferencaDias = (validade - hoje) / (1000 * 60 * 60 * 24);
    return diferencaDias >= 0 && diferencaDias <= 30;
  };

  const calcularPrecoComDesconto = (preco) => {
    return preco * 0.7;
  };

  // --- AÇÕES DO CARRINHO ---
  const adicionarAoCarrinho = () => {
    if (!produtoSelecionadoId) {
      setMensagem({ tipo: "warning", texto: "Selecione um produto primeiro." });
      return;
    }

    const produtoObj = produtos.find(
      (p) => p.id === parseInt(produtoSelecionadoId),
    );

    if (produtoObj.quantidadeEstoque < quantidade) {
      setMensagem({
        tipo: "danger",
        texto: "Estoque insuficiente para este produto!",
      });
      return;
    }

    const precoFinal = estaProximoDoVencimento(produtoObj.dataValidade)
      ? calcularPrecoComDesconto(produtoObj.preco)
      : produtoObj.preco;

    const itemExistente = carrinho.find(
      (item) => item.produtoId === produtoObj.id,
    );

    if (itemExistente) {
      setCarrinho(
        carrinho.map((item) =>
          item.produtoId === produtoObj.id
            ? { ...item, quantidade: item.quantidade + quantidade }
            : item,
        ),
      );
    } else {
      setCarrinho([
        ...carrinho,
        {
          produtoId: produtoObj.id,
          nome: produtoObj.nome,
          preco: precoFinal,
          quantidade: quantidade,
        },
      ]);
    }

    setMensagem({ tipo: "", texto: "" });
    setQuantidade(1);
    setProdutoSelecionadoId("");
  };

  // FUNÇÃO DE REMOVER ITEM (Nova e simplificada)
  const removerDoCarrinho = (idParaRemover) => {
    const novoCarrinho = carrinho.filter(
      (item) => item.produtoId !== idParaRemover,
    );
    setCarrinho(novoCarrinho);
  };

  const totalCarrinho = carrinho.reduce(
    (acc, item) => acc + item.preco * item.quantidade,
    0,
  );

  const finalizarVenda = async () => {
    if (!clienteId || carrinho.length === 0) {
      setMensagem({
        tipo: "warning",
        texto: "Selecione um cliente e adicione produtos.",
      });
      return;
    }

    const dadosVenda = {
      cliente: { id: parseInt(clienteId) },
      itens: carrinho.map((item) => ({
        produto: { id: item.produtoId },
        quantidade: item.quantidade,
        precoUnitario: item.preco,
      })),
    };

    try {
      await api.post("/vendas", dadosVenda);
      setMensagem({ tipo: "success", texto: "Venda realizada com sucesso!" });
      setCarrinho([]);
      setClienteId("");
      carregarDados();
    } catch (error) {
      setMensagem({ tipo: "danger", texto: "Erro ao finalizar a venda." });
    }
  };

  return (
    <Container className="mt-4">
      <h2 className="mb-4">Caixa / Registrar Venda</h2>

      {mensagem.texto && (
        <Alert variant={mensagem.tipo}>{mensagem.texto}</Alert>
      )}

      <Row>
        <Col md={7}>
          <Card className="mb-3 shadow-sm">
            <Card.Body>
              <h5>Adicionar Produto</h5>
              <Row className="align-items-end">
                <Col md={6}>
                  <Form.Label>Produto</Form.Label>
                  <Form.Select
                    value={produtoSelecionadoId}
                    onChange={(e) => setProdutoSelecionadoId(e.target.value)}
                  >
                    <option value="">Selecione...</option>
                    {produtos.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.nome} (Estoque: {p.quantidadeEstoque})
                      </option>
                    ))}
                  </Form.Select>
                </Col>
                <Col md={3}>
                  <Form.Label>Qtd</Form.Label>
                  <Form.Control
                    type="number"
                    min="1"
                    value={quantidade}
                    onChange={(e) => setQuantidade(parseInt(e.target.value))}
                  />
                </Col>
                <Col md={3}>
                  <Button
                    variant="info"
                    className="w-100 text-white"
                    onClick={adicionarAoCarrinho}
                  >
                    Adicionar
                  </Button>
                </Col>
              </Row>
            </Card.Body>
          </Card>

          <Table striped bordered hover>
            <thead>
              <tr>
                <th>Produto</th>
                <th>Qtd</th>
                <th>Preço Unit.</th>
                <th>Subtotal</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {carrinho.map((item) => (
                <tr key={item.produtoId}>
                  <td>{item.nome}</td>
                  <td>{item.quantidade}</td>
                  <td>R$ {item.preco.toFixed(2)}</td>
                  <td>R$ {(item.preco * item.quantidade).toFixed(2)}</td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-outline-danger btn-sm"
                      onClick={() => removerDoCarrinho(item.produtoId)}
                    >
                      ✕
                    </button>
                  </td>
                </tr>
              ))}
              {carrinho.length === 0 && (
                <tr>
                  <td colSpan="5" className="text-center text-muted">
                    Nenhum item no carrinho
                  </td>
                </tr>
              )}
            </tbody>
          </Table>
        </Col>

        <Col md={5}>
          <Card className="shadow-sm border-primary">
            <Card.Header className="bg-primary text-white">
              Resumo da Venda
            </Card.Header>
            <Card.Body>
              <Form.Group className="mb-4">
                <Form.Label>Cliente</Form.Label>
                <Form.Select
                  value={clienteId}
                  onChange={(e) => setClienteId(e.target.value)}
                >
                  <option value="">Selecione o Cliente...</option>
                  {clientes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nome}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>

              <div className="d-flex justify-content-between align-items-center mb-3">
                <h4 className="mb-0">Total:</h4>
                <h3 className="mb-0 text-success">
                  R$ {totalCarrinho.toFixed(2)}
                </h3>
              </div>

              <Button
                variant="success"
                size="lg"
                className="w-100"
                onClick={finalizarVenda}
                disabled={carrinho.length === 0 || !clienteId}
              >
                Finalizar Venda
              </Button>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <h3 className="mt-5 mb-3">Últimas Vendas</h3>
      <Table striped bordered hover size="sm">
        <thead>
          <tr>
            <th>ID Venda</th>
            <th>Data/Hora</th>
            <th>Cliente</th>
            <th>Valor Total</th>
          </tr>
        </thead>
        <tbody>
          {historicoVendas
            .slice()
            .reverse()
            .map((venda) => (
              <tr key={venda.id}>
                <td>#{venda.id}</td>
                <td>{new Date(venda.dataVenda).toLocaleString("pt-BR")}</td>
                <td>{venda.cliente ? venda.cliente.nome : "Cliente Balcão"}</td>
                <td className="text-success fw-bold">
                  R$ {venda.valorTotal.toFixed(2)}
                </td>
              </tr>
            ))}
        </tbody>
      </Table>
    </Container>
  );
}
