# Site da Life Academia Recife

Abra `index.html` no navegador. Para publicar, envie a pasta inteira para a hospedagem.

## O que trocar sem mexer no código

Tudo fica em `js/config.js`:

- `precos`: mensalidades. Vazio mostra "Valor com a recepção".
- `equipe`: nome e área de cada pessoa. A legenda aparece quando o nome é preenchido.
- `horarios` e `excecoes`: usados no aviso "Aberta agora". Se o horário normal mudar, atualize também a tabela e os dados do Google em `index.html`.
- `whatsapp`: número que recebe as mensagens. O telefone escrito fica em `index.html`.

As fotos da equipe ficam em `media/eq1.webp` a `media/eq6.webp` (proporção 4:5).

## Ao publicar no domínio definitivo

- Apague a linha `<meta name="robots" content="noindex">` de `index.html`. Ela mantém a demonstração fora do Google.
- Troque o endereço da linha `og:image` pelo do domínio novo.
