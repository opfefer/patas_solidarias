
import React, { useState } from 'react';

import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
    StatusBar
} from 'react-native';

import { MaterialIcons } from '@expo/vector-icons';
import { enderecoServidor } from '../utils';

export default function Cadastro({ navigation }) {
    const [nome, setNome] = useState('');
    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');
    const [confirmarSenha, setConfirmarSenha] = useState('');
    const [mensagem, setMensagem] = useState('');
    const [carregando, setCarregando] = useState(false);
    const [mostrarSenha, setMostrarSenha] = useState(false);

    async function cadastrarUsuario() {
        setMensagem('');

        if (!nome.trim() || !email.trim() || !senha || !confirmarSenha) {
            setMensagem('Preencha todos os campos.');
            return;
        }

        const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

        if (!emailValido) {
            setMensagem('Digite um email válido.');
            return;
        }

        if (senha.length < 6) {
            setMensagem('A senha deve ter pelo menos 6 caracteres.');
            return;
        }

        if (senha !== confirmarSenha) {
            setMensagem('As senhas não coincidem.');
            return;
        }

        try {
            setCarregando(true);

            const resposta = await fetch(`${enderecoServidor}/usuarios`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify({
                    nome: nome.trim(),
                    email: email.trim().toLowerCase(),
                    senha,
                    tipo_usuario: 'usuario'
                })
            });

            const dados = await resposta.json();

            if (!resposta.ok) {
                setMensagem(
                    dados.message ||
                    dados.error ||
                    'Não foi possível realizar o cadastro.'
                );
                return;
            }

            setMensagem('Cadastro realizado com sucesso!');

            setNome('');
            setEmail('');
            setSenha('');
            setConfirmarSenha('');

            setTimeout(() => {
                navigation.navigate('Login');
            }, 1200);

        } catch (erro) {
            console.error('Erro no cadastro:', erro);
            setMensagem('Erro de conexão. Verifique o servidor.');
        } finally {
            setCarregando(false);
        }
    }

    return (
        <ScrollView contentContainerStyle={estilos.container}>
            <StatusBar barStyle="dark-content" />

            <View style={estilos.card}>
                <MaterialIcons
                    name="pets"
                    size={55}
                    color="#A87345"
                />

                <Text style={estilos.titulo}>Criar conta</Text>

                <Text style={estilos.subtitulo}>
                    Faça parte do Patas Solidárias!
                </Text>

                <TextInput
                    style={estilos.input}
                    placeholder="Nome completo"
                    value={nome}
                    onChangeText={setNome}
                />

                <TextInput
                    style={estilos.input}
                    placeholder="Email"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    value={email}
                    onChangeText={setEmail}
                />

                <TextInput
                    style={estilos.input}
                    placeholder="Senha"
                    secureTextEntry={!mostrarSenha}
                    value={senha}
                    onChangeText={setSenha}
                />

                <TextInput
                    style={estilos.input}
                    placeholder="Confirmar senha"
                    secureTextEntry={!mostrarSenha}
                    value={confirmarSenha}
                    onChangeText={setConfirmarSenha}
                />

                <TouchableOpacity
                    style={estilos.opcaoSenha}
                    onPress={() => setMostrarSenha(!mostrarSenha)}
                >
                    <MaterialIcons
                        name={mostrarSenha ? 'visibility-off' : 'visibility'}
                        size={18}
                        color="#5B3A29"
                    />
                    <Text style={estilos.textoOpcao}>
                        Mostrar senha
                    </Text>
                </TouchableOpacity>

                {!!mensagem && (
                    <Text style={estilos.mensagem}>
                        {mensagem}
                    </Text>
                )}

                <TouchableOpacity
                    style={estilos.botao}
                    onPress={cadastrarUsuario}
                    disabled={carregando}
                >
                    <Text style={estilos.textoBotao}>
                        {carregando ? 'Cadastrando...' : 'Cadastrar'}
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity
                    onPress={() => navigation.navigate('Login')}
                >
                    <Text style={estilos.login}>
                        Já tem uma conta? Entrar
                    </Text>
                </TouchableOpacity>
            </View>
        </ScrollView>
    );
}

const estilos = StyleSheet.create({
    container: {
        flexGrow: 1,
        backgroundColor: '#FFF7F0',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20
    },
    card: {
        width: '100%',
        maxWidth: 450,
        backgroundColor: '#FFFFFF',
        padding: 25,
        borderRadius: 20,
        alignItems: 'center',
        elevation: 4
    },
    titulo: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#4F302C',
        marginTop: 10
    },
    subtitulo: {
        fontSize: 15,
        color: '#965E37',
        marginBottom: 25,
        marginTop: 5
    },
    input: {
        width: '100%',
        height: 50,
        borderWidth: 1,
        borderColor: '#AD7449',
        borderRadius: 10,
        paddingHorizontal: 15,
        marginBottom: 15,
        backgroundColor: '#FFFFFF'
    },
    opcaoSenha: {
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'flex-start',
        marginBottom: 15,
        gap: 7
    },
    textoOpcao: {
        color: '#5B3A29'
    },
    mensagem: {
        color: '#A87345',
        textAlign: 'center',
        marginBottom: 15
    },
    botao: {
        width: '100%',
        backgroundColor: '#A87345',
        padding: 15,
        borderRadius: 10,
        alignItems: 'center'
    },
    textoBotao: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: 'bold'
    },
    login: {
        color: '#965E37',
        marginTop: 20,
        fontWeight: 'bold'
    }
});
