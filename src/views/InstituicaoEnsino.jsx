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

// Endereço da coleção de instituições de ensino no json-server
const URL_API = 'http://localhost:5000/instituicoesensino';
// Endereço da raiz do servidor, usado para buscar UFs e municípios
const URL_UFS = 'http://localhost:5000';
// Valores iniciais de todos os campos do formulário (usado para limpar o modal)
const CAMPOS_VAZIOS = {
  no_entidade: '', co_entidade: '', no_uf: '', sg_uf: '', co_uf: '',
  no_municipio: '', co_municipio: '', nu_ano_censo: '', qt_mat_bas: '',
};

const InstituicaoEnsino = () => {
  // Lista de escolas exibida na tabela
  const [instituicoesEnsino, setInstituicoesEnsino] = useState([]);
  // Controla se o modal está aberto (true) ou fechado (false)
  const [show, setShow] = useState(false);
  // Guarda a escola que está sendo editada (null = cadastro novo)
  const [ieEditando, setIeEditando] = useState(null);
  // Valores atuais dos campos do formulário
  const [form, setForm] = useState(CAMPOS_VAZIOS);
  // Lista de UFs para o select de UF
  const [ufs, setUfs] = useState([]);
  // Lista de municípios da UF selecionada
  const [municipios, setMunicipios] = useState([]);

  // Busca as 10 primeiras escolas no servidor e atualiza a tabela
  const listarInstituicoesEnsino = () => {
    const url = `${URL_API}?_limit=10`;
    fetch(url)
      .then((response) => {
        // Se o servidor responder com erro (ex.: 404), interrompe e mostra o status
        if (!response.ok) throw new Error(`Status ${response.status} em ${url}`);
        return response.json();
      })
      .then((data) => {
        // Registro de depuração: mostra quantas escolas chegaram (pode ser removido depois)
        console.log('Quantidade recebida:', data.length);
        setInstituicoesEnsino(data);
      })
      .catch((error) => console.log('Erro na requisição da API.', error.message));
  };

  // Executa uma única vez, ao montar o componente: carrega as escolas e as UFs
  useEffect(() => {
    listarInstituicoesEnsino();
    // Busca as UFs ordenadas pelo nome para preencher o select de UF
    fetch(`${URL_UFS}/estados?_sort=nome`)
      .then((r) => {
        if (!r.ok) throw new Error(`Status ${r.status} em estados`);
        return r.json();
      })
      .then(setUfs)
      .catch((error) => console.log('Erro ao carregar as UFs.', error.message));
  }, []);

  // Botão de busca: ainda não implementado
  const buscarHandleClick = () => {};

  // Busca no servidor apenas os municípios da UF informada (pelo código IBGE)
  const carregarMunicipios = (ufId) => {
    // Sem UF selecionada, esvazia a lista de municípios
    if (!ufId) {
      setMunicipios([]);
      return;
    }
    fetch(`${URL_UFS}/municipios?uf_id=${ufId}&_sort=nome`)
      .then((r) => r.json())
      .then(setMunicipios);
  };

  // Abre o modal: sem argumento, prepara cadastro novo; com uma escola, preenche para edição
  const abrirModal = (ie = null) => {
    setIeEditando(ie);
    // Edição: mescla os dados da escola com os campos vazios; cadastro: usa campos vazios
    setForm(ie ? { ...CAMPOS_VAZIOS, ...ie } : CAMPOS_VAZIOS);
    // Carrega os municípios da UF da escola (ou nenhum, se for cadastro novo)
    carregarMunicipios(ie?.co_uf);
    setShow(true);
  };

  // Fecha o modal
  const fecharModal = () => setShow(false);

  // Atualiza o campo de texto/número que disparou o evento, usando o atributo name
  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  // Ao escolher uma UF: preenche sigla, nome e código e limpa o município anterior
  const handleUfChange = (e) => {
    // Localiza a UF na lista pela sigla escolhida no select
    const uf = ufs.find((u) => u.sigla === e.target.value);
    setForm({
      ...form,
      sg_uf: uf?.sigla ?? '',
      no_uf: uf?.nome ?? '',
      co_uf: uf?.id ?? '',
      // Limpa o município, pois ele pertencia à UF anterior
      co_municipio: '',
      no_municipio: '',
    });
    // Carrega a lista de municípios da nova UF
    carregarMunicipios(uf?.id);
  };

  // Ao escolher um município: preenche código e nome
  const handleMunicipioChange = (e) => {
    // Localiza o município na lista pelo código escolhido no select
    const municipio = municipios.find((m) => String(m.id) === e.target.value);
    setForm({
      ...form,
      co_municipio: municipio?.id ?? '',
      no_municipio: municipio?.nome ?? '',
    });
  };

  // Salva a escola: PUT se estiver editando, POST se for cadastro novo
  const handleSalvar = () => {
    fetch(ieEditando ? `${URL_API}/${ieEditando.id}` : URL_API, {
      method: ieEditando ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })
      .then((response) => {
        if (!response.ok) throw new Error(`Status ${response.status}`);
        // Em caso de sucesso: fecha o modal e recarrega a tabela
        fecharModal();
        listarInstituicoesEnsino();
      })
      .catch((error) => console.log('Erro ao salvar a IE.', error));
  };

  // Remove a escola no servidor e, em caso de sucesso, também da tabela
  const removerHandleClick = (id) => {
    fetch(`${URL_API}/${id}`, { method: 'DELETE' })
      .then((response) => {
        if (!response.ok) throw new Error(`Status ${response.status}`);
        // Retira da lista local a escola removida, sem buscar tudo de novo
        setInstituicoesEnsino((anteriores) =>
          anteriores.filter((ie) => ie.id !== id),
        );
      })
      .catch((error) => console.log('Erro ao remover a IE.', error));
  };

  // Monta um campo de texto do formulário com rótulo (evita repetir o mesmo bloco)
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
      {/* Barra superior: campo de busca, botão de buscar e botão de adicionar */}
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
            {/* Abre o modal em modo de cadastro novo */}
            <Button type="button" onClick={() => abrirModal()}>
              <FaPlus />
            </Button>
          </OverlayTrigger>
        </Col>
      </Row>

      {/* Tabela com as escolas: número, nome e botões de ação */}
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
            // A chave é o id da escola; se não houver, usa a posição na lista
            <tr key={instituicaoEnsino.id ?? `local-${i}`}>
              <td>{i + 1}</td>
              <td>{instituicaoEnsino.no_entidade}</td>
              <td>
                {/* Botão de edição: abre o modal preenchido com a escola */}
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
                {/* Botão de remoção: apaga a escola */}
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

      {/* Modal de cadastro/edição. Título muda conforme o modo */}
      <Modal show={show} onHide={fecharModal} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            {ieEditando ? 'Editar Instituição de Ensino' : 'Nova Instituição de Ensino'}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            {/* Linha 1: nome e código da escola */}
            <Row>
              <Col md={9}>{campo('no_entidade', 'Nome da IE')}</Col>
              <Col md={3}>{campo('co_entidade', 'Código da IE')}</Col>
            </Row>
            {/* Linha 2: seleção de UF e de município (a lista de municípios depende da UF) */}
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
                  {/* Desabilitado enquanto nenhuma UF estiver selecionada */}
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
            {/* Linha 3: ano do censo e matrículas na educação básica */}
            <Row>
              <Col md={6}>{campo('nu_ano_censo', 'Ano do censo', 'number')}</Col>
              <Col md={6}>
                {campo('qt_mat_bas', 'Matrículas na educação básica', 'number')}
              </Col>
            </Row>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          {/* Cancela sem salvar */}
          <Button variant="secondary" onClick={fecharModal}>
            Cancelar
          </Button>
          {/* Envia os dados ao servidor (POST ou PUT) */}
          <Button variant="primary" onClick={handleSalvar}>
            Salvar
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default InstituicaoEnsino;
