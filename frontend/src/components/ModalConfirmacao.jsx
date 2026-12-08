import { Modal, Button } from "react-bootstrap";

export default function ModalConfirmacao({
  show,
  handleClose,
  handleConfirm,
  mensagem,
}) {
  return (
    <Modal show={show} onHide={handleClose} centered size="sm">
      <Modal.Header closeButton>
        <Modal.Title>Atenção</Modal.Title>
      </Modal.Header>
      <Modal.Body>{mensagem}</Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={handleClose}>
          Cancelar
        </Button>
        <Button variant="danger" onClick={handleConfirm}>
          Sim, Excluir
        </Button>
      </Modal.Footer>
    </Modal>
  );
}
