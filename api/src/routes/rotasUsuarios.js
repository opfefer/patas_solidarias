import { Router } from "express";
import { BD } from "../../db.js";
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { autenticarToken } from "../middlewares/autenticacao.js";

const router = Router();
const SECRET_KEY = "sua_chave_secreta";

//Criando o endpoint para listar todos os usuarios
router.get('/usuarios', autenticarToken, async (req, res) => {
    try {
        //cria uma variavel para enviar o comando sql
        const comando = `SELECT * FROM usuarios ORDER BY id_usuario`

        //cria uma variavel para receber o retorno do sql
        const usuarios = await BD.query(comando);

        //retorno para a pagina, o json com os dados 
        //buscados do sql
        console.log(usuarios.rows);
        return res.status(200).json(usuarios.rows);//200 ok
    } catch (error) {
        console.error('Erro ao listar usuários', error.message);
        return res.status(500).json({ error: 'Erro ao listar usuarios' })
    }
})

//Endpoint seguro contra sql Injection
// router.post('/usuarios', async (req, res) => {
//     const { nome, email, senha, tipo_usuario } = req.body;
//     try {
//         //definindo a força da criptografia
//         const saltRounds = 10
//         //gerando o hash da senha
//         const senhaCriptografada = await bcrypt.hash(senha, saltRounds)

//         const comando = `INSERT INTO USUARIOS(nome, email, senha, tipo_usuario) VALUES($1, $2, $3, $4)`
//         const valores = [nome, email, senhaCriptografada, tipo_usuario];

//         await BD.query(comando, valores)
//         console.log(comando, valores);

//         return res.status(201).json("Usuário cadastrado.");
//     } catch (error) {
//         console.error('Erro ao cadastrar usuários', error.message);
//         return res.status(500).json({ error: 'Erro ao cadastrar usuarios' })
//     }
// })

// endpoint para atualizar um unico usuário
// recebendo o parametro pelo id e buscando o usuario
router.put('/usuarios/:id_usuario', autenticarToken, async (req, res) => {
    // Id recebido via parametro
    const { id_usuario } = req.params;

    // Dados do usuario recebido via Corpo da página
    const { nome, email, senha, tipo_usuario } = req.body;
    try {
        //Verificar se o usuario existe
        const verificarUsuario = await BD.query(`SELECT * FROM USUARIOS
            WHERE id_usuario = $1`, [id_usuario])
        if (verificarUsuario.rows.length === 0) {
            return res.status(404).json({ message: 'Usuario não encontrado' })
        }
        // Atualiza todos os campos da tabela(PUT Substituição completa)
        const comando = `UPDATE USUARIOS SET nome = $1, email = $2, senha =$3, tipo_usuario = $4 WHERE
        id_usuario = $5`;
        const valores = [nome, email, senha, tipo_usuario, id_usuario];
        await BD.query(comando, valores);

        return res.status(200).json('Usuario foi atualizado!');
    } catch (error) {
        console.error('Erro ao atualizar usuários', error.message);
        return res.status(500).json({ error: 'Erro ao atualizar usuarios' })
    }
})

//Rota patch atualizando parcialmente as informações
router.patch('/usuarios/:id_usuario', autenticarToken, async (req, res) => {
    const { id_usuario } = req.params;
    const { nome, email, senha, tipo_usuario } = req.body;

    try {
        //Verificar se o usuario existe
        const verificarUsuario = await BD.query(`SELECT * FROM USUARIOS
            WHERE id_usuario = $1`, [id_usuario])
        if (verificarUsuario.rows.length === 0) {
            return res.status(404).json({ message: 'Usuario não encontrado' })
        }

        //Montar o update dinamicamente(apenas campos enviados)
        const campos = [];
        const valores = [];
        let contador = 1;

        if (nome !== undefined) {
            campos.push(`nome = $${contador}`);
            valores.push(nome);
            contador++;
        }
        if (email !== undefined) {
            campos.push(`email = $${contador}`);
            valores.push(email);
            contador++;
        }
        if (senha !== undefined) {
            campos.push(`senha = $${contador}`);
            valores.push(senha);
            contador++;
        }
        if (tipo_usuario !== undefined) {
            campos.push(`tipo_usuario = $${contador}`);
            valores.push(tipo_usuario);
            contador++;
        }


        //se nenhum campo foi enviado
        if (campos.length === 0) {
            return res.status(400).json({ message: "Nenhum campo a atualizar" })
        }

        //Adicionando ID ao final de valores
        valores.push(id_usuario)

        //montando a query dinamicamente
        const comando = `UPDATE USUARIOS SET ${campos.join(', ')} WHERE id_usuario = $${contador}`
        await BD.query(comando, valores)

        return res.status(200).json('Usuário atualizado com sucesso');
    } catch (error) {
        console.error('Erro ao atualizar usuario', error.message)
        return res.status(500).json({ message: "Erro interno so servidor" + error.message })
    }
})

