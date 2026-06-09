import { View, Text, Button, TextInput, TouchableOpacity, Image, Switch } from 'react-native';
import { useState, useEffect } from "react"
import { enderecoServidor } from '../utils'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { LinearGradient } from 'expo-linear-gradient'
import { EstilosLogin, coresLogin } from '../styles/EstilosLogin'
import { MaterialIcons } from '@expo/vector-icons'
import { corFundo2, corPrincipal } from '../styles/Estilo';

export default function Login({ navigation }) {
    const [email, setEmail] = useState('fernanda@gmail.com')
    const [senha, setSenha] = useState('123')
    const [mensagem, setMensagem] = useState('')
    const [lembrar, setLembrar] = useState(false)
    const [mostrarSenha, setMostrarSenha] = useState(false)

    async function botaoEntrar() {
        try {
            //Verificando se email e senha estão vazios
            if (email == '' || senha == '') {

                setMensagem('Preencha todos os campos')
                return   //Sai da função e não executa o resto do código
            }
            //Criando objeto para enviar para a API conforme o Swagger
            const dadosLogin = { "email": email, "senha": senha }
            //Chamando o endpoint do login enviando o email e senha digitados
            const resposta = await fetch(`${enderecoServidor}/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(dadosLogin)
            })
            //Verificando se o endpoint da API existe
            if (resposta.status == 404) {
                setMensagem(`Rota não encontrada: ${resposta.url}`)
                return
            }
            //Convertendo os dados da resposta da API
            const dados = await resposta.json()
            //Verificando se a API retornou algum erro interno dela
            if (resposta.status == 500) {
                setMensagem(`Erro no servidor: ${dados.message}`)
                return
            }
            //Se a resposta for sucesso
            if (resposta.ok) {
                AsyncStorage.setItem('UsuarioLogado', JSON.stringify(dados))
                navigation.navigate('MenuDrawer')
            } else {
                setMensagem('❌ Email ou senha incorretos!')
            }

        } catch (erro) {
            setMensagem(`Erro ao realizar login: ${erro.message}`)
        }
    }

    useEffect(() => {
        async function buscarUsuario() {
            const usuarioLogado = await AsyncStorage.getItem('UsuarioLogado')
            if (usuarioLogado) {
                const usuario = JSON.parse(usuarioLogado)
                if (usuario.lembrar == true) {
                    navigation.navigate('MenuDrawer')
                }
            }
        }
        buscarUsuario()
    }, [])

    return (
        <View style={EstilosLogin.container}>
            <LinearGradient
                colors={[corFundo2, corPrincipal]}
                start={{ x: 0.5, y: 0 }}
                end={{ x: 0.5, y: 1 }}
                style={EstilosLogin.gradiente}>

                <View style={EstilosLogin.cabecalho}>
                    <Image
                        source={require('../../assets/logoPet.png')}
                        style={EstilosLogin.iconeLogo}
                    />

                    <View>
                        <Text style={EstilosLogin.nomeApp}>🐾 Login</Text>

                        <Text style={EstilosLogin.subtituloApp}>
                            Que bom ter você aqui.{'\n'}
                            Faça login para continuar ajudando.
                        </Text>
                    </View>
                </View>

                <View style={EstilosLogin.conteudoPrincipal}>
                    <View style={EstilosLogin.formularioLogin}>

                        <Text style={EstilosLogin.t}>Acesse sua conta</Text>

                        <View style={EstilosLogin.grupoInput}>
                            <MaterialIcons name='email' size={22} style={EstilosLogin.iconeInput}/>

                            <TextInput
                                style={EstilosLogin.input}
                                placeholder="seu@email.com"
                                placeholderTextColor={coresLogin.placeholder}
                                value={email}
                                onChangeText={setEmail}
                                keyboardType='email-address'
                                autoCapitalize='none'
                            />
                        </View>

                        <View style={EstilosLogin.grupoInput}>
                            <MaterialIcons name='lock' size={22} style={EstilosLogin.iconeInput}/>

                            <TextInput
                                style={EstilosLogin.input}
                                placeholder="Sua senha"
                                placeholderTextColor={coresLogin.placeholder}
                                value={senha}
                                onChangeText={setSenha}
                                secureTextEntry={!mostrarSenha}
                            />

                            <TouchableOpacity
                                style={EstilosLogin.alternarVisibilidade}
                                onPress={() => setMostrarSenha(!mostrarSenha)}>

                                <MaterialIcons
                                    size={24}
                                    color={coresLogin.icone}
                                    name={
                                        mostrarSenha
                                            ? 'visibility-off'
                                            : 'visibility'
                                    }
                                />
                            </TouchableOpacity>
                        </View>

                        <View style={EstilosLogin.entreOpcoes}>

                            <View style={EstilosLogin.containerCheckbox}>
                                <Switch
                                    value={lembrar}
                                    onValueChange={setLembrar}
                                />

                                <Text style={EstilosLogin.rotuloCheckbox}>
                                    Lembrar-me
                                </Text>
                            </View>

                            <TouchableOpacity>
                                <Text style={EstilosLogin.esqueceuSenha}>
                                    Esqueci minha senha
                                </Text>
                            </TouchableOpacity>

                        </View>

                        <TouchableOpacity
                            onPress={botaoEntrar}
                            style={EstilosLogin.botaoEntrar}>

                            <Text style={EstilosLogin.textoBotaoEntrar}>
                                Entrar
                            </Text>

                        </TouchableOpacity>

                        <Text style={EstilosLogin.mensagemFeedback}>
                            {mensagem}
                        </Text>

                    </View>
                </View>

            </LinearGradient>
        </View>
    )
}