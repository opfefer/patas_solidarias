import { View, Text, Button } from 'react-native'
import { useState } from "react";
import { useStat, useEffect } from "react";
import AsyncStorage from '@react-native-async-storage/async-storage'


export default function Principal({ navigation }) {
    const [dadosLogin, setDadosLogin] = useState(null)

    useEffect(() => {
        async function buscarUsuario() {
            const usuarioLogado = await AsyncStorage.getItem('UsuarioLogado')
            if (usuarioLogado) {
                setDadosLogin(JSON.parse(usuarioLogado))
            }
        }
        buscarUsuario()
    }, [])

    function botaoLogout() {
        AsyncStorage.removeItem('UsuarioLogado')
        navigation.navigate('Login')
    }


    return (
        <View>
            <Text style={{
                display: 'flex', justifyContent: 'space-between',
                padding: '10px', borderBottom: '1px solid #ccc'
            }}>
                <p>Usuário: {dadosLogin?.usuario?.nome} {dadosLogin?.usuario?.nome}</p>
                <button onClick={botaoLogout}>Sair</button>

            </Text>
        </View>
    );
}