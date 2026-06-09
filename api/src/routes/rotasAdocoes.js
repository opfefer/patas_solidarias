import { Router } from "express";
import { BD } from "../../db.js";
import { autenticarToken } from "../middlewares/autenticacao.js";
import jwt from "jsonwebtoken";

const router = Router();

router.get('/adocoes', autenticarToken, async (req, res) => {
    try {

        const comando = `
            SELECT *
            FROM adocoes
            ORDER BY id_adocao
        `;

        const resultado = await BD.query(comando);

        return res.status(200).json(resultado.rows);

    } catch (error) {
        console.error('Erro ao listar adoções:', error.message);

        return res.status(500).json({
            error: 'Erro ao listar adoções'
        });
    }
});


router.get('/adocoes/:id_adocao', autenticarToken, async (req, res) => {

    const { id_adocao } = req.params;

    try {

        const comando = `
            SELECT *
            FROM adocoes
            WHERE id_adocao = $1
        `;

        const resultado = await BD.query(comando, [id_adocao]);

        if (resultado.rows.length === 0) {
            return res.status(404).json({
                message: 'Adoção não encontrada'
            });
        }

        return res.status(200).json(resultado.rows[0]);

    } catch (error) {
        console.error('Erro ao buscar adoção:', error.message);

        return res.status(500).json({
            error: 'Erro ao buscar adoção'
        });
    }
});

router.post('/adocoes', autenticarToken, async (req, res) => {

    const {status_adocao, id_usuario, id_animal} = req.body;

    try {

        const comando = `
            INSERT INTO adocoes
            (status_adocao, id_usuario,id_animal)
            VALUES ($1, $2, $3)
        `;

        const valores = [status_adocao,id_usuario,id_animal];

        await BD.query(comando, valores);

        return res.status(201).json({
            message: 'Adoção cadastrada com sucesso'
        });

    } catch (error) {
        console.error('Erro ao cadastrar adoção:', error.message);

        return res.status(500).json({
            error: 'Erro ao cadastrar adoção'
        });
    }
    
});



router.put('/adocoes/:id_adocao', autenticarToken, async (req, res) => {

    const { id_adocao } = req.params;

    const {status_adocao, id_usuario, id_animal} = req.body;

    try {

        const verificar = await BD.query(
            `SELECT * FROM adocoes WHERE id_adocao = $1`,
            [id_adocao]
        );

        if (verificar.rows.length === 0) {
            return res.status(404).json({
                message: 'Adoção não encontrada'
            });
        }

        const comando = `
            UPDATE adocoes
            SET
                status_adocao = $1,
                id_usuario = $2,
                id_animal = $3
            WHERE id_adocao = $4
        `;

        const valores = [
            status_adocao,
            id_usuario,
            id_animal,
            id_adocao
        ];

        await BD.query(comando, valores);

        return res.status(200).json({
            message: 'Adoção atualizada com sucesso'
        });

    } catch (error) {
        console.error('Erro ao atualizar adoção:', error.message);

        return res.status(500).json({
            error: 'Erro ao atualizar adoção'
        });
    }
});


router.patch('/adocoes/:id_adocao', autenticarToken, async (req, res) => {

    const { id_adocao } = req.params;

    const {
        status_adocao,
        id_usuario,
        id_animal
    } = req.body;

    try {

        const verificar = await BD.query(
            `SELECT * FROM adocoes WHERE id_adocao = $1`,
            [id_adocao]
        );

        if (verificar.rows.length === 0) {
            return res.status(404).json({
                message: 'Adoção não encontrada'
            });
        }

        const campos = [];
        const valores = [];
        let contador = 1;

        if (status_adocao !== undefined) {
            campos.push(`status_adocao = $${contador}`);
            valores.push(status_adocao);
            contador++;
        }

        if (id_usuario !== undefined) {
            campos.push(`id_usuario = $${contador}`);
            valores.push(id_usuario);
            contador++;
        }

        if (id_animal !== undefined) {
            campos.push(`id_animal = $${contador}`);
            valores.push(id_animal);
            contador++;
        }

        if (campos.length === 0) {
            return res.status(400).json({
                message: 'Nenhum campo enviado para atualização'
            });
        }

        valores.push(id_adocao);

        const comando = `
            UPDATE adocoes
            SET ${campos.join(', ')}
            WHERE id_adocao = $${contador}
        `;

        await BD.query(comando, valores);

        return res.status(200).json({
            message: 'Adoção atualizada com sucesso'
        });

    } catch (error) {
        console.error('Erro ao atualizar adoção:', error.message);

        return res.status(500).json({
            error: 'Erro ao atualizar adoção'
        });
    }
});


router.delete('/adocoes/:id_adocao', autenticarToken, async (req, res) => {

    const { id_adocao } = req.params;

    try {

        const verificar = await BD.query(
            `SELECT * FROM adocoes WHERE id_adocao = $1`,
            [id_adocao]
        );

        if (verificar.rows.length === 0) {
            return res.status(404).json({
                message: 'Adoção não encontrada'
            });
        }

        const comando = `
            DELETE FROM adocoes
            WHERE id_adocao = $1
        `;

        await BD.query(comando, [id_adocao]);

        return res.status(200).json({
            message: 'Adoção removida com sucesso'
        });

    } catch (error) {
        console.error('Erro ao remover adoção:', error.message);

        return res.status(500).json({
            error: 'Erro ao remover adoção'
        });
    }
});

export default router;