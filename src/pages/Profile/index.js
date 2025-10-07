import { useContext, useState } from 'react'
import Header from '../../components/Header'
import Title from '../../components/Title'

import { FiSettings, FiUpload } from 'react-icons/fi'
import avatarImg from '../../assets/avatar.png'
import { AuthContext } from '../../contexts/auth'

import { db } from '../../services/firebaseConnection'
import { doc, updateDoc } from 'firebase/firestore'

import './profile.css';
import { toast } from 'react-toastify'

export default function Profile(){
    const { user, setUser, storageUser, logout } = useContext(AuthContext);

    const [avatarUrl, setAvatarUrl] = useState(user && user.avatarUrl);
    const [imageAvatar, setImageAvatar] = useState(null);

    const [nome, setNome] = useState(user && user.nome);
    const [email, setEmail] = useState(user && user.email)

    function handleFile(e){
        if(e.target.files[0]){
            const image = e.target.files[0];

            if(image.type === 'image/jpeg' || image.type === 'image/png'){
                setImageAvatar(image)
                setAvatarUrl(URL.createObjectURL(image))
            }else{
                toast.warning("Envie uma imagem do tipo PNG ou JPEG");
                setImageAvatar(null);
                return;
            }
        }
    }

    async function handleUpload(){
        
        const currentUid = user.uid;

        const data = new FormData()
        data.append("file", imageAvatar);
        data.append("upload_preset", "First_time_using");
        data.append("public_id", `user_${currentUid}_${Date.now()}`);

        const res = await fetch("https://api.cloudinary.com/v1_1/dtayq9bmb/image/upload", {
            method:"POST",
            body: data
        })

        const uploadedImageURL = await res.json();

        const docRef = doc(db,"users", user.uid);

        await updateDoc(docRef, {
            avatarUrl: uploadedImageURL.secure_url,
            nome: nome,
        })
        .then(() => {
            let data = {
                    ...user,
                    nome: nome,
                    avatarUrl: uploadedImageURL.secure_url,
                }

                setUser(data);
                storageUser(data);

                toast.success("Atualizado com sucesso!");
        })
        .catch(() => {
            toast.error("Erro ao atualizar!")
        })

    }

    async function handleSubmit(e){
        e.preventDefault();

        if(imageAvatar === null && nome !== ''){
            const docref = doc(db,"users", user.uid)
            await updateDoc(docref, {
                nome: nome, 
            })
            .then(() => {
                let data = {
                    ...user,
                    nome: nome
                }

                setUser(data);
                storageUser(data);

                toast.success("Atualizado com sucesso!");
            })
            .catch((error) => {
                toast.warning("Erro ao alterar o nome!");
                console.log(error);
            })
        }else if(nome !== '' && imageAvatar !== null){
            handleUpload()
        }

    }

    return(
        <div>
            <Header/>
            
            <div className="content">
                <Title name='Meu perfil'>
                    <FiSettings size={25} />
                </Title>

                <div className='container'>
                    <form className='form-profile' onSubmit={handleSubmit}>

                        <label className='label-avatar'>
                            <span>
                                <FiUpload color='#fff' size={25} />
                            </span>

                            <input type='file' accept='image/*' onChange={handleFile} /><br/>
                            {avatarUrl === null ? (
                                <img src={avatarImg} alt="Foto de perfil" width={250} height={250} />
                            ) : (
                                <img src={avatarUrl} alt="Foto de perfil" width={250} height={250} />
                            ) }

                        </label>

                        <label>Nome</label>
                        <input type='text' value={nome} onChange={(e) => setNome(e.target.value)} />

                        <label>Email</label>
                        <input type='text' value={email} disabled={true} />

                        <button type='submit'>Salvar</button>

                    </form>
                </div>

                <div className='container'>
                    <button className='logout' onClick={() => logout()}>Sair</button>
                </div>

            </div>

        </div>
    )
}