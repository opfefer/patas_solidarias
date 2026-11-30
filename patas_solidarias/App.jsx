
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import TelaInicial from './src/pages/TelaInicial';
import Login from './src/pages/Login';
import Principal from './src/pages/Principal';
import MenuDrawer from './src/pages/MenuDrawer';
import Cadastro from './src/pages/Cadastro';
import Adocao from './src/pages/Adocao';
import ListaPets from './src/pages/ListaPets';

const Stack = createNativeStackNavigator();

export default function App() {
    return (
        <NavigationContainer>
            <Stack.Navigator
                initialRouteName="TelaInicial"
                screenOptions={{
                    headerShown: false
                }}
            >
                <Stack.Screen
                    name="TelaInicial"
                    component={TelaInicial}
                />

                <Stack.Screen
                    name="Login"
                    component={Login}
                />

                <Stack.Screen
                    name="Cadastro"
                    component={Cadastro}
                />

                <Stack.Screen
                    name="Principal"
                    component={Principal}
                />

                <Stack.Screen
                    name="MenuDrawer"
                    component={MenuDrawer}
                />

                <Stack.Screen
                    name="Adocao"
                    component={Adocao}
                />

                <Stack.Screen
                    name="ListaPets"
                    component={ListaPets}
                />
            </Stack.Navigator>
        </NavigationContainer>
    );
}
