
import React, { useState, useCallback } from 'react';

import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    ScrollView,
    StyleSheet,
    StatusBar,
    ActivityIndicator,
    Alert,
    Modal,
    KeyboardAvoidingView,
    Platform,
    useWindowDimensions
} from 'react-native';

import { useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MaterialIcons } from '@expo/vector-icons';

import { enderecoServidor } from '../utils';

const cores = {
    fundo: '#F3E6D5',
    cabecalho: '#E8D4B4',
    marrom: '#5B3A29',
    texto: '#62463F',
    branco: '#FFF9F0',
    marromClaro: '#A87345',
    borda: '#DCC9B2',
    destaque: '#F0DFC5',
    verde: '#63845C',
    vermelho: '#B85C50'
};

const formularioInicial = {
    nome: '',
    email: '',
    telefone: '',
    senha: '',
    tipo_usuario: 'usuario'
};

// COMPONENTE DE FILTRO
function BotaoFiltro({ titulo, selecionado, aoPressionar }) {
    return (
        <TouchableOpacity
            style={[
                estilos.botaoFiltro,
                selecionado && estilos.botaoFiltroSelecionado
            ]}
            onPress={aoPressionar}
        >
            <Text
                style={[
                    estilos.textoFiltro,
                    selecionado && estilos.textoFiltroSelecionado
                ]}
            >
                {titulo}
            </Text>
        </TouchableOpacity>
    );
}

// CAMPO DO FORMULÁRIO
function CampoFormulario({
    titulo,
    valor,
    placeholder,
    alterar,
    senha = false,
    teclado = 'default'
}) {
    return (
        <View style={estilos.grupoCampo}>
            <Text style={estilos.labelCampo}>
                {titulo}
            </Text>

            <TextInput
                style={estilos.input}
                value={valor}
                onChangeText={alterar}
                placeholder={placeholder}
                placeholderTextColor="#A9998D"
                secureTextEntry={senha}
                keyboardType={teclado}
                autoCapitalize="none"
                blurOnSubmit={false}
            />
        </View>
    );
}

// CARD DO USUÁRIO
function CardUsuario({
    usuario,
    abrirEdicao,
    confirmarExclusao
}) {
    const administrador =
        String(usuario.tipo_usuario || '').toLowerCase() === 'admin';

    return (
        <View style={estilos.cardUsuario}>

            <View style={estilos.topoCard}>
                <View style={estilos.iconeUsuario}>
                    <MaterialIcons
                        name={administrador ? 'admin-panel-settings' : 'person'}
                        size={30}
                        color={cores.marromClaro}
                    />
                </View>

                <View style={estilos.informacoesPrincipais}>
                    <Text style={estilos.nomeUsuario} numberOfLines={1}>
                        {usuario.nome || 'Nome não informado'}
                    </Text>

                    <View
                        style={[
                            estilos.etiquetaTipo,
                            administrador
                                ? estilos.etiquetaAdmin
                                : estilos.etiquetaUsuario
                        ]}
                    >
                        <Text style={estilos.textoEtiqueta}>
                            {administrador ? 'Administrador' : 'Usuário comum'}
                        </Text>
                    </View>
                </View>
            </View>

            <View style={estilos.linhaInformacao}>
                <MaterialIcons
                    name="email"
                    size={17}
                    color={cores.marromClaro}
                />

                <Text style={estilos.textoInformacao}>
                    {usuario.email || 'E-mail não informado'}
                </Text>
            </View>

            <View style={estilos.linhaInformacao}>
                <MaterialIcons
                    name="phone"
                    size={17}
                    color={cores.marromClaro}
                />

                <Text style={estilos.textoInformacao}>
                    {usuario.telefone || 'Telefone não informado'}
                </Text>
            </View>

            <View style={estilos.linhaInformacao}>
                <MaterialIcons
                    name="calendar-today"
                    size={17}
                    color={cores.marromClaro}
                />

                <Text style={estilos.textoInformacao}>
                    {usuario.data_cadastro
                        ? new Date(usuario.data_cadastro).toLocaleDateString('pt-BR')
                        : 'Data não informada'}
                </Text>
            </View>

            <View style={estilos.acoesCard}>

                <TouchableOpacity
                    style={estilos.botaoEditar}
                    onPress={() => abrirEdicao(usuario)}
                >
                    <MaterialIcons
                        name="edit"
                        size={18}
                        color={cores.branco}
                    />

                    <Text style={estilos.textoBotaoAcao}>
                        Editar
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={estilos.botaoExcluir}
                    onPress={() => confirmarExclusao(usuario)}
                >
                    <MaterialIcons
                        name="delete-outline"
                        size={18}
                        color={cores.branco}
                    />

                    <Text style={estilos.textoBotaoAcao}>
                        Excluir
                    </Text>
                </TouchableOpacity>

            </View>
        </View>
    );
}

