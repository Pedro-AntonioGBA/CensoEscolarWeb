import { useEffect, useState } from 'react';
import {
  Button,
  Col,
  Form,
  Modal,
  OverlayTrigger,
  Row,
  Table,
  Tooltip,
} from 'react-bootstrap';
import { FaPen, FaPlus, FaTrash } from 'react-icons/fa';
import { FaMagnifyingGlass } from 'react-icons/fa6';

const URL_API = 'http://localhost:5000/instituicoesensino';
const URL_UFS = 'http://localhost:5000';
const CAMPOS_VAZIOS = {
  no_entidade: '', co_entidade: '', no_uf: '', sg_uf: '', co_uf: '',
  no_municipio: '', co_municipio: '', nu_ano_censo: '', qt_mat_bas: '',
};

const InstituicaoEnsino = () => {
  const [instituicoesEnsino, setInstituicoesEnsino] = useState([]);
  const [show, setShow] = useState(false);
  const [ieEditando, setIeEditando] = useState(null);
  const [form, setForm] = useState(CAMPOS_VAZIOS);
  const [ufs, setUfs] = useState([]);
  const [municipios, setMunicipios] = useState([]);

const listarInstituicoesEnsino = () => {
  const url = `${URL_API}?_limit=10`;
  fetch(url)
    .then((response) => {
      if (!response.ok) throw new Error(`Status ${response.status} em ${url}`);
      return response.json();
    })
    .then((data) => {
      console.log('Quantidade recebida:', data.length);
      setInstituicoesEnsino(data);
    })
    .catch((error) => console.log('Erro na requisição da API.', error.message));
};
useEffect(() => {
  listarInstituicoesEnsino();
  fetch(`${URL_UFS}/estados?_sort=nome`)
    .then((r) => {
      if (!r.ok) throw new Error(`Status ${r.status} em estados`);
      return r.json();
    })
    .then(setUfs)
    .catch((error) => console.log('Erro ao carregar as UFs.', error.message));
}, []);


  const buscarHandleClick = () => {};


  const carregarMunicipios = (ufId) => {
  if (!ufId) {
    setMunicipios([]);
    return;
  }
  fetch(`${URL_UFS}/municipios?uf_id=${ufId}&_sort=nome`)
    .then((r) => r.json())
    .then(setMunicipios);
};

    const abrirModal = (ie = null) => {
    setIeEditando(ie);
    setForm(ie ? { ...CAMPOS_VAZIOS, ...ie } : CAMPOS_VAZIOS);
    carregarMunicipios(ie?.co_uf);
    setShow(true);
    };
  const fecharModal = () => setShow(false);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleUfChange = (e) => {
  const uf = ufs.find((u) => u.sigla === e.target.value);
  setForm({
    ...form,
    sg_uf: uf?.sigla ?? '',
    no_uf: uf?.nome ?? '',
    co_uf: uf?.id ?? '',
    co_municipio: '',
    no_municipio: '',
  });
  carregarMunicipios(uf?.id);
};

  const handleMunicipioChange = (e) => {
    const municipio = municipios.find((m) => String(m.id) === e.target.value);
    setForm({
      ...form,
      co_municipio: municipio?.id ?? '',
      no_municipio: municipio?.nome ?? '',
    });
  };

  const handleSalvar = () => {
    fetch(ieEditando ? `${URL_API}/${ieEditando.id}` : URL_API, {
      method: ieEditando ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })
      .then((response) => {
        if (!response.ok) throw new Error(`Status ${response.status}`);
        fecharModal();
        listarInstituicoesEnsino();
      })
      .catch((error) => console.log('Erro ao salvar a IE.', error));
  };

  const removerHandleClick = (id) => {
    fetch(`${URL_API}/${id}`, { method: 'DELETE' })
      .then((response) => {
        if (!response.ok) throw new Error(`Status ${response.status}`);
        setInstituicoesEnsino((anteriores) =>
          anteriores.filter((ie) => ie.id !== id),
        );
      })
      .catch((error) => console.log('Erro ao remover a IE.', error));
  };

  const campo = (nome, label, tipo = 'text') => (
    <Form.Group className="mb-2" controlId={nome}>
      <Form.Label>{label}</Form.Label>
      <Form.Control
        name={nome}
        type={tipo}
        value={form[nome]}
        onChange={handleChange}
      />
    </Form.Group>
  );

  return (
    <>
      <Row className="mb-2 pt-4">
        <Col xs="10" lg="10">
          <Form.Control type="text" placeholder="Busca" />
        </Col>
        <Col xs="2" lg="2" className="d-flex gap-2">
          <OverlayTrigger placement="top" overlay={<Tooltip>Buscar</Tooltip>}>
            <Button onClick={buscarHandleClick}>
              <FaMagnifyingGlass />
            </Button>
          </OverlayTrigger>
          <OverlayTrigger
            placement="top"
            overlay={<Tooltip>Adicionar</Tooltip>}
          >
            <Button type="button" onClick={() => abrirModal()}>
              <FaPlus />
            </Button>
          </OverlayTrigger>
        </Col>
      </Row>

      <Table striped bordered hover>
        <thead>
          <tr>
            <th>#</th>
            <th>Nome</th>
            <th>Opções</th>
          </tr>
        </thead>
        <tbody>
          {instituicoesEnsino.map((instituicaoEnsino, i) => (
            <tr key={instituicaoEnsino.id ?? `local-${i}`}>
              <td>{i + 1}</td>
              <td>{instituicaoEnsino.no_entidade}</td>
              <td>
                <OverlayTrigger
                  placement="top"
                  overlay={<Tooltip>Editar</Tooltip>}
                >
                  <Button
                    variant="warning"
                    size="sm"
                    className="me-1"
                    onClick={() => abrirModal(instituicaoEnsino)}
                  >
                    <FaPen />
                  </Button>
                </OverlayTrigger>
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
          ))}
        </tbody>
      </Table>

      <Modal show={show} onHide={fecharModal} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            {ieEditando ? 'Editar Instituição de Ensino' : 'Nova Instituição de Ensino'}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Row>
              <Col md={9}>{campo('no_entidade', 'Nome da IE')}</Col>
              <Col md={3}>{campo('co_entidade', 'Código da IE')}</Col>
            </Row>
            <Row>
              <Col md={4}>
                <Form.Group className="mb-2" controlId="sg_uf">
                  <Form.Label>UF</Form.Label>
                  <Form.Select
                    name="sg_uf"
                    value={form.sg_uf}
                    onChange={handleUfChange}
                  >
                    <option value="">Selecione...</option>
                    {ufs.map((uf) => (
                      <option key={uf.id} value={uf.sigla}>
                        {uf.nome}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={8}>
                <Form.Group className="mb-2" controlId="co_municipio">
                  <Form.Label>Município</Form.Label>
                  <Form.Select
                    name="co_municipio"
                    value={form.co_municipio}
                    onChange={handleMunicipioChange}
                    disabled={!form.sg_uf}
                  >
                    <option value="">Selecione...</option>
                    {municipios.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.nome}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>
            <Row>
              <Col md={6}>{campo('nu_ano_censo', 'Ano do censo', 'number')}</Col>
              <Col md={6}>
                {campo('qt_mat_bas', 'Matrículas na educação básica', 'number')}
              </Col>
            </Row>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={fecharModal}>
            Cancelar
          </Button>
          <Button variant="primary" onClick={handleSalvar}>
            Salvar
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default InstituicaoEnsino;
