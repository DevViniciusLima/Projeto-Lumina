import { useState, useEffect } from "react";
import { Table, Button, Container, Alert } from "react-bootstrap";
import api from "../services/api";
import FormProduto from "../components/FormProduto";
import ModalConfirmacao from "../components/ModalConfirmacao";

export default function Produtos() {
  const [produtos, setProdutos] = useState([]);
  const [erro, setErro] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [produtoEmEdicao, setProdutoEmEdicao] = useState(null);

  const [showConfirm, setShowConfirm] = useState(false);
  const [idParaExcluir, setIdParaExcluir] = useState(null);

  const [ordenacao, setOrdenacao] = useState({
    coluna: "nome",
    direcao: "asc",
  });

  const carregarProdutos = async () => {
    try {
      const response = await api.get("/produtos");
      setProdutos(response.data);
      setErro("");
    } catch (error) {
      setErro("Erro ao carregar produtos.");
    }
  };

  const ordenarPor = (coluna) => {
    // Se clicar na mesma coluna, inverte a direção. Se for nova, começa em ascendente.
    const novaDirecao =
      ordenacao.coluna === coluna && ordenacao.direcao === "asc"
        ? "desc"
        : "asc";
    setOrdenacao({ coluna, direcao: novaDirecao });
  };

  // Cria uma cópia ordenada dos produtos para renderizar na tela
  const produtosOrdenados = [...produtos].sort((a, b) => {
    let valorA = a[ordenacao.coluna];
    let valorB = b[ordenacao.coluna];

    // Ajustes para campos que são objetos (como categoria) ou nulos (como validade)
    if (ordenacao.coluna === "categoria") {
      valorA = a.categoria ? a.categoria.nome : "";
      valorB = b.categoria ? b.categoria.nome : "";
    }
    if (ordenacao.coluna === "dataValidade") {
      valorA = a.dataValidade ? new Date(a.dataValidade).getTime() : 0;
      valorB = b.dataValidade ? new Date(b.dataValidade).getTime() : 0;
    }
    if (ordenacao.coluna === "preco") {
      valorA = a.preco;
      valorB = b.preco;
    }

    // Lógica de comparação (texto ou número)
    if (valorA < valorB) return ordenacao.direcao === "asc" ? -1 : 1;
    if (valorA > valorB) return ordenacao.direcao === "asc" ? 1 : -1;
    return 0;
  });

  useEffect(() => {
    carregarProdutos();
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

  const calcularPrecoComDesconto = (preco) => preco * 0.7;

  // --- AÇÕES DE EXCLUSÃO ---
  const solicitarExclusao = (id) => {
    setIdParaExcluir(id);
    setShowConfirm(true);
  };

  const confirmarExclusao = async () => {
    try {
      await api.delete(`/produtos/${idParaExcluir}`);
      carregarProdutos();
      setErro("");
    } catch (error) {
      if (error.response && error.response.data) {
        setErro(
          typeof error.response.data === "string"
            ? error.response.data
            : "Erro ao deletar produto.",
        );
      } else {
        setErro("Erro ao deletar produto.");
      }
    } finally {
      setShowConfirm(false);
      setIdParaExcluir(null);
    }
  };

  return (
    <Container>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2>Produtos</h2>
        <Button
          variant="primary"
          onClick={() => {
            setProdutoEmEdicao(null);
            setShowModal(true);
          }}
        >
          Novo Produto
        </Button>
      </div>

      {erro && <Alert variant="danger">{erro}</Alert>}

      <Table striped bordered hover responsive>
        <thead>
          <tr>
            <th style={{ cursor: "pointer" }} onClick={() => ordenarPor("id")}>
              ID{" "}
              {ordenacao.coluna === "id" &&
                (ordenacao.direcao === "asc" ? "⬆️" : "⬇️")}
            </th>
            <th
              style={{ cursor: "pointer" }}
              onClick={() => ordenarPor("nome")}
            >
              Produto{" "}
              {ordenacao.coluna === "nome" &&
                (ordenacao.direcao === "asc" ? "⬆️" : "⬇️")}
            </th>
            <th
              style={{ cursor: "pointer" }}
              onClick={() => ordenarPor("categoria")}
            >
              Categoria{" "}
              {ordenacao.coluna === "categoria" &&
                (ordenacao.direcao === "asc" ? "⬆️" : "⬇️")}
            </th>
            <th
              style={{ cursor: "pointer" }}
              onClick={() => ordenarPor("preco")}
            >
              Preço{" "}
              {ordenacao.coluna === "preco" &&
                (ordenacao.direcao === "asc" ? "⬆️" : "⬇️")}
            </th>
            <th
              style={{ cursor: "pointer" }}
              onClick={() => ordenarPor("quantidadeEstoque")}
            >
              Estoque{" "}
              {ordenacao.coluna === "quantidadeEstoque" &&
                (ordenacao.direcao === "asc" ? "⬆️" : "⬇️")}
            </th>
            <th
              style={{ cursor: "pointer" }}
              onClick={() => ordenarPor("dataValidade")}
            >
              Validade{" "}
              {ordenacao.coluna === "dataValidade" &&
                (ordenacao.direcao === "asc" ? "⬆️" : "⬇️")}
            </th>
            <th>Lote</th>
            <th>Ações</th>
          </tr>
        </thead>
        <tbody>
          {produtosOrdenados.map((prod) => (
            <tr key={prod.id}>
              <td>{prod.id}</td>
              <td>{prod.nome}</td>
              <td>{prod.categoria ? prod.categoria.nome : "Sem Categoria"}</td>

              {/* Lógica do Preço com Desconto */}
              <td>
                {estaProximoDoVencimento(prod.dataValidade) ? (
                  <div>
                    <span
                      className="text-muted text-decoration-line-through"
                      style={{ fontSize: "0.85em" }}
                    >
                      R$ {prod.preco.toFixed(2)}
                    </span>
                    <br />
                    <span className="text-danger fw-bold">
                      R$ {calcularPrecoComDesconto(prod.preco).toFixed(2)}
                    </span>
                    <br />
                    <small className="badge bg-danger">-30%</small>
                  </div>
                ) : (
                  <span>R$ {prod.preco.toFixed(2)}</span>
                )}
              </td>

              <td>{prod.quantidadeEstoque}</td>
              <td>
                {prod.dataValidade
                  ? new Date(prod.dataValidade).toLocaleDateString("pt-BR", {
                      timeZone: "UTC",
                    })
                  : "-"}
              </td>
              <td>{prod.lote || "-"}</td>
              <td>
                <Button
                  variant="warning"
                  size="sm"
                  className="me-2"
                  onClick={() => {
                    setProdutoEmEdicao(prod);
                    setShowModal(true);
                  }}
                >
                  Editar
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => solicitarExclusao(prod.id)}
                >
                  Excluir
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>

      <FormProduto
        show={showModal}
        handleClose={() => setShowModal(false)}
        produtoEmEdicao={produtoEmEdicao}
        atualizarLista={carregarProdutos}
      />

      <ModalConfirmacao
        show={showConfirm}
        handleClose={() => setShowConfirm(false)}
        handleConfirm={confirmarExclusao}
        mensagem="Tem certeza que deseja excluir este produto?"
      />
    </Container>
  );
}
