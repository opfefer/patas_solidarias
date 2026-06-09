import jwt from 'jsonwebtoken'

const SECRET_KEY = "sua_chave_secreta"

export function autenticarToken(req, res, next) {
    const cabecalho = req.headers['authorization']

    //extrair o token, no padrão Bearer TOKEN
    const token = cabecalho && cabecalho.split(' ')[1];

    if (!token) {
        return res.status(401).json({ message: 'Token não recebido!!' })
    }   

    jwt.verify(token, SECRET_KEY, (error, usuario) => {
        if (error) {
            return res.status(403).json({ message: 'Token inválido ou expirado' })
        }

        //se tudo estiver correto anexa os dados do usuario
        req.usuario = usuario

        //chamar o next para que passe para a proxima função ou rota
        next();
    })
}
