import { Pool } from 'pg';

const BD = new Pool({
    connectionString: "postgres://postgres.ishnsbyputwykupiidty:OE9UgBBVHwZwXYyB@aws-1-us-west-2.pooler.supabase.com:5432/postgres"
})
// const BD = new Pool({
//     user: 'postgres',
//     host: 'localhost',
//     password: 'admin',
//     database: 'patas_solidarias',
//     port: 5432
// })

const testarConexao = async () =>{
    try{
        const cliente = await BD.connect(); // Realiza a conexão
        console.log('Conexão estabelecida');
        cliente.release(); // Libera a conexão
    }catch(error){
        console.error('Erro ao conectar com o banco', error.message);
    }
}

export {BD, testarConexao}