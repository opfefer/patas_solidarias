
import React, { useState, useEffect } from 'react';

import {
    View,
    Text,
    ActivityIndicator,
    StyleSheet,
    TouchableOpacity
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { MaterialIcons } from '@expo/vector-icons';
import { createDrawerNavigator } from '@react-navigation/drawer';

import { enderecoServidor } from '../utils';

import LandingPage from './LandingPage';
import Dashboard from './Dashboard';
import GerenciarAnimais from './GerenciarAnimais';
import GerenciarUsuarios from './GerenciarUsuarios';
import GerenciarAdocoes from './GerenciarAdocoes';
import Relatorios from './Relatorios';
import MinhasAdocoes from './MinhasAdocoes';
import Notificacoes from './Notificacoes';

const Drawer = createDrawerNavigator();

export default function MenuDrawer() {
    const [tipoUsuario, setTipoUsuario] = useState('');
    const [carregando, setCarregando] = useState(true);
    const [quantidadeNaoLidas, setQuantidadeNaoLidas] = useState(0);

    useEffect(() => {
        let intervalo;
        let ativo = true;

        async function verificarUsuario() {
            try {
                const usuarioSalvo = await AsyncStorage.getItem('UsuarioLogado');

                if (usuarioSalvo) {
                    const dadosLogin = JSON.parse(usuarioSalvo);

                    const tipo = String(
                        dadosLogin.usuario?.tipo_usuario ??
                        dadosLogin.tipo_usuario ??
                        ''
                    ).trim().toLowerCase();

                    console.log('DADOS SALVOS:', dadosLogin);
                    console.log('TIPO SALVO:', tipo);

                    if (ativo) {
                        setTipoUsuario(tipo);
                    }

                    const token = dadosLogin.token || dadosLogin.usuario?.token;

                    if (token) {
                        const buscarQuantidadeNotificacoes = async () => {
                            try {
                                const resposta = await fetch(
                                    `${enderecoServidor}/notificacoes`,
                                    {
                                        method: 'GET',
                                        headers: {
                                            Authorization: `Bearer ${token}`,
                                            'Content-Type': 'application/json'
                                        }
                                    }
                                );

                                if (!resposta.ok) {
                                    throw new Error('Erro ao buscar notificações.');
                                }

                                const dados = await resposta.json();

                                const lista = Array.isArray(dados)
                                    ? dados
                                    : dados.notificacoes || [];

                                const quantidade = lista.filter(
                                    item =>
                                        item.lida === false ||
                                        item.lida === 0
                                ).length;

                                if (ativo) {
                                    setQuantidadeNaoLidas(quantidade);
                                }

                            } catch (error) {
                                console.log(
                                    'Erro ao atualizar notificações:',
                                    error.message
                                );
                            }
                        };

                        // Busca a quantidade ao entrar no aplicativo
                        await buscarQuantidadeNotificacoes();

                        // Atualiza automaticamente a cada 15 segundos
                        intervalo = setInterval(
                            buscarQuantidadeNotificacoes,
                            15000
                        );
                    }

                } else {
                    if (ativo) {
                        setTipoUsuario('');
                    }
                }

            } catch (error) {
                console.log('Erro ao verificar usuário:', error.message);

                if (ativo) {
                    setTipoUsuario('');
                }

            } finally {
                if (ativo) {
                    setCarregando(false);
                }
            }
        }

        verificarUsuario();

        return () => {
            ativo = false;

            if (intervalo) {
                clearInterval(intervalo);
            }
        };
    }, []);

    if (carregando) {
        return (
            <View style={estilos.carregando}>
                <ActivityIndicator size="large" color="#5B3A29" />
            </View>
        );
    }

    const ehAdmin = tipoUsuario === 'admin';

    console.log('TIPO DE USUÁRIO:', tipoUsuario);
    console.log('É ADMINISTRADOR?', ehAdmin);

    return (
        <Drawer.Navigator
            key={ehAdmin ? 'admin' : 'usuario'}
            initialRouteName={ehAdmin ? 'Dashboard' : 'LandingPage'}
            screenOptions={({ navigation }) => ({
                headerShown: true,

                headerStyle: {
                    backgroundColor: '#FFF9F0'
                },

                headerTintColor: '#5B3A29',

                headerTitleStyle: {
                    fontWeight: 'bold',
                    fontSize: 18
                },

                // Sininho de notificações
                headerRight: () => (
                    <TouchableOpacity
                        style={estilos.botaoSino}
                        activeOpacity={0.7}
                        onPress={() => navigation.navigate('Notificacoes')}
                    >
                        <MaterialIcons
                            name="notifications-none"
                            size={27}
                            color="#5B3A29"
                        />

                        {quantidadeNaoLidas > 0 && (
                            <View style={estilos.contadorNotificacoes}>
                                <Text style={estilos.textoContador}>
                                    {quantidadeNaoLidas > 99
                                        ? '99+'
                                        : quantidadeNaoLidas}
                                </Text>
                            </View>
                        )}
                    </TouchableOpacity>
                ),

                drawerActiveTintColor: '#5B3A29',
                drawerInactiveTintColor: '#62463F',
                drawerActiveBackgroundColor: '#E8D4B4',

                drawerLabelStyle: {
                    fontSize: 15,
                    fontWeight: 'bold'
                },

                drawerStyle: {
                    backgroundColor: '#FFF9F0',
                    width: 270
                }
            })}
        >
            <Drawer.Screen
                name="LandingPage"
                component={LandingPage}
                options={{
                    title: 'Início',
                    drawerIcon: ({ color, size }) => (
                        <MaterialIcons
                            name="home"
                            color={color}
                            size={size}
                        />
                    )
                }}
            />

            {!ehAdmin ? (
                <Drawer.Screen
                    name="MinhasAdocoes"
                    component={MinhasAdocoes}
                    options={{
                        title: 'Minhas Adoções',
                        drawerIcon: ({ color, size }) => (
                            <MaterialIcons
                                name="favorite"
                                color={color}
                                size={size}
                            />
                        )
                    }}
                />
            ) : null}

            {ehAdmin ? (
                <Drawer.Screen
                    name="Dashboard"
                    component={Dashboard}
                    options={{
                        title: 'Dashboard',
                        drawerIcon: ({ color, size }) => (
                            <MaterialIcons
                                name="dashboard"
                                color={color}
                                size={size}
                            />
                        )
                    }}
                />
            ) : null}

            {ehAdmin ? (
                <Drawer.Screen
                    name="GerenciarAnimais"
                    component={GerenciarAnimais}
                    options={{
                        title: 'Gerenciar Animais',
                        drawerIcon: ({ color, size }) => (
                            <MaterialIcons
                                name="pets"
                                color={color}
                                size={size}
                            />
                        )
                    }}
                />
            ) : null}

            {ehAdmin ? (
                <Drawer.Screen
                    name="GerenciarUsuarios"
                    component={GerenciarUsuarios}
                    options={{
                        title: 'Gerenciar Usuários',
                        drawerIcon: ({ color, size }) => (
                            <MaterialIcons
                                name="manage-accounts"
                                color={color}
                                size={size}
                            />
                        )
                    }}
                />
            ) : null}

            {ehAdmin ? (
                <Drawer.Screen
                    name="GerenciarAdocoes"
                    component={GerenciarAdocoes}
                    options={{
                        title: 'Gerenciar Adoções',
                        drawerIcon: ({ color, size }) => (
                            <MaterialIcons
                                name="volunteer-activism"
                                color={color}
                                size={size}
                            />
                        )
                    }}
                />
            ) : null}

            {ehAdmin ? (
                <Drawer.Screen
                    name="Relatorios"
                    component={Relatorios}
                    options={{
                        title: 'Relatórios',
                        drawerIcon: ({ color, size }) => (
                            <MaterialIcons
                                name="assessment"
                                color={color}
                                size={size}
                            />
                        )
                    }}
                />
            ) : null}

            <Drawer.Screen
                name="Notificacoes"
                component={Notificacoes}
                options={{
                    title: 'Notificações',
                    drawerIcon: ({ color, size }) => (
                        <MaterialIcons
                            name="notifications"
                            size={size}
                            color={color}
                        />
                    )
                }}
            />

        </Drawer.Navigator>
    );
}

const estilos = StyleSheet.create({
    carregando: {
        flex: 1,
        backgroundColor: '#F3E6D5',
        justifyContent: 'center',
        alignItems: 'center'
    },

    botaoSino: {
        marginRight: 18,
        padding: 5,
        position: 'relative'
    },

    contadorNotificacoes: {
        position: 'absolute',
        top: -2,
        right: -5,
        minWidth: 18,
        height: 18,
        borderRadius: 10,
        backgroundColor: '#B85C50',
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 4,
        borderWidth: 1,
        borderColor: '#FFF9F0'
    },

    textoContador: {
        color: '#FFFFFF',
        fontSize: 10,
        fontWeight: 'bold'
    }
});