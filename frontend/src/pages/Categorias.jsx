import { useState, useEffect } from "react";
import { Table, Button, Container, Alert } from "react-bootstrap";
import api from "../services/api";
import FormCategoria from "../components/FormCategoria";
import ModalConfirmacao from "../components/ModalConfirmacao";

export default function Categorias() {
  const [categorias, setCategorias] = useState([]);
  const [erro, setErro] = useState("");

  // Controle do Formulário
  const [showModal, setShowModal] = useState(false);
  const [categoriaEmEdicao, setCategoriaEmEdicao] = useState(null);

  // Controle do Modal de Exclusão
  const [showConfirm, setShowConfirm] = useState(false);
  const [idParaExcluir, setIdParaExcluir] = useState(null);

  const carregarCategorias = async () => {
    try {
      const response = await api.get("/categorias");
      setCategorias(response.data);
      setErro("");
    } catch (error) {
      setErro("Erro ao carregar categorias. O backend está rodando?");
    }
  };

  useEffect(() => {
    carregarCategorias();
  }, []);

  const abrirModalNovo = () => {
    setCategoriaEmEdicao(null);
    setShowModal(true);
  };

  const abrirModalEdicao = (categoria) => {
    setCategoriaEmEdicao(categoria);
    setShowModal(true);
  };

  // Funções de Exclusão
  const solicitarExclusao = (id) => {
    setIdParaExcluir(id);
    setShowConfirm(true);
  };

  const confirmarExclusao = async () => {
    try {
      await api.delete(`/categorias/${idParaExcluir}`);
      carregarCategorias();
      setErro("");
    } catch (error) {
      console.log("Erro completo:", error.response);

      if (error.response && error.response.data) {
        if (typeof error.response.data === "string") {
          setErro(error.response.data);
        } else if (error.response.data.message) {
          setErro(error.response.data.message);
        } else {
          setErro("Erro ao deletar categoria.");
        }
      } else {
        setErro("Erro de conexão com o servidor.");
      }
    } finally {
      setShowConfirm(false);
      setIdParaExcluir(null);
    }
  };

  return (
    <Container>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2>Categorias</h2>
        <Button variant="primary" onClick={abrirModalNovo}>
          Nova Categoria
        </Button>
      </div>

      {erro && <Alert variant="danger">{erro}</Alert>}

      <Table striped bordered hover responsive>
        <thead>
          <tr>
            <th>ID</th>
            <th>Nome</th>
            <th>Descrição</th>
            <th>Ações</th>
          </tr>
        </thead>
        <tbody>
          {categorias.map((cat) => (
            <tr key={cat.id}>
              <td>{cat.id}</td>
              <td>{cat.nome}</td>
              <td>{cat.descricao}</td>
              <td>
                <Button
                  variant="warning"
                  size="sm"
                  className="me-2"
                  onClick={() => abrirModalEdicao(cat)}
                >
                  Editar
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => solicitarExclusao(cat.id)}
                >
                  Excluir
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>

      {/* Modal de Criar/Editar */}
      <FormCategoria
        show={showModal}
        handleClose={() => setShowModal(false)}
        categoriaEmEdicao={categoriaEmEdicao}
        atualizarLista={carregarCategorias}
      />

      {/* Modal de Confirmação de Exclusão */}
      <ModalConfirmacao
        show={showConfirm}
        handleClose={() => setShowConfirm(false)}
        handleConfirm={confirmarExclusao}
        mensagem="Tem certeza que deseja excluir esta categoria? Isso não poderá ser desfeito."
      />
    </Container>
  );
}
