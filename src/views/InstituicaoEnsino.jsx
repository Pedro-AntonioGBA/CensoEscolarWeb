<<<<<<< HEAD
import { useEffect, useState } from 'react';
import {
  Button,
  Col,
  Form,
  OverlayTrigger,
  Row,
  Table,
  Tooltip,
} from 'react-bootstrap';
import { FaPlus } from 'react-icons/fa';
import { FaMagnifyingGlass } from 'react-icons/fa6';
import { FaTrash } from "react-icons/fa";

const InstituicaoEnsino = () => {
  let [instituicoesEnsino, setInstituicoesEnsino] = useState([]);

  const listarInstituicoesEnsino = () => {
    console.log('Listando as IEs');

    fetch('http://localhost:5000/instituicoesensino?_page=1&_per_page=10')
      .then((response) => {
        return response.json();
      })
      .then((data) => {
        console.log(data);
        setInstituicoesEnsino([...data]);
      })
      .catch((error) => {
        console.log('Erro na requisição da API.');
      });
  };

  useEffect(() => {
    listarInstituicoesEnsino();
  }, []);

  const buscarHandleClick = (event) => {};

  const handleClickAdicionarIE = (event) => {
    console.log('Adionando uma IE');
    let instituicaoEnsino = { nome: 'IFPB - Campina Grande' };
    // instituicoesEnsino.push(instituicaoEnsino);
    setInstituicoesEnsino([...instituicoesEnsino, instituicaoEnsino]);
  };

  const removerHandleClick = (id) => {
  if (!window.confirm('Deseja realmente remover esta Instituição de Ensino?')) {
    return;
  }

  // Itens criados só no estado local (botão "+") não têm id na API
  if (id === undefined) {
    setInstituicoesEnsino(
      instituicoesEnsino.filter((ie) => ie.id !== undefined)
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
      // Remove a IE da lista local sem recarregar da API
      setInstituicoesEnsino((anteriores) =>
        anteriores.filter((ie) => ie.id !== id)
      );
    })
    .catch((error) => {
      console.log('Erro ao remover a IE.', error);
    });
};

  {instituicoesEnsino.map((instituicaoEnsino, i) => {
  return (
    <tr key={instituicaoEnsino.id ?? `local-${i}`}>
      <td>{i + 1}</td>
      <td>{instituicaoEnsino.no_entidade}</td>
      <td>
        <OverlayTrigger placement="top" overlay={<Tooltip>Remover</Tooltip>}>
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
          <OverlayTrigger
            placement="top"
            overlay={<Tooltip>Adicionar</Tooltip>}
          >
            <Button onClick={handleClickAdicionarIE}>
              <FaPlus />
            </Button>
          </OverlayTrigger>
        </Col>
      </Row>

      <Button onClick={removerHandleClick}>Remover</Button>
=======
import {Table} from 'react-bootstrap';
import escolasUrl from '../datasets/escolas.json?url';
import { useEffect, useState } from 'react';
const InstituicaoEnsino = () => {
const [escolas, setEscolas] = useState([]);

  useEffect(() => {
  fetch(escolasUrl)
    .then(response => response.json())
    .then(dados => setEscolas(dados))
    .catch(erro => console.error(erro));
}, []);
  const escolasPB = escolas.filter((escola)=> escola.SG_UF == 'PB').sort((a,b)=> b.QT_MAT_BAS - a.QT_MAT_BAS).slice(0,10);

  return (
    <>

>>>>>>> c7b1750682deab839e67c5c3c6481db7c8c3abbb
      <Table striped bordered hover>
        <thead>
          <tr>
            <th>#</th>
            <th>Nome</th>
<<<<<<< HEAD
          </tr>
        </thead>
        <tbody>
          {instituicoesEnsino.map((instituicaoEnsino, i) => {
            return (
              <tr key={i}>
                <td>{i + 1}</td>
                <td>{instituicaoEnsino.no_entidade}</td>
=======
            <th>Quantidade de Matrículas</th>
          </tr>
        </thead>
        <tbody>
          {escolasPB.map((instituicaoEnsino, i) => {
            return (
              <tr key={i}>
                <td>{i + 1}</td>
                <td>{instituicaoEnsino.NO_ENTIDADE}</td>
                <td>{instituicaoEnsino.QT_MAT_BAS}</td>
>>>>>>> c7b1750682deab839e67c5c3c6481db7c8c3abbb
              </tr>
            );
          })}
        </tbody>
      </Table>
    </>
  );
};

export default InstituicaoEnsino;
