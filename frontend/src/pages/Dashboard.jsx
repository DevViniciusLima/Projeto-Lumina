import { useState, useEffect } from "react";
import { Container, Row, Col, Card, Alert, Table } from "react-bootstrap";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import api from "../services/api";

export default function Dashboard() {
  const [produtosVencendo, setProdutosVencendo] = useState([]);
  const [produtosMenosVendidos, setProdutosMenosVendidos] = useState([]);

  const temaAtual = localStorage.getItem("tema") || "light";

  const [produtosMaisVendidos, setProdutosMaisVendidos] = useState([]);

  const [resumo, setResumo] = useState({
    totalVendido: 0,
    totalHoje: 0,
    totalMes: 0,
    quantidadeVendas: 0,
    vendas: [],
  });

  useEffect(() => {
    const carregarDados = async () => {
      try {
        const resEstatisticas = await api.get("/vendas/estatisticas");
        setResumo(resEstatisticas.data);

        const resProdutos = await api.get("/produtos");

        // Lógica de Validade
        const hoje = new Date();
        const daquiA30Dias = new Date();
        daquiA30Dias.setDate(hoje.getDate() + 30);

        const vencendo = resProdutos.data.filter((prod) => {
          if (!prod.dataValidade) return false;
          const validade = new Date(prod.dataValidade);
          validade.setMinutes(
            validade.getMinutes() + validade.getTimezoneOffset(),
          );
          return validade >= hoje && validade <= daquiA30Dias;
        });
        setProdutosVencendo(vencendo);

        // 3. Lógica de Produtos Mais e Menos Vendidos
        const contagemVendas = {};
        resEstatisticas.data.vendas.forEach((venda) => {
          venda.itens.forEach((item) => {
            const nomeProduto = item.produto.nome;
            contagemVendas[nomeProduto] =
              (contagemVendas[nomeProduto] || 0) + item.quantidade;
          });
        });

        const listaCompleta = Object.keys(contagemVendas).map((nome) => {
          // Acha o produto na lista de produtos para pegar o estoque atual
          const produtoOriginal = resProdutos.data.find((p) => p.nome === nome);
          return {
            nome,
            quantidade: contagemVendas[nome],
            estoque: produtoOriginal ? produtoOriginal.quantidadeEstoque : 0,
          };
        });

        // Menos vendidos (ordem crescente)
        const listaMenosVendidos = [...listaCompleta]
          .sort((a, b) => a.quantidade - b.quantidade)
          .slice(0, 5);

        // Mais vendidos (ordem decrescente)
        const listaMaisVendidos = [...listaCompleta]
          .sort((a, b) => b.quantidade - a.quantidade)
          .slice(0, 5);

        setProdutosMenosVendidos(listaMenosVendidos);
        setProdutosMaisVendidos(listaMaisVendidos);
      } catch (error) {
        console.error("Erro ao carregar dashboard", error);
      }
    };

    carregarDados();
  }, []);

  // Lógica do Gráfico por Dia
  const vendasAgrupadas = resumo.vendas.reduce((acc, venda) => {
    const dataFormatada = new Date(venda.dataVenda).toLocaleDateString(
      "pt-BR",
      {
        day: "2-digit",
        month: "2-digit",
        timeZone: "America/Sao_Paulo",
      },
    );

    if (acc[dataFormatada]) {
      acc[dataFormatada] += venda.valorTotal;
    } else {
      acc[dataFormatada] = venda.valorTotal;
    }
    return acc;
  }, {});

  const dadosGrafico = Object.keys(vendasAgrupadas)
    .map((data) => ({
      data: data,
      valor: vendasAgrupadas[data],

      dataParaOrdenar: new Date(data.split("/").reverse().join("-")),
    }))
    // Ordena da data mais antiga para a mais recente
    .sort((a, b) => a.dataParaOrdenar - b.dataParaOrdenar);

  return (
    <Container className="mt-4">
      <h2 className="mb-4">Dashboard</h2>

      <Row className="mb-4">
        {/* Vendas Hoje */}
        <Col md={4}>
          <Card className="bg-success text-white shadow-sm h-100">
            <Card.Body>
              <h6 className="text-uppercase">Vendas Hoje</h6>
              <h2 className="mb-0">R$ {resumo.totalHoje.toFixed(2)}</h2>
            </Card.Body>
          </Card>
        </Col>

        {/* Vendas no Mês */}
        <Col md={4}>
          <Card className="bg-primary text-white shadow-sm h-100">
            <Card.Body>
              <h6 className="text-uppercase">Vendas no Mês</h6>
              <h2 className="mb-0">R$ {resumo.totalMes.toFixed(2)}</h2>
            </Card.Body>
          </Card>
        </Col>

        {/* Vendas Totais */}
        <Col md={4}>
          <Card className="bg-secondary text-white shadow-sm h-100">
            <Card.Body>
              <h6 className="text-uppercase">Total Histórico</h6>
              <h2 className="mb-0">R$ {resumo.totalVendido.toFixed(2)}</h2>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row className="mb-4">
        <Col md={12}>
          <Card className="bg-info text-white shadow-sm">
            <Card.Body className="d-flex justify-content-between align-items-center">
              <h5 className="mb-0">Quantidade total de vendas realizadas:</h5>
              <h3 className="mb-0 fw-bold">{resumo.quantidadeVendas} vendas</h3>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row>
        {/* Gráfico de Vendas */}
        <Col md={7} className="mb-4">
          <Card className="shadow-sm h-100">
            <Card.Header className="bg-transparent">
              <strong>Histórico de Vendas (Por Dia)</strong>
            </Card.Header>
            <Card.Body>
              {dadosGrafico.length > 0 ? (
                <div style={{ width: "100%", height: 300 }}>
                  <ResponsiveContainer>
                    <LineChart
                      data={dadosGrafico}
                      margin={{ top: 5, right: 20, bottom: 5, left: 0 }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke={temaAtual === "dark" ? "#444" : "#ccc"}
                      />
                      <XAxis
                        dataKey="data"
                        stroke={temaAtual === "dark" ? "#ccc" : "#666"}
                      />
                      <YAxis stroke={temaAtual === "dark" ? "#ccc" : "#666"} />
                      <Tooltip
                        formatter={(value) => `R$ ${value.toFixed(2)}`}
                      />
                      <Line
                        type="monotone"
                        dataKey="valor"
                        stroke="#198754"
                        strokeWidth={3}
                        activeDot={{ r: 8 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <p className="text-muted text-center mt-5">
                  Nenhuma venda registrada ainda.
                </p>
              )}
            </Card.Body>
          </Card>
        </Col>

        {/* Alerta de Validade */}
        <Col md={5} className="mb-4">
          <Card className="shadow-sm h-100 border-danger">
            <Card.Header className="bg-danger text-white">
              <strong>⚠️ Alerta de Validade (Próximos 30 dias)</strong>
            </Card.Header>
            <Card.Body className="p-0">
              {produtosVencendo.length > 0 ? (
                <Table hover className="mb-0">
                  <tbody>
                    {produtosVencendo.map((prod) => (
                      <tr key={prod.id}>
                        <td>{prod.nome}</td>
                        <td className="text-end text-danger fw-bold">
                          Vence em:{" "}
                          {new Date(prod.dataValidade).toLocaleDateString(
                            "pt-BR",
                            { timeZone: "UTC" },
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              ) : (
                <p className="text-muted text-center mt-5">
                  Nenhum produto próximo do vencimento.
                </p>
              )}
            </Card.Body>
            {produtosVencendo.length > 0 && (
              <Card.Footer className="text-muted small">
                Considere aplicar um desconto para girar o estoque!
              </Card.Footer>
            )}
          </Card>
        </Col>

        {/* Produtos Mais e Menos Vendidos */}
        <Col md={6} className="mb-4">
          <Card className="shadow-sm border-success h-100">
            <Card.Header className="bg-success text-white">
              <strong> Produtos Mais Vendidos (Alta Saída)</strong>
            </Card.Header>
            <Card.Body className="p-0">
              {produtosMaisVendidos.length > 0 ? (
                <Table hover className="mb-0">
                  <thead>
                    <tr>
                      <th>Produto</th>
                      <th>Vendidos</th>
                      <th>Estoque Atual</th>
                    </tr>
                  </thead>
                  <tbody>
                    {produtosMaisVendidos.map((prod, index) => (
                      <tr key={index}>
                        <td>{prod.nome}</td>
                        <td className="text-success fw-bold">
                          {prod.quantidade} un.
                        </td>
                        <td>
                          {prod.estoque <= 5 ? (
                            <span className="badge bg-danger">
                              {prod.estoque} (Baixo)
                            </span>
                          ) : (
                            <span className="badge bg-secondary">
                              {prod.estoque}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              ) : (
                <p className="text-muted text-center p-3">
                  Nenhuma venda registrada.
                </p>
              )}
            </Card.Body>
          </Card>
        </Col>

        <Col md={6} className="mb-4">
          <Card className="shadow-sm border-warning h-100">
            <Card.Header className="bg-warning text-dark">
              <strong> Produtos Menos Vendidos (Giro Baixo)</strong>
            </Card.Header>
            <Card.Body className="p-0">
              {produtosMenosVendidos.length > 0 ? (
                <Table hover className="mb-0">
                  <thead>
                    <tr>
                      <th>Produto</th>
                      <th>Vendidos</th>
                      <th>Estoque Atual</th>
                    </tr>
                  </thead>
                  <tbody>
                    {produtosMenosVendidos.map((prod, index) => (
                      <tr key={index}>
                        <td>{prod.nome}</td>
                        <td className="text-danger fw-bold">
                          {prod.quantidade} un.
                        </td>
                        <td>
                          {prod.estoque <= 5 ? (
                            <span className="badge bg-danger">
                              {prod.estoque} (Baixo)
                            </span>
                          ) : (
                            <span className="badge bg-secondary">
                              {prod.estoque}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              ) : (
                <p className="text-muted text-center p-3">
                  Nenhuma venda registrada.
                </p>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}
