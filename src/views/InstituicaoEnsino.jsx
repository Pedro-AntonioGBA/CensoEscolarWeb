import { useEffect, useState } from 'react';
import {
  Button,
  Col,
  Form,
  OverlayTrigger,
  Modal,
  Row,
  Table,
  Tooltip,
} from 'react-bootstrap';
import { FaPlus, FaTrash } from 'react-icons/fa';
import { FaMagnifyingGlass } from 'react-icons/fa6';

const InstituicaoEnsino = () => {
  const [instituicoesEnsino, setInstituicoesEnsino] = useState([]);

  const [show, setShow] = useState(false);
  const handleShow = () => setShow(!show);

  const listarInstituicoesEnsino = () => {
    fetch('http://localhost:5000/instituicoesensino?_page=1&_per_page=10')
      .then((response) => response.json())
      .then((data) => {
        setInstituicoesEnsino([...data]);
      })
      .catch((error) => {
        console.log('Erro na requisição da API.', error);
      });
  };

  useEffect(() => {
    listarInstituicoesEnsino();
  }, []);


  const [instituicao, setInstituicao] = useState({
    nome: '',
    codigo: '',
    municipio: '',
    estado: '',
    matriculas: '',
    endereco: '',
    tipo: ''
  });

  const handleChange = (e) => {
  const { name, value } = e.target;

  setInstituicao({
    ...instituicao,
    [name]: value
  });
};
  const buscarHandleClick = (event) => {};

  const handleClickAdicionarIE = (event) => {
    const instituicaoEnsino = {
      no_entidade: 'IFPB - Campina Grande',
      qt_mat_bas: 0,
    };
    setInstituicoesEnsino([...instituicoesEnsino, instituicaoEnsino]);
  };

  const removerHandleClick = (id) => {
    if (!window.confirm('Deseja realmente remover esta Instituição de Ensino?')) {
      return;
    }

    if (id === undefined) {
      setInstituicoesEnsino((anteriores) =>
        anteriores.filter((ie) => ie.id !== undefined)
      );
      return;
    }

    fetch(`http://localhost:5000/instituicoesensino/${id}`, {
      method: 'DELETE',
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Status ${response.status}`);
        }
        setInstituicoesEnsino((anteriores) =>
          anteriores.filter((ie) => ie.id !== id)
        );
      })
      .catch((error) => {
        console.log('Erro ao remover a IE.', error);
      });
  };

  return (
    <>
      <Row className="pt-4">
        <Col xs="10" lg="10">
          <Form.Control type="text" placeholder="Busca" />
        </Col>
        <Col xs="2" lg="2" className="d-flex gap-2">
          <OverlayTrigger placement="top" overlay={<Tooltip>Buscar</Tooltip>}>
            <Button onClick={buscarHandleClick}>
              <FaMagnifyingGlass />
            </Button>
          </OverlayTrigger>
          <OverlayTrigger placement="top" overlay={<Tooltip>Adicionar</Tooltip>}>
            <Button onClick={handleShow}>
              <FaPlus />
            </Button>
          </OverlayTrigger>

          <Modal show={show} onHide={handleShow}>
        <Modal.Header closeButton>
          <Modal.Title>Modal heading</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
      <Form.Group className="mb-3" controlId="formBasicEmail">
        <Form.Label>Email address</Form.Label>
        <Form.Control type="email" placeholder="Enter email" />
        <Form.Text className="text-muted">
          We'll never share your email with anyone else.
        </Form.Text>
      </Form.Group>

      <Form.Group className="mb-3" controlId="formBasicPassword">
        <Form.Label>Password</Form.Label>
        <Form.Control type="password" placeholder="Password" />
      </Form.Group>
      <Form.Group className="mb-3" controlId="formBasicCheckbox">
        <Form.Check type="checkbox" label="Check me out" />
      </Form.Group>
    </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleShow}>
            Close
          </Button>
          <Button variant="primary" onClick={handleShow}>
            Save Changes
          </Button>
        </Modal.Footer>
      </Modal>
        </Col>
      </Row>

      <Table striped bordered hover>
        <thead>
          <tr>
            <th>#</th>
            <th>Nome</th>
            <th>Quantidade de Matrículas</th>
            <th>Ações</th>
          </tr>
        </thead>
        <tbody>
          {instituicoesEnsino.map((instituicaoEnsino, i) => {
            return (
              <tr key={instituicaoEnsino.id ?? `local-${i}`}>
                <td>{i + 1}</td>
                <td>{instituicaoEnsino.no_entidade}</td>
                <td>{instituicaoEnsino.qt_mat_bas}</td>
                <td>
                  <OverlayTrigger
                    placement="top"
                    overlay={<Tooltip>Remover</Tooltip>}
                  >
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => removerHandleClick(instituicaoEnsino.id)}
                    >
                      <FaTrash />
                    </Button>
                  </OverlayTrigger>
                </td>
              </tr>
            );
          })}
        </tbody>
      </Table>
    </>
  );
};

export default InstituicaoEnsino;