router.delete('/usuarios/:id_usuario', autenticarToken, async (req, res) => {
    const { id_usuario } = req.params;

    try {
        // Verifica se o usuário existe
        const verificaUsuario = await BD.query(
            'SELECT * FROM USUARIOS WHERE id_usuario = $1',
            [id_usuario]
        );

        if (verificaUsuario.rows.length === 0) {
            return res.status(404).json({
                message: 'Usuário não encontrado'
            });
        }

        // Executa o delete
        await BD.query(
            'DELETE FROM USUARIOS WHERE id_usuario = $1',
            [id_usuario]
        );

        return res.status(200).json({
            message: 'Usuário removido com sucesso'
        });

        // Geramos o token com os dados que queremos que fiquem "guardados" nele
        const token = jwt.sign(
            { id_usuario: usuario.id_usuario, email: usuario.email },
            SECRET_KEY,
            { expiresIn: '15m' } // Exemplo do banco: 15 minutos 
            //remover o tempo de expiração
        );

    } catch (error) {
        console.error('Erro ao remover usuário', error.message);
        return res.status(500).json({
            message: 'Erro interno do servidor: ' + error.message
        });
    }
});

router.post('/usuarios', autenticarToken, async (req, res) => {
    const { nome, email, senha, tipo_usuario } = req.body;

    try {
        // Verifica se já existe um usuário com o mesmo email
        const usuarioExistente = await BD.query(
            'SELECT * FROM USUARIOS WHERE email = $1',
            [email]
        );

        if (usuarioExistente.rows.length > 0) {
            return res.status(409).json({
                message: 'Já existe um usuário cadastrado com este email.'
            });
        }

        // Definindo a força da criptografia
        const saltRounds = 10;

        // Gerando o hash da senha
        const senhaCriptografada = await bcrypt.hash(senha, saltRounds);

        const comando = `
            INSERT INTO USUARIOS(nome, email, senha, tipo_usuario)
            VALUES($1, $2, $3, $4)
        `;

        const valores = [
            nome,
            email,
            senhaCriptografada,
            tipo_usuario
        ];

        await BD.query(comando, valores);

        return res.status(201).json({
            message: 'Usuário cadastrado com sucesso.'
        });

    } catch (error) {
        console.error('Erro ao cadastrar usuário', error.message);

        return res.status(500).json({
            error: 'Erro ao cadastrar usuário'
        });
    }
});

router.post('/login', async (req, res) => {
    const { email, senha } = req.body;

    //Validação de entrada
    if (!email || !senha) {
        return res.status(400).json({ message: 'Email e senha são obrigatórios' })
    }
    try {
        //Buscar usuario pelo email
        const comando = 'SELECT id_usuario, nome, email, senha FROM USUARIOS WHERE email = $1 and ativo = true'
        const resultado = await BD.query(comando, [email]);

        if (resultado.rows.length === 0) {
            return res.status(401).json({ message: 'Email nao encontrado.' })
        }

        const usuario = resultado.rows[0]
        const senhaCorreta = await bcrypt.compare(senha, usuario.senha)

        //Verifica senha se são iguais
        if (!senhaCorreta) {
            return res.status(401).json({ message: 'Senha inválida.' })
        }

        //Adicionando o token para retornar e ser usado

        // Geramos o token com os dados que queremos que fiquem "guardados" nele
        const token = jwt.sign(
            { id_usuario: usuario.id_usuario, email: usuario.email },
            SECRET_KEY,
            { expiresIn: '15m' } // Exemplo do banco: 15 minutos 
            //remover o tempo de expiração
        );

        return res.status(200).json({
            message: 'Login realizado com sucesso',
            token: token,
            usuario: {
                id_usuario: usuario.id_usuario,
                nome: usuario.nome,
                email: usuario.email
            }
        })
    } catch (error) {
        console.error('Erro ao atualizar usuario', error.message)
        return res.status(500).json({ message: "Erro interno do servidor " })
    }
})

export default router