# Mapa das placas Alagoano 2027 — FAF

Mapa público das placas de publicidade do Estádio Rei Pelé para os patrocinadores escolherem seus lugares.

- **`index.html`** — mapa público. O patrocinador toca num lugar livre e faz o pedido com o nome da marca e um contato, ou pede pelo WhatsApp da FAF. O mapa mostra o que está livre, solicitado, reservado e confirmado, com a logo de cada marca, e se atualiza sozinho a cada 30 segundos.
- **`admin.html`** — painel da FAF, sem login: quem abrir o endereço edita. No mesmo mapa, a equipe reserva ou confirma cada lugar, sobe a logo, aprova ou recusa pedidos e mantém a lista de patrocinadores confirmados. Tudo em tempo real.
- **Lugares:** placas 1 a 38, placa central, 2 diagonais, 4 prismas, círculo central e faixa no gramado. As placas 1 a 3 e 36 a 38 são do clube mandante e ficam bloqueadas, inclusive no banco.
- **Um pedido por lugar:** o banco recusa um segundo pedido para o mesmo lugar e qualquer pedido para lugar já reservado.
- **Privacidade:** a página pública mostra só o nome da marca em cada lugar. Como o painel é aberto, os contatos dos pedidos podem ser lidos por quem tiver o endereço do painel.
- Dados e logos ficam no **Supabase**. O site é estático, publicado pelo **GitHub Pages**.

## Configuração (uma vez)

1. **Supabase:** o mapa usa o projeto `credenciamento-alagoano-2027` (o plano gratuito da faftv-ops só permite 2 projetos ativos). O `schema.sql` já foi rodado lá, no *SQL Editor*. Ele cria as tabelas, as regras de acesso, o bucket público `logos`, o tempo real e já cadastra XBRI, Aloo, Azo Benefícios e Pitú como patrocinadores confirmados.
2. **Painel sem login:** o painel não pede senha. As regras "aberto ..." no fim do `schema.sql` liberam a edição; apagando essas regras e voltando o login no `app.js`, só a equipe cadastrada no Supabase edita.
3. **Chaves:** já estão em `config.js` (*Project URL* e chave publicável do projeto). A anon key é pública por natureza; a segurança está nas regras do `schema.sql`.
4. **GitHub Pages:** publicado a partir da branch `main`, pasta raiz. Cada alteração na `main` atualiza o site.

## Arquivos

- `app.js` — desenho do mapa e regras da tela, usado pelas duas páginas.
- `style.css` — visual (mesma linha do credenciamento do Alagoano 2027, fonte Prometo).
- `config.js` — endereço e chave do Supabase, bucket das logos e WhatsApp do comercial.
- `schema.sql` — banco, regras de acesso e bucket.

## Trocar o WhatsApp ou incluir um lugar

O número do comercial está em `config.js` (`WHATSAPP`). As posições dos lugares estão no começo de `app.js` (lista `S`); um lugar novo precisa de um `id` e da posição no desenho.
