const documentacao = {
    openapi: '3.0.3',
    info: {
        title: 'Patas Solidarias',
        description: 'Documentação da API do sistema Patas Solidarias',
        version: '1.0.0'
    },
    servers: [

        { url: 'http://localhost:3000', description: 'localhost' },


    ],
    tags: [
        { name: 'Usuários', description: 'Operações relacionadas aos usuários' },
        { name: 'Adoções', description: 'Operações relacionadas às Adoções' },
        { name: 'Animais', description: 'Operações relacionadas os Animais' },
    ],
    paths: {
        "/usuarios": {
            get: {
                tags: ["Usuários"],
                summary: "Listar todos os usuários",
                security: [
                    {
                        bearerAuth: []
                    }
                ],
                responses: {
                    200: {
                        description: "Dados obtidos com sucesso!",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "array",
                                    items: { $ref: '#/components/schemas/Listar_Usuarios' }
                                }
                            }
                        }
                    }
                }
            },
            post: {
                tags: ['Usuários'],
                summary: 'Cadastrar novo usuário',
                security: [{ bearerAuth: [] }],
                description: "Recebe nome, email, senha para cadastrar novo usuário",
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: {
                                $ref: "#/components/schemas/Cadastrar_Usuario"
                            }
                        }
                    }
                },
                responses: {
                    201: {
                        description: "Usuário cadastrado com sucesso!"
                    },
                    500: {
                        description: "Erro interno no servidor"
                    }
                }
            }
        },
        "/usuarios/{id_usuario}": {
            put: {
                tags: ['Usuários'],
                summary: 'Atualizar todos os dados do usuário',
                security: [{ bearerAuth: [] }],
                description: 'Atualiza todos os dados de um usuário existente, é necessário enviar todos os campos',
                parameters: [
                    {
                        name: "id_usuario",
                        in: "path",
                        required: true,
                        description: "ID do usuário a ser atualizado",
                        schema: {
                            type: 'integer',
                            example: 1
                        }
                    }
                ],
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: { $ref: "#/components/schemas/Atualizar_Usuario" },
                            example: {
                                nome: "Ricardo Santos",
                                email: "ricardo5@sesisp.com",
                                senha: "senhaAtualizada",
                                tipo_usuario: "admin"
                            }
                        }
                    }
                },
                responses: {
                    201: {
                        description: "Usuário atualizado com sucesso!"
                    },
                    404: {
                        description: "Usuário não encontrado",
                        content: {
                            "application/json": {
                                example: { message: "Usuário não encontrado" }
                            }
                        }
                    },
                    500: {
                        description: "Erro interno no servidor"
                    }

                }

            },
            delete: {
                tags: ['Usuários'],
                summary: 'Remover Usuário',
                security: [{ bearerAuth: [] }],
                description: 'Remove usuário existente pelo ID',
                parameters: [
                    {
                        name: "id_usuario",
                        in: "path",
                        required: true,
                        description: "ID do usuário a ser removido",
                        schema: {
                            type: 'integer',
                            example: 1
                        }
                    }
                ],
                responses: {
                    200: {
                        description: "Usuário removido com sucesso!"
                    },
                    404: {
                        description: "Usuário não encontrado",
                        content: {
                            "application/json": {
                                example: { message: "Usuário não encontrado" }
                            }
                        }
                    },
                    500: {
                        description: "Erro interno no servidor"
                    }

                }
            },

        },

        "/animais": {
            get: {
                tags: ["Animais"],
                summary: "Listar todos os animais",
                security: [{ bearerAuth: [] }],
                responses: {
                    200: {
                        description: "Dados obtidos com sucesso!",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "array",
                                    items: {
                                        $ref: "#/components/schemas/Listar_Animais"
                                    }
                                }
                            }
                        }
                    }
                }
            },

            post: {
                tags: ["Animais"],
                summary: "Cadastrar novo animal",
                security: [{ bearerAuth: [] }],
                description: "Recebe os dados do animal para cadastro",
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: {
                                $ref: "#/components/schemas/Cadastrar_Animal"
                            }
                        }
                    }
                },
                responses: {
                    201: {
                        description: "Animal cadastrado com sucesso!"
                    },
                    500: {
                        description: "Erro interno no servidor"
                    },
                    409: {
                        description: "Animal já cadastrado",
                        content: {
                            "application/json": {
                                example: {
                                    message: "Este animal já está cadastrado."
                                }
                            }
                        }
                    },
                    401: {
                        description: "Token não recebido",
                        content: {
                            "application/json": {
                                example: {
                                    message: "Token não recebido!!"
                                }
                            }
                        }
                    },
                    401: {
                        description: "Token não recebido",
                        content: {
                            "application/json": {
                                example: {
                                    message: "Token não recebido!!"
                                }
                            }
                        }
                    },
                }
            }
        },

        "/animais/{id_animal}": {
            put: {
                tags: ["Animais"],
                summary: "Atualizar todos os dados do animal",
                security: [{ bearerAuth: [] }],
                description: "Atualiza todos os dados de um animal existente",
                parameters: [
                    {
                        name: "id_animal",
                        in: "path",
                        required: true,
                        description: "ID do animal a ser atualizado",
                        schema: {
                            type: "integer",
                            example: 1
                        }
                    }
                ],
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: {
                                $ref: "#/components/schemas/Atualizar_Animal"
                            },
                            example: {
                                nome: "Rex",
                                especie: "Cachorro",
                                raca: "Labrador",
                                localizacao: "São Paulo - SP",
                                idade: 4,
                                porte: "Grande",
                                descricao: "Animal dócil e vacinado",
                                status: "Disponível"
                            }
                        }
                    }
                },
                responses: {
                    200: {
                        description: "Animal atualizado com sucesso!"
                    },
                    404: {
                        description: "Animal não encontrado",
                        content: {
                            "application/json": {
                                example: {
                                    message: "Animal não encontrado"
                                }
                            }
                        }
                    },
                    500: {
                        description: "Erro interno no servidor"
                    }
                }
            },

            patch: {
                tags: ["Animais"],
                summary: "Atualizar parcialmente os dados do animal",
                security: [{ bearerAuth: [] }],
                description: "Atualiza apenas os campos enviados",
                parameters: [
                    {
                        name: "id_animal",
                        in: "path",
                        required: true,
                        description: "ID do animal a ser atualizado",
                        schema: {
                            type: "integer",
                            example: 1
                        }
                    }
                ],
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: {
                                $ref: "#/components/schemas/Atualizar_Animal"
                            }
                        }
                    }
                },
                responses: {
                    200: {
                        description: "Animal atualizado parcialmente com sucesso!"
                    },
                    404: {
                        description: "Animal não encontrado"
                    },
                    500: {
                        description: "Erro interno no servidor"
                    }
                }
            },

            delete: {
                tags: ["Animais"],
                summary: "Remover animal",
                security: [{ bearerAuth: [] }],
                description: "Remove um animal existente pelo ID",
                parameters: [
                    {
                        name: "id_animal",
                        in: "path",
                        required: true,
                        description: "ID do animal a ser removido",
                        schema: {
                            type: "integer",
                            example: 1
                        }
                    }
                ],
                responses: {
                    200: {
                        description: "Animal removido com sucesso!"
                    },
                    404: {
                        description: "Animal não encontrado",
                        content: {
                            "application/json": {
                                example: {
                                    message: "Animal não encontrado"
                                }
                            }
                        }
                    },
                    500: {
                        description: "Erro interno no servidor"
                    }
                }
            }
        },

        "/adocoes": {
            get: {
                tags: ["Adoções"],
                summary: "Listar todas as adoções",
                security: [{ bearerAuth: [] }],
                responses: {
                    200: {
                        description: "Dados obtidos com sucesso!",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "array",
                                    items: {
                                        $ref: "#/components/schemas/Listar_Adocoes"
                                    }
                                }
                            }
                        }
                    },
                    500: {
                        description: "Erro interno no servidor"
                    }
                }
            },

            post: {
                tags: ["Adoções"],
                summary: "Cadastrar nova adoção",
                security: [{ bearerAuth: [] }],
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: {
                                $ref: "#/components/schemas/Cadastrar_Adocao"
                            }
                        }
                    }
                },
                responses: {
                    201: {
                        description: "Adoção cadastrada com sucesso!"
                    },
                    500: {
                        description: "Erro interno no servidor"
                    }
                }
            }
        },

        "/adocoes/{id_adocao}": {
            get: {
                tags: ["Adoções"],
                summary: "Buscar adoção pelo ID",
                security: [{ bearerAuth: [] }],
                parameters: [
                    {
                        name: "id_adocao",
                        in: "path",
                        required: true,
                        schema: {
                            type: "integer",
                            example: 1
                        }
                    }
                ],
                responses: {
                    200: {
                        description: "Adoção encontrada"
                    },
                    404: {
                        description: "Adoção não encontrada"
                    }
                }
            },

            put: {
                tags: ["Adoções"],
                summary: "Atualizar todos os dados da adoção",
                security: [{ bearerAuth: [] }],
                parameters: [
                    {
                        name: "id_adocao",
                        in: "path",
                        required: true,
                        description: "ID da adoção",
                        schema: {
                            type: "integer",
                            example: 1
                        }
                    }
                ],
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: {
                                $ref: "#/components/schemas/Atualizar_Adocao"
                            }
                        }
                    }
                },
                responses: {
                    200: {
                        description: "Adoção atualizada com sucesso!"
                    },
                    404: {
                        description: "Adoção não encontrada"
                    },
                    500: {
                        description: "Erro interno no servidor"
                    }
                }
            },

            patch: {
                tags: ["Adoções"],
                summary: "Atualizar parcialmente uma adoção",
                security: [{ bearerAuth: [] }],
                parameters: [
                    {
                        name: "id_adocao",
                        in: "path",
                        required: true,
                        schema: {
                            type: "integer",
                            example: 1
                        }
                    }
                ],
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: {
                                $ref: "#/components/schemas/Atualizar_Parcial_Adocao"
                            }
                        }
                    }
                },
                responses: {
                    200: {
                        description: "Adoção atualizada com sucesso!"
                    },
                    400: {
                        description: "Nenhum campo enviado para atualização"
                    },
                    404: {
                        description: "Adoção não encontrada"
                    },
                    500: {
                        description: "Erro interno no servidor"
                    }
                }
            },

            delete: {
                tags: ["Adoções"],
                summary: "Remover adoção",
                security: [{ bearerAuth: [] }],
                parameters: [
                    {
                        name: "id_adocao",
                        in: "path",
                        required: true,
                        description: "ID da adoção a ser removida",
                        schema: {
                            type: "integer",
                            example: 1
                        }
                    }
                ],
                responses: {
                    200: {
                        description: "Adoção removida com sucesso!"
                    },
                    404: {
                        description: "Adoção não encontrada"
                    },
                    500: {
                        description: "Erro interno no servidor"
                    }
                }
            }
        },
        "/login": {
            post: {
                tags: ['Autenticação'],
                summary: 'Realizar Login',
                security: [{ bearerAuth: [] }],
                description: "Autentica um usuario e retorna id e nome",
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: {
                                $ref: "#/components/schemas/Login_Usuario"
                            }
                        }
                    }
                },
                responses: {
                    200: {
                        description: "Login realizado com sucesso!",
                        content: {
                            "application/json": {
                                schema: {
                                    $ref: "#/components/schemas/Resposta_Login"
                                }
                            }
                        }
                    },
                    400: { description: "Email e senha são obrigatorios" },
                    401: { description: "Credenciais inválidas" },
                    500: {
                        description: "Erro interno no servidor"
                    }
                }
            }
        },

        "/dashboard": {
            get: {
                tags: ["Dashboard"],
                summary: "Obtém os dados consolidados do Dashboard",
                security: [{ bearerAuth: [] }],

                description: "Retorna estatísticas gerais do sistema de adoção de animais",
                responses: {
                    200: {
                        description: "Dados obtidos com sucesso!",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        resumoGeral: {
                                            type: "object",
                                            properties: {
                                                totalAnimais: {
                                                    type: "integer",
                                                    example: 120
                                                },
                                                totalUsuarios: {
                                                    type: "integer",
                                                    example: 58
                                                },
                                                totalAdocoes: {
                                                    type: "integer",
                                                    example: 37
                                                },
                                                animaisDisponiveis: {
                                                    type: "integer",
                                                    example: 83
                                                }
                                            }
                                        },

                                        resumoAdocoes: {
                                            type: "object",
                                            properties: {
                                                pendentes: {
                                                    type: "integer",
                                                    example: 12
                                                },
                                                aprovadas: {
                                                    type: "integer",
                                                    example: 20
                                                },
                                                recusadas: {
                                                    type: "integer",
                                                    example: 5
                                                }
                                            }
                                        },

                                        animaisPorEspecie: {
                                            type: "array",
                                            items: {
                                                type: "object",
                                                properties: {
                                                    especie: {
                                                        type: "string",
                                                        example: "Cachorro"
                                                    },
                                                    quantidade: {
                                                        type: "integer",
                                                        example: 75
                                                    }
                                                }
                                            }
                                        },

                                        ultimasAdocoes: {
                                            type: "array",
                                            items: {
                                                type: "object",
                                                properties: {
                                                    id_adocao: {
                                                        type: "integer",
                                                        example: 15
                                                    },
                                                    animal: {
                                                        type: "string",
                                                        example: "Rex"
                                                    },
                                                    adotante: {
                                                        type: "string",
                                                        example: "Maria Silva"
                                                    },
                                                    status: {
                                                        type: "string",
                                                        example: "Aprovada"
                                                    },
                                                    data_adocao: {
                                                        type: "string",
                                                        format: "date-time",
                                                        example: "2026-06-08T14:30:00Z"
                                                    }
                                                }
                                            }
                                        },

                                        animaisRecentes: {
                                            type: "array",
                                            items: {
                                                type: "object",
                                                properties: {
                                                    id_animal: {
                                                        type: "integer",
                                                        example: 8
                                                    },
                                                    nome: {
                                                        type: "string",
                                                        example: "Mel"
                                                    },
                                                    especie: {
                                                        type: "string",
                                                        example: "Gato"
                                                    },
                                                    status: {
                                                        type: "string",
                                                        example: "Disponível"
                                                    }
                                                }
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    },
                    500: {
                        description: "Erro interno no servidor"
                    }
                }
            }
        }


    },
    components: {
        securitySchemes: {
            bearerAuth: {
                type: 'http',
                scheme: 'bearer',
                bearerFormat: 'JWT',
                description: "Insira o token JWT obtido no login"
            }
        },
        schemas: {
            Listar_Usuarios: {
                type: 'object',
                properties: {
                    id: { type: "integer", example: 1 },
                    nome: { type: "string", example: "Ricardo" },
                    email: { type: "string", example: "ricardo@email.com" }
                }
            },
            Cadastrar_Usuario: {
                type: 'object',
                properties: {
                    nome: { type: "string", example: "Ricardo" },
                    email: { type: "string", example: "ricardo2@email.com" },
                    senha: { type: "string", example: "Senha123" },
                    tipo_usuario: { type: "string", example: "admin" }
                }
            },
            Atualizar_Usuario: {
                type: 'object',
                required: ["nome", "email", "senha", "tipo_usuario"],
                properties: {
                    nome: { type: "string", example: "Nina" },
                    email: { type: "string", example: "nina@email.com" },
                    senha: { type: "string", example: "Senha123" },
                    tipo_usuario: { type: "string", example: "admin" }
                }
            },
            Listar_Animais: {
                type: "object",
                properties: {
                    id_animal: {
                        type: "integer",
                        example: 1
                    },
                    nome: {
                        type: "string",
                        example: "Rex"
                    },
                    especie: {
                        type: "string",
                        example: "Cachorro"
                    },
                    raca: {
                        type: "string",
                        example: "Labrador"
                    },
                    localizacao: {
                        type: "string",
                        example: "São Paulo - SP"
                    },
                    idade: {
                        type: "integer",
                        example: 3
                    },
                    porte: {
                        type: "string",
                        example: "Grande"
                    },
                    descricao: {
                        type: "string",
                        example: "Animal dócil e brincalhão"
                    },
                    status: {
                        type: "string",
                        example: "Disponível"
                    }
                }
            },

            Cadastrar_Animal: {
                type: "object",
                required: [
                    "especie",
                    "raca"
                ],
                properties: {
                    nome: {
                        type: "string",
                        example: "Rex"
                    },
                    especie: {
                        type: "string",
                        example: "Cachorro"
                    },
                    raca: {
                        type: "string",
                        example: "Labrador"
                    },
                    localizacao: {
                        type: "string",
                        example: "São Paulo - SP"
                    },
                    idade: {
                        type: "integer",
                        example: 3
                    },
                    porte: {
                        type: "string",
                        example: "Grande"
                    },
                    descricao: {
                        type: "string",
                        example: "Animal dócil e brincalhão"
                    },
                    status: {
                        type: "string",
                        example: "Disponível"
                    }
                }
            },

            Atualizar_Animal: {
                type: "object",
                required: ["nome", "especie", "raca", "localizacao", "idade", "porte", "descricao", "status"],
                properties: {
                    nome: {
                        type: "string",
                        example: "Rex"
                    },
                    especie: {
                        type: "string",
                        example: "Cachorro"
                    },
                    raca: {
                        type: "string",
                        example: "Labrador"
                    },
                    localizacao: {
                        type: "string",
                        example: "São Paulo - SP"
                    },

                    idade: {
                        type: "integer",
                        example: 4
                    },
                    porte: {
                        type: "string",
                        example: "Grande"
                    },
                    descricao: {
                        type: "string",
                        example: "Animal muito amigável"
                    },
                    status: {
                        type: "string",
                        example: "Adotado"
                    }
                }
            },
            Listar_Adocoes: {
                type: "object",
                properties: {
                    id_adocao: {
                        type: "integer",
                        example: 1
                    },
                    data_adocao: {
                        type: "string",
                        format: "date-time",
                        example: "2025-06-10T14:30:00Z"
                    },
                    status_adocao: {
                        type: "string",
                        example: "Pendente"
                    },
                    id_usuario: {
                        type: "integer",
                        example: 3
                    },
                    id_animal: {
                        type: "integer",
                        example: 5
                    }
                }
            },

            Cadastrar_Adocao: {
                type: "object",
                required: ["status_adocao", "id_usuario", "id_animal"],
                properties: {
                    status_adocao: {
                        type: "string",
                        example: "Pendente"
                    },
                    id_usuario: {
                        type: "integer",
                        example: 3
                    },
                    id_animal: {
                        type: "integer",
                        example: 5
                    }
                }
            },

            Atualizar_Adocao: {
                type: "object",
                required: [
                    "status_adocao",
                    "id_usuario",
                    "id_animal"
                ],
                properties: {
                    status_adocao: {
                        type: "string",
                        example: "Aprovada"
                    },
                    id_usuario: {
                        type: "integer",
                        example: 3
                    },
                    id_animal: {
                        type: "integer",
                        example: 5
                    }
                }
            },

            Atualizar_Parcial_Adocao: {
                type: "object",
                properties: {
                    status_adocao: {
                        type: "string",
                        example: "Recusada"
                    },
                    id_usuario: {
                        type: "integer",
                        example: 3
                    },
                    id_animal: {
                        type: "integer",
                        example: 5
                    }
                }
            },
            Login_Usuario: {
                type: 'object',
                required: true,
                properties: {
                    nome: { type: "string", example: "Ricardo" },
                    email: { type: "string", example: "ricardo2@email.com" },
                    senha: { type: "string", example: "Senha123" }
                }
            },
            Resposta_Login: {
                type: 'object',
                properties: {
                    message: {
                        type: 'string',
                        example: 'Login realizado com sucesso'
                    },
                    token: {
                        type: 'string',
                        example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwibmFtZSI6IlJpY2FyZG8iLCJpYXQiOjE2ODg4ODQ4MDAsImV4cCI6MTY4ODg4NTcwMH0.abc123def456ghi789jkl012mno345pqr678stu901vwx234yz567'
                    },
                    usuario: {
                        type: 'object',
                        properties: {
                            id_usuario: { type: "string", example: 1 },
                            nome: { type: "string", example: "Ricardo" },
                        }
                    }
                }
            },

        }
    }
}
export default documentacao