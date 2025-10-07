import { useState } from 'react';
import Header from '../../components/Header';
import Title from '../../components/Title';

import { db } from '../../services/firebaseConnection';
import { addDoc, collection } from "firebase/firestore";

import { toast } from 'react-toastify';

import { FiUser } from 'react-icons/fi';

export default function Customers(){
    const [nome, setNome] = useState('');
    const [cnpj, setCnpj] = useState('');
    const [address, setAddress] = useState('');

    async function handleRegister(e){
        e.preventDefault();

        if(nome !== '' && cnpj !== '' && address !== ''){
            await addDoc(collection(db, "custumers"), {
                nomeFantasia: nome,
                cnpj: cnpj,
                endereço: address,
            })
            .then(() => {
                toast.success("Cliente cadastrado com sucesso!");

                setAddress('');
                setCnpj('');
                setNome('');
            })
            .catch((error) => {
                toast.error("Erro ao cadastar!");
                console.log(error);
            })
        }else{
            toast.warning("Preencha todos os campos!")
        }
    }

    return(
        <div>
            <Header/>

            <div className='content'>
                <Title name={"Clientes"}>
                    <FiUser size={25}/>
                </Title>

                <div className='container'>
                    <form className='form-profile' onSubmit={handleRegister}>
                        <label>Nome fantasia</label>
                        <input 
                            type='text'
                            placeholder='Nome da empresa'
                            value={nome}
                            onChange={(e) => setNome(e.target.value)}
                        />

                        <label>CNPJ</label>
                        <input 
                            type='text'
                            placeholder='48642645000154'
                            value={cnpj}
                            onChange={(e) => setCnpj(e.target.value)}
                        />
                        
                        <label>Endereço</label>
                        <input 
                            type='text'
                            placeholder='Rua fictícia, n 145'
                            value={address}
                            onChange={(e) => setAddress(e.target.value)}
                        />

                        <button type='submit'>Salvar</button>
                    </form>
                </div>
            </div>
        </div>
    )
}