export default function GerenciarUsuarios() {

    const { width } = useWindowDimensions();
    const celular = width < 700;

    const [usuarios, setUsuarios] = useState([]);
    const [carregando, setCarregando] = useState(true);
    const [salvando, setSalvando] = useState(false);

    const [pesquisa, setPesquisa] = useState('');
    const [filtroTipo, setFiltroTipo] = useState('Todos');

    const [modalVisivel, setModalVisivel] = useState(false);
    const [usuarioEditando, setUsuarioEditando] = useState(null);
    const [formulario, setFormulario] = useState({ ...formularioInicial });

    // MENSAGENS PARA WEB E CELULAR
    function mostrarMensagem(titulo, mensagem) {
        if (Platform.OS === 'web') {
            window.alert(`${titulo}\n\n${mensagem}`);
        } else {
            Alert.alert(titulo, mensagem);
        }
    }

    // RECUPERAR TOKEN
    async function obterToken() {
        const usuarioSalvo = await AsyncStorage.getItem('UsuarioLogado');

        if (!usuarioSalvo) {
            throw new Error('Faça login novamente para continuar.');
        }

        const dadosLogin = JSON.parse(usuarioSalvo);

        const token =
            dadosLogin.token ||
            dadosLogin.usuario?.token;

        if (!token) {
            throw new Error('Token de autenticação não encontrado.');
        }

        return token;
    }

    // LER RESPOSTA DA API
    async function lerResposta(resposta) {
        const textoResposta = await resposta.text();

        let dados = {};

        try {
            dados = textoResposta ? JSON.parse(textoResposta) : {};
        } catch {
            dados = { message: textoResposta };
        }

        return dados;
    }

    // CARREGAR USUÁRIOS
    const carregarUsuarios = useCallback(async () => {
        try {
            setCarregando(true);

            const token = await obterToken();

            const resposta = await fetch(
                `${enderecoServidor}/usuarios`,
                {
                    method: 'GET',
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                }
            );

            const dados = await lerResposta(resposta);

            if (!resposta.ok) {
                throw new Error(
                    dados.message ||
                    dados.error ||
                    'Não foi possível carregar os usuários.'
                );
            }

            setUsuarios(
                Array.isArray(dados)
                    ? dados
                    : Array.isArray(dados.usuarios)
                        ? dados.usuarios
                        : []
            );

        } catch (error) {
            console.log('Erro ao carregar usuários:', error.message);

            mostrarMensagem(
                'Atenção',
                error.message || 'Erro ao carregar usuários.'
            );
        } finally {
            setCarregando(false);
        }
    }, []);

    useFocusEffect(
        useCallback(() => {
            carregarUsuarios();
        }, [carregarUsuarios])
    );

    // ALTERAR CAMPO
    function alterarCampo(campo, valor) {
        setFormulario(anterior => ({
            ...anterior,
            [campo]: valor
        }));
    }

    // ABRIR CADASTRO
    function abrirCadastro() {
        setUsuarioEditando(null);
        setFormulario({ ...formularioInicial });
        setModalVisivel(true);
    }

    // ABRIR EDIÇÃO
    function abrirEdicao(usuario) {
        setUsuarioEditando(usuario);

        setFormulario({
            nome: usuario.nome || '',
            email: usuario.email || '',
            telefone: usuario.telefone || '',
            senha: '',
            tipo_usuario: usuario.tipo_usuario || 'usuario'
        });

        setModalVisivel(true);
    }

    // FECHAR MODAL
    function fecharModal() {
        if (salvando) return;

        setModalVisivel(false);
        setUsuarioEditando(null);
        setFormulario({ ...formularioInicial });
    }

    // VALIDAR FORMULÁRIO
    function validarFormulario() {
        if (!formulario.nome.trim()) {
            mostrarMensagem('Campo obrigatório', 'Informe o nome do usuário.');
            return false;
        }

        if (!formulario.email.trim()) {
            mostrarMensagem('Campo obrigatório', 'Informe o e-mail do usuário.');
            return false;
        }

        const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
            formulario.email.trim()
        );

        if (!emailValido) {
            mostrarMensagem('E-mail inválido', 'Informe um endereço de e-mail válido.');
            return false;
        }

        if (!usuarioEditando && !formulario.senha.trim()) {
            mostrarMensagem('Campo obrigatório', 'Informe uma senha para o usuário.');
            return false;
        }

        if (formulario.senha.trim() && formulario.senha.length < 6) {
            mostrarMensagem('Senha inválida', 'A senha deve possuir pelo menos 6 caracteres.');
            return false;
        }

        return true;
    }

    // CADASTRAR OU EDITAR USUÁRIO
    async function salvarUsuario() {
        if (!validarFormulario()) return;

        try {
            setSalvando(true);

            const token = await obterToken();

            const editando = usuarioEditando !== null;

            const endereco = editando
                ? `${enderecoServidor}/usuarios/${usuarioEditando.id_usuario}`
                : `${enderecoServidor}/usuarios`;

            const corpo = {
                nome: formulario.nome.trim(),
                email: formulario.email.trim().toLowerCase(),
                telefone: formulario.telefone.trim() || null,
                tipo_usuario: formulario.tipo_usuario
            };

            // A senha só é enviada quando foi preenchida.
            if (formulario.senha.trim()) {
                corpo.senha = formulario.senha;
            }

            const resposta = await fetch(endereco, {
                method: editando ? 'PUT' : 'POST',

                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },

                body: JSON.stringify(corpo)
            });

            const dados = await lerResposta(resposta);

            if (!resposta.ok) {
                throw new Error(
                    dados.message ||
                    dados.error ||
                    'Não foi possível salvar o usuário.'
                );
            }

            setModalVisivel(false);
            setUsuarioEditando(null);
            setFormulario({ ...formularioInicial });

            await carregarUsuarios();

            mostrarMensagem(
                'Sucesso!',
                editando
                    ? 'Usuário atualizado com sucesso!'
                    : 'Usuário cadastrado com sucesso!'
            );

        } catch (error) {
            console.log('Erro ao salvar usuário:', error.message);

            mostrarMensagem(
                'Erro',
                error.message || 'Não foi possível salvar o usuário.'
            );
        } finally {
            setSalvando(false);
        }
    }

    // CONFIRMAR EXCLUSÃO
    function confirmarExclusao(usuario) {

        if (Platform.OS === 'web') {
            const confirmar = window.confirm(
                `Tem certeza que deseja excluir ${usuario.nome}?\n\nEssa ação não poderá ser desfeita.`
            );

            if (confirmar) {
                excluirUsuario(usuario.id_usuario);
            }

            return;
        }

        Alert.alert(
            'Excluir usuário',
            `Tem certeza que deseja excluir ${usuario.nome}?`,
            [
                {
                    text: 'Cancelar',
                    style: 'cancel'
                },
                {
                    text: 'Excluir',
                    style: 'destructive',
                    onPress: () => excluirUsuario(usuario.id_usuario)
                }
            ]
        );
    }

    // EXCLUIR USUÁRIO
    async function excluirUsuario(id) {
        try {
            const token = await obterToken();

            const resposta = await fetch(
                `${enderecoServidor}/usuarios/${id}`,
                {
                    method: 'DELETE',
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                }
            );

            const dados = await lerResposta(resposta);

            if (!resposta.ok) {
                throw new Error(
                    dados.message ||
                    dados.error ||
                    'Não foi possível excluir o usuário.'
                );
            }

            await carregarUsuarios();

            mostrarMensagem(
                'Sucesso!',
                'Usuário removido com sucesso!'
            );

        } catch (error) {
            console.log('Erro ao excluir usuário:', error.message);

            mostrarMensagem(
                'Erro',
                error.message || 'Não foi possível excluir o usuário.'
            );
        }
    }

    // FILTRAR USUÁRIOS
    const usuariosFiltrados = usuarios.filter(usuario => {

        const nome = String(usuario.nome || '').toLowerCase();
        const email = String(usuario.email || '').toLowerCase();
        const tipo = String(usuario.tipo_usuario || '').toLowerCase();

        const termo = pesquisa.toLowerCase().trim();

        const correspondePesquisa =
            nome.includes(termo) ||
            email.includes(termo);

        let correspondeTipo = true;

        if (filtroTipo === 'Administradores') {
            correspondeTipo = tipo === 'admin';
        }

        if (filtroTipo === 'Usuários comuns') {
            correspondeTipo = tipo !== 'admin';
        }

        return correspondePesquisa && correspondeTipo;
    });

    const totalAdministradores = usuarios.filter(
        usuario =>
            String(usuario.tipo_usuario || '').toLowerCase() === 'admin'
    ).length;

    const totalComuns = usuarios.length - totalAdministradores;

    return (
        <View style={estilos.container}>

            <StatusBar
                backgroundColor={cores.cabecalho}
                barStyle="dark-content"
            />

            <ScrollView
                contentContainerStyle={estilos.conteudo}
                keyboardShouldPersistTaps="always"
                showsVerticalScrollIndicator={false}
            >

                {/* CABEÇALHO */}
                <View style={estilos.cabecalho}>
                    <View style={{ flex: 1 }}>
                        <Text style={estilos.titulo}>
                            Gerenciar Usuários
                        </Text>

                        <Text style={estilos.subtitulo}>
                            Gerencie as pessoas cadastradas na plataforma!
                        </Text>
                    </View>

                    <MaterialIcons
                        name="groups"
                        size={42}
                        color={cores.marrom}
                    />
                </View>

                {/* RESUMO */}
                <View style={estilos.resumo}>

                    <View style={estilos.resumoItem}>
                        <MaterialIcons
                            name="groups"
                            size={25}
                            color={cores.marromClaro}
                        />

                        <Text style={estilos.numeroResumo}>
                            {usuarios.length}
                        </Text>

                        <Text style={estilos.labelResumo}>
                            Total de usuários
                        </Text>
                    </View>

                    <View style={estilos.divisorResumo} />

                    <View style={estilos.resumoItem}>
                        <MaterialIcons
                            name="admin-panel-settings"
                            size={25}
                            color={cores.verde}
                        />

                        <Text style={estilos.numeroResumo}>
                            {totalAdministradores}
                        </Text>

                        <Text style={estilos.labelResumo}>
                            Administradores
                        </Text>
                    </View>

                    <View style={estilos.divisorResumo} />

                    <View style={estilos.resumoItem}>
                        <MaterialIcons
                            name="person"
                            size={25}
                            color={cores.marromClaro}
                        />

                        <Text style={estilos.numeroResumo}>
                            {totalComuns}
                        </Text>

                        <Text style={estilos.labelResumo}>
                            Usuários comuns
                        </Text>
                    </View>

                </View>

                {/* CADASTRAR */}
                <TouchableOpacity
                    style={estilos.botaoCadastrar}
                    onPress={abrirCadastro}
                >
                    <MaterialIcons
                        name="person-add"
                        size={23}
                        color={cores.branco}
                    />

                    <Text style={estilos.textoCadastrar}>
                        Cadastrar novo usuário
                    </Text>
                </TouchableOpacity>

                {/* PESQUISA */}
                <View style={estilos.areaPesquisa}>
                    <MaterialIcons
                        name="search"
                        size={23}
                        color={cores.marromClaro}
                    />

                    <TextInput
                        style={estilos.inputPesquisa}
                        placeholder="Pesquisar por nome ou e-mail..."
                        placeholderTextColor="#A9998D"
                        value={pesquisa}
                        onChangeText={setPesquisa}
                    />

                    {pesquisa.length > 0 && (
                        <TouchableOpacity
                            onPress={() => setPesquisa('')}
                        >
                            <MaterialIcons
                                name="close"
                                size={21}
                                color={cores.texto}
                            />
                        </TouchableOpacity>
                    )}
                </View>

                {/* FILTROS */}
                <Text style={estilos.tituloFiltro}>
                    Filtrar por tipo de usuário
                </Text>

                <View style={estilos.linhaFiltros}>
                    {['Todos', 'Administradores', 'Usuários comuns'].map(item => (
                        <BotaoFiltro
                            key={item}
                            titulo={item}
                            selecionado={filtroTipo === item}
                            aoPressionar={() => setFiltroTipo(item)}
                        />
                    ))}
                </View>

                {/* LISTAGEM */}
                <View style={estilos.tituloLista}>
                    <Text style={estilos.tituloSecao}>
                        Usuários cadastrados
                    </Text>

                    <Text style={estilos.quantidadeLista}>
                        {usuariosFiltrados.length} resultado(s)
                    </Text>
                </View>

                {carregando ? (
                    <View style={estilos.carregando}>
                        <ActivityIndicator
                            size="large"
                            color={cores.marrom}
                        />

                        <Text style={estilos.textoCarregando}>
                            Carregando usuários...
                        </Text>
                    </View>
                ) : usuariosFiltrados.length === 0 ? (
                    <View style={estilos.vazio}>
                        <MaterialIcons
                            name="person-search"
                            size={55}
                            color={cores.marromClaro}
                        />

                        <Text style={estilos.tituloVazio}>
                            Nenhum usuário encontrado
                        </Text>

                        <Text style={estilos.textoVazio}>
                            Tente alterar a pesquisa ou os filtros.
                        </Text>
                    </View>
                ) : (
                    <View
                        style={[
                            estilos.listaUsuarios,
                            !celular && estilos.listaDesktop
                        ]}
                    >
                        {usuariosFiltrados.map(usuario => (
                            <View
                                key={usuario.id_usuario}
                                style={!celular ? estilos.cardDesktop : null}
                            >
                                <CardUsuario
                                    usuario={usuario}
                                    abrirEdicao={abrirEdicao}
                                    confirmarExclusao={confirmarExclusao}
                                />
                            </View>
                        ))}
                    </View>
                )}

                {/* ATUALIZAR */}
                <TouchableOpacity
                    style={estilos.botaoAtualizar}
                    onPress={carregarUsuarios}
                >
                    <MaterialIcons
                        name="refresh"
                        size={20}
                        color={cores.marrom}
                    />

                    <Text style={estilos.textoAtualizar}>
                        Atualizar listagem
                    </Text>
                </TouchableOpacity>

            </ScrollView>

            {/* MODAL DE CADASTRO E EDIÇÃO */}
            <Modal
                visible={modalVisivel}
                transparent
                animationType="slide"
                onRequestClose={fecharModal}
            >
                <KeyboardAvoidingView
                    style={estilos.fundoModal}
                    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                >
                    <View style={estilos.modal}>

                        <View style={estilos.cabecalhoModal}>
                            <View style={{ flex: 1 }}>
                                <Text style={estilos.tituloModal}>
                                    {usuarioEditando
                                        ? 'Editar usuário'
                                        : 'Cadastrar usuário'}
                                </Text>

                                <Text style={estilos.subtituloModal}>
                                    Preencha as informações do usuário.
                                </Text>
                            </View>

                            <TouchableOpacity
                                onPress={fecharModal}
                                disabled={salvando}
                            >
                                <MaterialIcons
                                    name="close"
                                    size={27}
                                    color={cores.marrom}
                                />
                            </TouchableOpacity>
                        </View>

                        <ScrollView
                            style={estilos.formularioScroll}
                            contentContainerStyle={estilos.formularioConteudo}
                            keyboardShouldPersistTaps="always"
                            keyboardDismissMode="none"
                            showsVerticalScrollIndicator={false}
                        >

                            <CampoFormulario
                                titulo="Nome completo *"
                                valor={formulario.nome}
                                placeholder="Ex.: Maria Silva"
                                alterar={valor => alterarCampo('nome', valor)}
                            />

                            <CampoFormulario
                                titulo="E-mail *"
                                valor={formulario.email}
                                placeholder="Ex.: maria@email.com"
                                teclado="email-address"
                                alterar={valor => alterarCampo('email', valor)}
                            />

                            <CampoFormulario
                                titulo="Telefone"
                                valor={formulario.telefone}
                                placeholder="Ex.: (11) 99999-9999"
                                teclado="phone-pad"
                                alterar={valor => alterarCampo('telefone', valor)}
                            />

                            <CampoFormulario
                                titulo={
                                    usuarioEditando
                                        ? 'Nova senha (opcional)'
                                        : 'Senha *'
                                }
                                valor={formulario.senha}
                                placeholder={
                                    usuarioEditando
                                        ? 'Deixe em branco para manter a senha atual'
                                        : 'Mínimo de 6 caracteres'
                                }
                                senha
                                alterar={valor => alterarCampo('senha', valor)}
                            />

                            {/* TIPO DE USUÁRIO */}
                            <Text style={estilos.labelCampo}>
                                Tipo de usuário *
                            </Text>

                            <View style={estilos.linhaFiltros}>
                                <BotaoFiltro
                                    titulo="Usuário comum"
                                    selecionado={formulario.tipo_usuario === 'usuario'}
                                    aoPressionar={() =>
                                        alterarCampo('tipo_usuario', 'usuario')
                                    }
                                />

                                <BotaoFiltro
                                    titulo="Administrador"
                                    selecionado={formulario.tipo_usuario === 'admin'}
                                    aoPressionar={() =>
                                        alterarCampo('tipo_usuario', 'admin')
                                    }
                                />
                            </View>

                            <View style={estilos.aviso}>
                                <MaterialIcons
                                    name="info-outline"
                                    size={19}
                                    color={cores.marromClaro}
                                />

                                <Text style={estilos.textoAviso}>
                                    Administradores possuem acesso à área administrativa
                                    da plataforma.
                                </Text>
                            </View>

                            {/* SALVAR */}
                            <TouchableOpacity
                                style={[
                                    estilos.botaoSalvar,
                                    salvando && { opacity: 0.7 }
                                ]}
                                onPress={salvarUsuario}
                                disabled={salvando}
                            >
                                {salvando ? (
                                    <ActivityIndicator color={cores.branco} />
                                ) : (
                                    <>
                                        <MaterialIcons
                                            name="save"
                                            size={21}
                                            color={cores.branco}
                                        />

                                        <Text style={estilos.textoSalvar}>
                                            {usuarioEditando
                                                ? 'Salvar alterações'
                                                : 'Cadastrar usuário'}
                                        </Text>
                                    </>
                                )}
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={estilos.botaoCancelar}
                                onPress={fecharModal}
                                disabled={salvando}
                            >
                                <Text style={estilos.textoCancelar}>
                                    Cancelar
                                </Text>
                            </TouchableOpacity>

                        </ScrollView>
                    </View>
                </KeyboardAvoidingView>
            </Modal>

        </View>
    );
}

