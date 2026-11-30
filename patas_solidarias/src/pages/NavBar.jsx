export default function Navbar({ pagina, navegar }) {
  const links = [
    { nome: "Início", tela: "lista" },
    { nome: "Sobre", tela: "animal" },
    { nome: "Contato", tela: "contato" },
  ];
 
  return (
<nav className="flex flex-wrap items-center justify-between gap-4 bg-[#ead5b3] px-6 py-3 md:px-10">
<div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#fffaf1] text-center text-[9px] font-bold text-[#87542f]">
        🐾
<span>PATAS<br />SOLIDÁRIAS</span>
</div>
 
      <div className="flex flex-wrap items-center gap-6 text-sm text-[#51372d] md:gap-12">
        {links.map((link) => (
<button
            key={link.tela}
            onClick={() => navegar(link.tela)}
            className={`transition hover:font-bold ${
              pagina === link.tela ? "font-bold" : ""
            }`}
>
            {link.nome}
</button>
        ))}
 
        <button
          onClick={() => navegar("lista")}
          className="hover:font-bold"
>
          ✦ Sair
</button>
</div>
</nav>)}