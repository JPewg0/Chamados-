import { useContext, useEffect, useState } from "react"
import { AuthContext } from "../../contexts/auth"
import { FiPlus, FiMessageSquare, FiSearch, FiEdit2 } from "react-icons/fi";

import { db } from "../../services/firebaseConnection";
import { getDocs, collection, orderBy, limit, startAfter, query } from "firebase/firestore";

import { Link } from "react-router-dom";

import Header from "../../components/Header";
import Title from '../../components/Title'

import Modal from '../../components/Modal'

import './dashboard.css';
import { format } from "date-fns";

const listRef = collection(db, "chamados")

export default function Dashboard(){
    const { logout } = useContext(AuthContext);

    const [chamados, setChamados] = useState([]);
    const [loading, setLoading] = useState(true);

    const [isEmpty, setIsEmpty] = useState(false);
    const [lastDocs, setLastDocs] = useState();
    const [loadingMore, setLoadingMore] = useState(false);

    const [showPostModal, setShowPostModal] = useState(false);
    const [detail, setDetail] = useState();

    useEffect(() => {
        async function loadChamados(){
            const q = query(listRef, orderBy('creted', 'desc'), limit(5));

            const querySnapshot = await getDocs(q);
            setChamados([]);
            await updateState(querySnapshot);

            setLoading(false);

        }

        loadChamados();

        return () => { }
    }, [])

    async function updateState(querySnapshot){
        const isCollectionEmpty = querySnapshot.size === 0;

        if(!isCollectionEmpty){
            let lista = []; 

            querySnapshot.forEach((doc) => {
                lista.push({
                    id: doc.id,
                    assunto: doc.data().assunto,
                    cliente: doc.data().cliente,
                    clienteId: doc.data().clienteId,
                    created: doc.data().creted,
                    createdFormat: format(doc.data().creted.toDate(), 'dd/MM/yyyy'),
                    status: doc.data().status,
                    complemento: doc.data().complemento,
                })
            })

            const lastDoc = querySnapshot.docs[querySnapshot.docs.length - 1];
            setLastDocs(lastDoc);

            setChamados(chamados => [...chamados, ...lista])

        }else{
            setIsEmpty(true);
        }

        setLoadingMore(false);
    }

    async function handleMore(){
        setLoadingMore(true);

        const q = query(listRef, orderBy('creted', 'desc'), startAfter(lastDocs), limit(5));
        const querySnapshot = await getDocs(q);
        await updateState(querySnapshot);

    }

    function toggleModal(item){
        setShowPostModal(!showPostModal)
        setDetail(item)
    }   

    if(loading){
        return(
            <div>
                <Header/>

                <div className="content">
                    <Title name={"Tickets"}>
                        <FiMessageSquare size={25}/>
                     </Title>

                     <div className="contianer dashboard">
                        <span>Buscando chamados...</span>
                     </div>
                </div>
            </div>
        )
    }

    return(
        <div>
            <Header/>
            
            <div className="content">
                <Title name={"Tickets"}>
                    <FiMessageSquare size={25}/>
                </Title>

                <>
                    {chamados.length === 0 ? (
                        <div className="container dashboard">
                            <span>Nenhum chamado regitrado...</span>
                            <Link to={'/new'} className="new">
                                <FiPlus color="#fff" size={25} />
                                Novo chamado
                            </Link>
                        </div>
                    ) : (
                        <>
                            <Link to={'/new'} className="new">
                                <FiPlus color="#fff" size={25} />
                                Novo chamado
                            </Link>


                            <table>
                                <thead>
                                    <tr>
                                        <th scope="col">Cliente</th>
                                        <th scope="col">Assunto</th>
                                        <th scope="col">Status</th>
                                        <th scope="col">Cadastrado em</th>
                                        <th scope="col">#</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {chamados.map((item, index) => {
                                        return(
                                            <tr key={index}>
                                                <td data-label='Cliente'>{item.cliente}</td>
                                                <td data-label='Assunto'>{item.assunto}</td>
                                                <td data-label='Status'>
                                                    <span className="badge" style={{ backgroundColor: item.status === 'Aberto' ? '#5cb85c' : '#999' }}>
                                                        {item.status}
                                                    </span>
                                                </td>
                                                <td data-label='Cadastrado'>{item.createdFormat}</td>
                                                <td data-label='#'>
                                                    <button onClick={() => toggleModal(item)} className="action" style={{ backgroundColor: '#3583f6' }}>
                                                        <FiSearch color="#fff" size={17} />
                                                    </button>
                                                    <Link to={`/new/${item.id}`} className="action" style={{ backgroundColor: '#f3a935' }}>
                                                        <FiEdit2 color="#fff" size={17} />
                                                    </Link>
                                                </td>
                                            </tr>
                                        )
                                    })}
                                </tbody>
                            </table>


                            {loadingMore && <h3>Buscando mais chamados...</h3>}
                            {!loadingMore && !isEmpty && <button className="btn-more" onClick={handleMore}>Buscar mais</button>}
                        </>
                    )}

                </>

            </div>

            {showPostModal &&  (
                <Modal
                    conteudo={detail}
                    close={ () => setShowPostModal(!showPostModal) }
                />
            )}

        </div>
    )
}