const estilos = StyleSheet.create({

    container: {
        flex: 1,
        backgroundColor: cores.fundo
    },

    conteudo: {
        padding: 18,
        paddingBottom: 35
    },

    cabecalho: {
        backgroundColor: cores.cabecalho,
        borderRadius: 18,
        padding: 20,
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 18
    },

    titulo: {
        fontSize: 24,
        fontWeight: 'bold',
        color: cores.marrom
    },

    subtitulo: {
        fontSize: 13,
        color: cores.texto,
        marginTop: 5
    },

    resumo: {
        backgroundColor: cores.branco,
        borderRadius: 15,
        padding: 15,
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'center',
        marginBottom: 18
    },

    resumoItem: {
        alignItems: 'center',
        flex: 1
    },

    numeroResumo: {
        fontSize: 23,
        fontWeight: 'bold',
        color: cores.marrom,
        marginTop: 5
    },

    labelResumo: {
        fontSize: 11,
        color: cores.texto,
        marginTop: 3,
        textAlign: 'center'
    },

    divisorResumo: {
        width: 1,
        height: 55,
        backgroundColor: cores.borda
    },

    botaoCadastrar: {
        backgroundColor: cores.marrom,
        borderRadius: 12,
        padding: 15,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 9,
        marginBottom: 18
    },

    textoCadastrar: {
        color: cores.branco,
        fontWeight: 'bold',
        fontSize: 15
    },

    areaPesquisa: {
        backgroundColor: cores.branco,
        borderRadius: 12,
        paddingHorizontal: 13,
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 18,
        borderWidth: 1,
        borderColor: cores.borda
    },

    inputPesquisa: {
        flex: 1,
        height: 48,
        paddingHorizontal: 10,
        color: cores.texto,
        fontSize: 14
    },

    tituloFiltro: {
        color: cores.marrom,
        fontSize: 14,
        fontWeight: 'bold',
        marginBottom: 9
    },

    linhaFiltros: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        marginBottom: 17
    },

    botaoFiltro: {
        backgroundColor: cores.branco,
        borderWidth: 1,
        borderColor: cores.borda,
        borderRadius: 20,
        paddingHorizontal: 13,
        paddingVertical: 9
    },

    botaoFiltroSelecionado: {
        backgroundColor: cores.marrom,
        borderColor: cores.marrom
    },

    textoFiltro: {
        fontSize: 12,
        color: cores.texto,
        fontWeight: '600'
    },

    textoFiltroSelecionado: {
        color: cores.branco
    },

    tituloLista: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 5,
        marginBottom: 13
    },

    tituloSecao: {
        fontSize: 19,
        fontWeight: 'bold',
        color: cores.marrom
    },

    quantidadeLista: {
        fontSize: 12,
        color: cores.texto
    },

    listaUsuarios: {
        gap: 15
    },

    listaDesktop: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'flex-start'
    },

    cardDesktop: {
        width: '100%',
        maxWidth: 440
    },

    cardUsuario: {
        backgroundColor: cores.branco,
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: cores.borda,
        marginBottom: 2
    },

    topoCard: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 15,
        gap: 12
    },

    iconeUsuario: {
        width: 55,
        height: 55,
        borderRadius: 28,
        backgroundColor: cores.destaque,
        justifyContent: 'center',
        alignItems: 'center'
    },

    informacoesPrincipais: {
        flex: 1
    },

    nomeUsuario: {
        fontSize: 18,
        fontWeight: 'bold',
        color: cores.marrom,
        marginBottom: 6
    },

    etiquetaTipo: {
        alignSelf: 'flex-start',
        borderRadius: 20,
        paddingHorizontal: 10,
        paddingVertical: 5
    },

    etiquetaAdmin: {
        backgroundColor: '#DDEBD7'
    },

    etiquetaUsuario: {
        backgroundColor: cores.destaque
    },

    textoEtiqueta: {
        fontSize: 11,
        fontWeight: 'bold',
        color: cores.texto
    },

    linhaInformacao: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 9,
        marginBottom: 9
    },

    textoInformacao: {
        color: cores.texto,
        fontSize: 13,
        flex: 1
    },

    acoesCard: {
        flexDirection: 'row',
        gap: 10,
        marginTop: 13
    },

    botaoEditar: {
        flex: 1,
        backgroundColor: cores.marromClaro,
        padding: 11,
        borderRadius: 9,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 6
    },

    botaoExcluir: {
        flex: 1,
        backgroundColor: cores.vermelho,
        padding: 11,
        borderRadius: 9,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 6
    },

    textoBotaoAcao: {
        color: cores.branco,
        fontWeight: 'bold',
        fontSize: 13
    },

    carregando: {
        padding: 35,
        alignItems: 'center'
    },

    textoCarregando: {
        color: cores.texto,
        marginTop: 10
    },

    vazio: {
        backgroundColor: cores.branco,
        padding: 30,
        borderRadius: 15,
        alignItems: 'center'
    },

    tituloVazio: {
        fontSize: 16,
        fontWeight: 'bold',
        color: cores.marrom,
        marginTop: 12
    },

    textoVazio: {
        color: cores.texto,
        fontSize: 13,
        textAlign: 'center',
        marginTop: 7,
        lineHeight: 19
    },

    botaoAtualizar: {
        alignSelf: 'center',
        flexDirection: 'row',
        alignItems: 'center',
        gap: 7,
        padding: 14,
        marginTop: 15
    },

    textoAtualizar: {
        color: cores.marrom,
        fontWeight: 'bold',
        fontSize: 13
    },

    // MODAL

    fundoModal: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.45)',
        justifyContent: 'center',
        padding: 15
    },

    modal: {
        backgroundColor: cores.fundo,
        borderRadius: 20,
        maxHeight: '92%',
        width: '100%',
        maxWidth: 600,
        alignSelf: 'center',
        overflow: 'hidden'
    },

    cabecalhoModal: {
        backgroundColor: cores.cabecalho,
        padding: 18,
        flexDirection: 'row',
        alignItems: 'center'
    },

    tituloModal: {
        fontSize: 21,
        fontWeight: 'bold',
        color: cores.marrom
    },

    subtituloModal: {
        fontSize: 12,
        color: cores.texto,
        marginTop: 4
    },

    formularioScroll: {
        paddingHorizontal: 18
    },

    formularioConteudo: {
        paddingTop: 18,
        paddingBottom: 25
    },

    grupoCampo: {
        marginBottom: 15
    },

    labelCampo: {
        fontSize: 13,
        color: cores.marrom,
        fontWeight: 'bold',
        marginBottom: 7
    },

    input: {
        backgroundColor: cores.branco,
        borderWidth: 1,
        borderColor: cores.borda,
        borderRadius: 10,
        paddingHorizontal: 13,
        height: 47,
        color: cores.texto,
        fontSize: 14
    },

    aviso: {
        backgroundColor: cores.destaque,
        borderRadius: 10,
        padding: 12,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginTop: 3,
        marginBottom: 12
    },

    textoAviso: {
        color: cores.texto,
        fontSize: 12,
        flex: 1,
        lineHeight: 18
    },

    botaoSalvar: {
        backgroundColor: cores.marrom,
        borderRadius: 11,
        padding: 15,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 8,
        marginTop: 10
    },

    textoSalvar: {
        color: cores.branco,
        fontSize: 15,
        fontWeight: 'bold'
    },

    botaoCancelar: {
        alignItems: 'center',
        padding: 14,
        marginTop: 5
    },

    textoCancelar: {
        color: cores.texto,
        fontWeight: 'bold',
        fontSize: 14
    }

});