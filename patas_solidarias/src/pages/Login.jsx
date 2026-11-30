
import {
    View, Text, TextInput, TouchableOpacity, Image, Switch,
    ScrollView, StyleSheet, StatusBar, useWindowDimensions
} from 'react-native';

import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MaterialIcons } from '@expo/vector-icons';
import { enderecoServidor } from '../utils';

const cores = {
    fundo: '#FFF7F0',
    fundoImagem: '#EEDBC2',
    marrom: '#4F302C',
    marromClaro: '#A87345',
    texto: '#965E37',
    borda: '#E7D4C3',
    branco: '#FFFFFF',
    placeholder: '#BDBDBD',
    detalhe: '#F7EBDD'
};

export default function Login({ navigation }) {
    const { width } = useWindowDimensions();
    const celular = width < 700;

    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');
    const [mensagem, setMensagem] = useState('');
    const [lembrar, setLembrar] = useState(false);
    const [mostrarSenha, setMostrarSenha] = useState(false);
    const [carregando, setCarregando] = useState(false);

    async function botaoEntrar() {
        if (!email.trim() || !senha) {
            setMensagem('Preencha todos os campos.');
            return;
        }

        try {
            setCarregando(true);
            setMensagem('');

            const resposta = await fetch(`${enderecoServidor}/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    email: email.trim().toLowerCase(),
                    senha
                })
            });

            const dados = await resposta.json();

            console.log('DADOS RECEBIDOS NO LOGIN:', dados);
            console.log('TIPO DO USUÁRIO:', dados.usuario?.tipo_usuario);

            if (!resposta.ok) {
                setMensagem(
                    dados.message ||
                    dados.error ||
                    'Email ou senha incorretos.'
                );
                return;
            }

            await AsyncStorage.setItem(
                'UsuarioLogado',
                JSON.stringify({
                    ...dados,
                    lembrar
                })
            );

            navigation.navigate('MenuDrawer');

        } catch (erro) {
            setMensagem('Não foi possível conectar ao servidor.');
        } finally {
            setCarregando(false);
        }
    }

    useEffect(() => {
        async function buscarUsuario() {
            try {
                const usuarioLogado = await AsyncStorage.getItem(
                    'UsuarioLogado'
                );

                if (usuarioLogado) {
                    const usuario = JSON.parse(usuarioLogado);

                    if (usuario.lembrar === true) {
                        navigation.navigate('MenuDrawer');
                    }
                }
            } catch (erro) {
                console.log('Erro ao verificar login:', erro.message);
            }
        }

        buscarUsuario();
    }, []);

    return (
        <View style={estilos.container}>
            <StatusBar
                backgroundColor={cores.fundo}
                barStyle="dark-content"
            />

            <View style={[
                estilos.conteudo,
                celular && estilos.conteudoCelular
            ]}>

                {/* IMAGEM */}
                <View style={[
                    estilos.areaImagem,
                    celular && estilos.areaImagemCelular
                ]}>
                    <Image
                        source={require('../../assets/gatoLogin.png')}
                        style={estilos.imagemGato}
                        resizeMode="cover"
                    />

                    <View style={estilos.overlayImagem}>
                        <MaterialIcons
                            name="pets"
                            size={30}
                            color={cores.branco}
                        />

                        <Text style={estilos.textoImagem}>
                            Pequenos gestos,{'\n'}
                            grandes transformações.
                        </Text>

                        <Text style={estilos.subtextoImagem}>
                            Juntos podemos fazer a diferença!
                        </Text>
                    </View>
                </View>

                {/* FORMULÁRIO */}
                <ScrollView
                    style={estilos.areaFormulario}
                    contentContainerStyle={[
                        estilos.formulario,
                        celular && estilos.formularioCelular
                    ]}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                >
                    <View style={estilos.card}>

                        {/* CABEÇALHO */}
                        <View style={estilos.cabecalho}>
                            <View style={estilos.iconeTitulo}>
                                <MaterialIcons
                                    name="pets"
                                    size={30}
                                    color={cores.marromClaro}
                                />
                            </View>

                            <Text style={estilos.titulo}>
                                Bem-vindo!
                            </Text>

                            <Text style={estilos.subtitulo}>
                                Que bom ter você aqui.
                                {'\n'}
                                Entre para continuar ajudando.
                            </Text>
                        </View>

                        {/* EMAIL */}
                        <View style={estilos.grupoInput}>
                            <Text style={estilos.label}>E-mail</Text>

                            <View style={estilos.caixaInput}>
                                <MaterialIcons
                                    name="email"
                                    size={21}
                                    color={cores.marromClaro}
                                />

                                <TextInput
                                    style={estilos.input}
                                    placeholder="seu@email.com"
                                    placeholderTextColor={cores.placeholder}
                                    value={email}
                                    onChangeText={setEmail}
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                    autoCorrect={false}
                                />
                            </View>
                        </View>

                        {/* SENHA */}
                        <View style={estilos.grupoInput}>
                            <Text style={estilos.label}>Senha</Text>

                            <View style={estilos.caixaInput}>
                                <MaterialIcons
                                    name="lock-outline"
                                    size={21}
                                    color={cores.marromClaro}
                                />

                                <TextInput
                                    style={estilos.input}
                                    placeholder="Digite sua senha"
                                    placeholderTextColor={cores.placeholder}
                                    value={senha}
                                    onChangeText={setSenha}
                                    secureTextEntry={!mostrarSenha}
                                    autoCapitalize="none"
                                />

                                <TouchableOpacity
                                    style={estilos.botaoVisibilidade}
                                    onPress={() =>
                                        setMostrarSenha(!mostrarSenha)
                                    }
                                >
                                    <MaterialIcons
                                        name={
                                            mostrarSenha
                                                ? 'visibility-off'
                                                : 'visibility'
                                        }
                                        size={22}
                                        color={cores.marromClaro}
                                    />
                                </TouchableOpacity>
                            </View>
                        </View>

                        {/* OPÇÕES */}
                        <View style={estilos.opcoes}>
                            <View style={estilos.opcaoLembrar}>
                                <Switch
                                    value={lembrar}
                                    onValueChange={setLembrar}
                                    trackColor={{
                                        false: '#D8C8BA',
                                        true: cores.marromClaro
                                    }}
                                    thumbColor={cores.branco}
                                />

                                <Text style={estilos.textoLembrar}>
                                    Lembrar-me
                                </Text>
                            </View>

                            <TouchableOpacity
                                onPress={() =>
                                    navigation.navigate('RecuperarSenha')
                                }
                            >
                                <Text style={estilos.esqueceuSenha}>
                                    Esqueci minha senha
                                </Text>
                            </TouchableOpacity>
                        </View>

                        {/* ENTRAR */}
                        <TouchableOpacity
                            style={[
                                estilos.botaoEntrar,
                                carregando && estilos.botaoDesabilitado
                            ]}
                            onPress={botaoEntrar}
                            disabled={carregando}
                            activeOpacity={0.8}
                        >
                            <Text style={estilos.textoBotao}>
                                {carregando ? 'Entrando...' : 'Entrar'}
                            </Text>

                            {!carregando && (
                                <MaterialIcons
                                    name="arrow-forward"
                                    size={22}
                                    color={cores.branco}
                                />
                            )}
                        </TouchableOpacity>

                        {mensagem ? (
                            <Text style={estilos.mensagem}>
                                {mensagem}
                            </Text>
                        ) : null}

                        {/* CADASTRO */}
                        <View style={estilos.linhaCadastro}>
                            <Text style={estilos.textoCadastro}>
                                Ainda não tem uma conta?
                            </Text>

                            <TouchableOpacity
                                onPress={() =>
                                    navigation.navigate('Cadastro')
                                }
                            >
                                <Text style={estilos.linkCadastro}>
                                    Cadastre-se
                                </Text>
                            </TouchableOpacity>
                        </View>

                        {/* RODAPÉ */}
                        <View style={estilos.rodape}>
                            <MaterialIcons
                                name="favorite"
                                size={15}
                                color={cores.marromClaro}
                            />

                            <Text style={estilos.textoRodape}>
                                Patas Solidárias
                            </Text>
                        </View>

                    </View>
                </ScrollView>
            </View>
        </View>
    );
}

const estilos = StyleSheet.create({

    container: {
        flex: 1,
        backgroundColor: cores.fundo
    },

    conteudo: {
        flex: 1,
        flexDirection: 'row',
        padding: 22,
        gap: 25
    },

    conteudoCelular: {
        flexDirection: 'column',
        padding: 0,
        gap: 0
    },

    // IMAGEM

    areaImagem: {
        width: '42%',
        backgroundColor: cores.fundoImagem,
        borderRadius: 30,
        overflow: 'hidden',
        position: 'relative'
    },

    areaImagemCelular: {
        width: '100%',
        height: 205,
        borderRadius: 0,
        borderBottomLeftRadius: 30,
        borderBottomRightRadius: 30
    },

    imagemGato: {
        width: '100%',
        height: '100%'
    },

    overlayImagem: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        padding: 25,
        backgroundColor: 'rgba(79, 48, 44, 0.66)',
        alignItems: 'center'
    },

    textoImagem: {
        color: cores.branco,
        fontSize: 23,
        fontWeight: 'bold',
        textAlign: 'center',
        marginTop: 8,
        lineHeight: 30
    },

    subtextoImagem: {
        color: '#FFF7F0',
        fontSize: 13,
        marginTop: 7,
        textAlign: 'center'
    },

    // FORMULÁRIO

    areaFormulario: {
        flex: 1
    },

    formulario: {
        flexGrow: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20
    },

    formularioCelular: {
        paddingHorizontal: 20,
        paddingVertical: 30
    },

    card: {
        width: '100%',
        maxWidth: 470,
        backgroundColor: cores.branco,
        borderRadius: 28,
        paddingHorizontal: 35,
        paddingVertical: 35,
        shadowColor: '#4F302C',
        shadowOffset: {
            width: 0,
            height: 7
        },
        shadowOpacity: 0.10,
        shadowRadius: 18,
        elevation: 6
    },

    // CABEÇALHO

    cabecalho: {
        alignItems: 'center',
        marginBottom: 30
    },

    iconeTitulo: {
        width: 58,
        height: 58,
        borderRadius: 29,
        backgroundColor: cores.detalhe,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 12
    },

    titulo: {
        color: cores.marrom,
        fontSize: 34,
        fontWeight: 'bold'
    },

    subtitulo: {
        color: cores.texto,
        textAlign: 'center',
        fontSize: 14,
        lineHeight: 22,
        marginTop: 8
    },

    // INPUTS

    grupoInput: {
        marginBottom: 21
    },

    label: {
        color: cores.marrom,
        fontSize: 14,
        fontWeight: 'bold',
        marginBottom: 9
    },

    caixaInput: {
        minHeight: 53,
        backgroundColor: cores.fundo,
        borderWidth: 1.5,
        borderColor: cores.borda,
        borderRadius: 13,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 14
    },

    input: {
        flex: 1,
        color: cores.marrom,
        fontSize: 15,
        paddingVertical: 13,
        paddingHorizontal: 10,
        outlineStyle: 'none'
    },

    botaoVisibilidade: {
        padding: 5
    },

    // OPÇÕES

    opcoes: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 8,
        marginTop: -3,
        marginBottom: 25
    },

    opcaoLembrar: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5
    },

    textoLembrar: {
        color: cores.texto,
        fontSize: 13
    },

    esqueceuSenha: {
        color: cores.marromClaro,
        fontSize: 13,
        fontWeight: 'bold'
    },

    // BOTÃO

    botaoEntrar: {
        width: '100%',
        minHeight: 53,
        backgroundColor: cores.marromClaro,
        borderRadius: 14,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
        marginBottom: 23,
        shadowColor: cores.marrom,
        shadowOffset: {
            width: 0,
            height: 4
        },
        shadowOpacity: 0.18,
        shadowRadius: 6,
        elevation: 4
    },

    botaoDesabilitado: {
        opacity: 0.6
    },

    textoBotao: {
        color: cores.branco,
        fontSize: 18,
        fontWeight: 'bold'
    },

    mensagem: {
        color: '#B3261E',
        textAlign: 'center',
        fontSize: 13,
        marginBottom: 15
    },

    // CADASTRO

    linhaCadastro: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 5
    },

    textoCadastro: {
        color: cores.texto,
        fontSize: 13,
        textAlign: 'center'
    },

    linkCadastro: {
        color: cores.marromClaro,
        fontSize: 13,
        fontWeight: 'bold'
    },

    // RODAPÉ

    rodape: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 6,
        marginTop: 27,
        paddingTop: 18,
        borderTopWidth: 1,
        borderTopColor: cores.borda
    },

    textoRodape: {
        color: cores.texto,
        fontSize: 12,
        fontWeight: '600'
    }

});
