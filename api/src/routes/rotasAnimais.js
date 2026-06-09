import { Router } from "express";
import { BD } from "../../db.js";
import jwt from "jsonwebtoken";
import { autenticarToken } from "../middlewares/autenticacao.js";

const router = Router();

// LISTAR ANIMAIS
router.get('/animais', autenticarToken, async (req, res) => {
    try {
        const comando = `SELECT * FROM animais ORDER BY id_animal`;
        const animais = await BD.query(comando);

        return res.status(200).json(animais.rows);
    } catch (error) {
        console.error('Erro ao listar animais', error.message);
        return res.status(500).json({ error: 'Erro ao listar animais' });
    }
});

// CADASTRAR ANIMAL
router.post('/animais', autenticarToken, async (req, res) => {
    const {
        nome,
        especie,
        raca,
        localizacao,
        idade,
        porte,
        descricao,
        status
    } = req.body;

    try {

        // Verifica se o animal já existe
        const animalExistente = await BD.query(
            `SELECT *
             FROM animais
             WHERE nome = $1
             AND especie = $2
             AND raca = $3
             AND localizacao = $4`,
            [nome, especie, raca, localizacao]
        );

        if (animalExistente.rows.length > 0) {
            return res.status(409).json({
                message: 'Este animal já está cadastrado.'
            });
        }

        const comando = `
            INSERT INTO animais
            (
                nome,
                especie,
                raca,
                localizacao,
                idade,
                porte,
                descricao,
                status
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        `;

        const valores = [
            nome,
            especie,
            raca,
            localizacao,
            idade,
            porte,
            descricao,
            status
        ];

        await BD.query(comando, valores);

        return res.status(201).json({
            message: 'Animal cadastrado com sucesso'
        });

    } catch (error) {
        console.error('Erro ao cadastrar animal', error.message);
        return res.status(500).json({
            error: 'Erro ao cadastrar animal'
        });
    }
});

// ATUALIZAR ANIMAL COMPLETO
router.put('/animais/:id_animal', autenticarToken, async (req, res) => {
    const { id_animal } = req.params;

    const {
        nome,
        especie,
        raca,
        localizacao,
        idade,
        porte,
        descricao,
        status
    } = req.body;

    try {
        const verificar = await BD.query(
            `SELECT * FROM animais WHERE id_animal = $1`,
            [id_animal]
        );

        if (verificar.rows.length === 0) {
            return res.status(404).json({
                message: 'Animal não encontrado'
            });
        }

        const comando = `
            UPDATE animais
            SET
                nome = $1,
                especie = $2,
                raca = $3,
                localizacao = $4,
                idade = $5,
                porte = $6,
                descricao = $7,
                status = $8
            WHERE id_animal = $9
        `;

        const valores = [
            nome,
            especie,
            raca,
            localizacao,
            idade,
            porte,
            descricao,
            status,
            id_animal
        ];

        await BD.query(comando, valores);

        return res.status(200).json({
            message: 'Animal atualizado com sucesso'
        });

    } catch (error) {
        console.error('Erro ao atualizar animal', error.message);
        return res.status(500).json({
            error: 'Erro ao atualizar animal'
        });
    }
});

// ATUALIZAÇÃO PARCIAL
router.patch('/animais/:id_animal', async (req, res) => {
    const { id_animal } = req.params;

    const {
        nome,
        especie,
        raca,
        localizacao,
        idade,
        porte,
        descricao,
        status
    } = req.body;

    try {
        const verificar = await BD.query(
            `SELECT * FROM animais WHERE id_animal = $1`,
            [id_animal]
        );

        if (verificar.rows.length === 0) {
            return res.status(404).json({
                message: 'Animal não encontrado'
            });
        }

        const campos = [];
        const valores = [];
        let contador = 1;

        if (nome !== undefined) {
            campos.push(`nome = $${contador++}`);
            valores.push(nome);
        }

        if (especie !== undefined) {
            campos.push(`especie = $${contador++}`);
            valores.push(especie);
        }

        if (raca !== undefined) {
            campos.push(`raca = $${contador++}`);
            valores.push(raca);
        }

        if (localizacao !== undefined) {
            campos.push(`localizacao = $${contador++}`);
            valores.push(localizacao);
        }

        if (idade !== undefined) {
            campos.push(`idade = $${contador++}`);
            valores.push(idade);
        }

        if (porte !== undefined) {
            campos.push(`porte = $${contador++}`);
            valores.push(porte);
        }

        if (descricao !== undefined) {
            campos.push(`descricao = $${contador++}`);
            valores.push(descricao);
        }

        if (status !== undefined) {
            campos.push(`status = $${contador++}`);
            valores.push(status);
        }

        if (campos.length === 0) {
            return res.status(400).json({
                message: 'Nenhum campo para atualizar'
            });
        }

        valores.push(id_animal);

        const comando = `
            UPDATE animais
            SET ${campos.join(', ')}
            WHERE id_animal = $${contador}
        `;

        await BD.query(comando, valores);

        return res.status(200).json({
            message: 'Animal atualizado parcialmente com sucesso'
        });

    } catch (error) {
        console.error('Erro ao atualizar animal', error.message);
        return res.status(500).json({
            error: 'Erro ao atualizar animal'
        });
    }
});

// EXCLUIR ANIMAL
router.delete('/animais/:id_animal', async (req, res) => {
    const { id_animal } = req.params;

    try {
        const verificar = await BD.query(
            `SELECT * FROM animais WHERE id_animal = $1`,
            [id_animal]
        );

        if (verificar.rows.length === 0) {
            return res.status(404).json({
                message: 'Animal não encontrado'
            });
        }

        await BD.query(
            `DELETE FROM animais WHERE id_animal = $1`,
            [id_animal]
        );

        return res.status(200).json({
            message: 'Animal removido com sucesso'
        });

    } catch (error) {
        console.error('Erro ao remover animal', error.message);
        return res.status(500).json({
            error: 'Erro ao remover animal'
        });
    }
});

export default router;