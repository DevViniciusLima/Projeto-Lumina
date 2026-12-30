# Lumina — Sistema de Gestão para Pequenos Comércios

Sistema de gestão de vendas, estoque e validade de produtos, pensado para a realidade de pequenos comércios: substituir o papel e a caneta, facilitar a venda no balcão e evitar desperdício com produtos próximos ao vencimento.

Projeto final do programa **Recode PRO AI – Transforma Futuros** (Recode em parceria com o Instituto BAT Brasil).

## Funcionalidades

- **Produtos, categorias e clientes** — cadastro completo (criar, listar, editar e excluir)
- **Ponto de venda (PDV)** — registro de vendas com cálculo automático do total e baixa automática no estoque, com validação de estoque insuficiente
- **Controle de validade** — alerta visual para produtos próximos ao vencimento e desconto automático de 30% no PDV para itens que vencem em até 30 dias
- **Dashboard** — estatísticas de vendas (total, dia e mês), gráfico de evolução e indicadores de produtos e clientes

## Tecnologias

**Back-end**
- Java 17
- Spring Boot (Web, Spring Data JPA/Hibernate, Validation)
- MySQL
- Maven

**Front-end**
- React + Vite
- React Router
- Axios
- Bootstrap / React Bootstrap
- Recharts

## Estrutura do projeto

```
Projeto-Lumina/
├── backend/    # API REST em Java/Spring Boot
└── frontend/   # Interface em React/Vite
```

## Como rodar localmente

### Pré-requisitos
- Java 17+
- MySQL 8
- Node.js 18+

### Back-end

1. Crie um banco de dados chamado `lumina` no MySQL.
2. Defina as variáveis de ambiente com suas credenciais locais:
   - `DB_USERNAME` — usuário do MySQL
   - `DB_PASSWORD` — senha do MySQL
3. Rode a aplicação:

```bash
cd backend
./mvnw spring-boot:run
```

A API sobe em `http://localhost:8080`.

### Front-end

```bash
cd frontend
npm install
npm run dev
```

A interface sobe em `http://localhost:5173` (ajuste a URL da API em `frontend/src/services/api.js` se necessário).

## Principais rotas da API

| Método | Rota | Descrição |
|---|---|---|
| GET/POST | `/api/produtos` | Listar e cadastrar produtos |
| PUT/DELETE | `/api/produtos/{id}` | Editar e excluir produto |
| GET/POST | `/api/categorias` | Listar e cadastrar categorias |
| PUT/DELETE | `/api/categorias/{id}` | Editar e excluir categoria |
| GET/POST | `/api/clientes` | Listar e cadastrar clientes |
| PUT/DELETE | `/api/clientes/{id}` | Editar e excluir cliente |
| GET/POST | `/api/vendas` | Listar vendas e registrar venda (PDV) |
| GET | `/api/vendas/estatisticas` | Estatísticas para o dashboard |

## Autor

**Vinícius Silva de Lima** — Desenvolvedor Full Stack Júnior

- GitHub: [github.com/DevViniciusLima](https://github.com/DevViniciusLima)
- LinkedIn: [linkedin.com/in/viniciuslimadev1](https://www.linkedin.com/in/viniciuslimadev1/)
